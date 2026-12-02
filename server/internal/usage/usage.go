// Package usage keeps daily usage totals (D5, decided 2 Dec 2026; docs/feature.md F49). The site batches counts in
// the browser and sends them here; the server adds them to per-day totals and keeps nothing about who sent them: no
// identity, no device, no address. The address is used only in memory, to limit how often one network may send.
package usage

import (
	"context"
	"log/slog"
	"net/http"
	"regexp"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/japp47/CAT-Prep/server/internal/httpx"
	"github.com/japp47/CAT-Prep/server/internal/limit"
	"github.com/japp47/CAT-Prep/server/internal/reqinfo"
)

// Limits on one batch. A browser sends a batch every few minutes; anything larger is not a browser of ours.
const (
	MaxNames    = 100      // per map (pages, features, refs)
	MaxPerName  = 500      // a count above this in one batch is cut to it
	MaxSets     = 100      // set attempts per batch
	MaxSetSecs  = 3 * 3600 // a longer attempt is not a timing
	MaxMinute   = 120      // the histogram's last bucket
	MaxBody     = 32 << 10 // bytes
	KeepDays    = 7        // a batch older than this (kept offline) is dropped
	maxQuestion = 10       // questions in one set
)

// IST is the day the counts belong to: students are in India.
var IST = time.FixedZone("IST", 5*3600+1800)

var (
	pageName    = regexp.MustCompile(`^/[a-z0-9/_-]{0,80}$`)
	featureName = regexp.MustCompile(`^[a-z0-9][a-z0-9:_-]{0,59}$`)
	refName     = regexp.MustCompile(`^[a-z0-9][a-z0-9.:-]{0,99}$`)
	setID       = regexp.MustCompile(`^[A-Za-z0-9:_.-]{1,100}$`)
	version     = regexp.MustCompile(`^[A-Za-z0-9_-]{0,24}$`)
	dayFormat   = regexp.MustCompile(`^\d{4}-\d{2}-\d{2}$`)
)

// Count is one name's total in a batch.
type Count struct {
	Kind, Name string
	N          int
}

// SetKey is one bucket of the set-time histogram.
type SetKey struct {
	SetID, Version string
	Minute         int
}

// SetSum is what a batch adds to one bucket.
type SetSum struct{ Attempts, Correct, Questions int }

// Batch is a cleaned batch, ready to add.
type Batch struct {
	Day    string
	Counts []Count
	Sets   map[SetKey]SetSum
}

// Store adds a batch to the totals.
type Store func(ctx context.Context, b Batch) error

// Service takes batches.
type Service struct {
	save Store
	log  *slog.Logger
	lim  *limit.Limiter
	now  func() time.Time
}

// New returns the service; perHour is the batches allowed per address each hour.
func New(save Store, log *slog.Logger, perHour int) *Service {
	return &Service{save: save, log: log, lim: limit.New(perHour, time.Hour), now: time.Now}
}

// SetAttempt is one timed set attempt as the browser sends it.
type SetAttempt struct {
	ID   string `json:"id"`
	V    string `json:"v"`
	Secs int    `json:"secs"`
	C    int    `json:"c"`
	N    int    `json:"n"`
}

// Body is what the browser posts to /v1/usage.
type Body struct {
	Day      string         `json:"day"`
	Pages    map[string]int `json:"pages"`
	Features map[string]int `json:"features"`
	Refs     map[string]int `json:"refs"`
	Sets     []SetAttempt   `json:"sets"`
}

// Handler answers POST /v1/usage: 204 when added or quietly dropped (too old), 400 for a batch no browser of ours
// would send, 429 over the limit. The browser drops the batch after any answer but a network failure.
func (s *Service) Handler() http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		r.Body = http.MaxBytesReader(w, r.Body, MaxBody)
		var b Body
		if !httpx.DecodeJSON(w, r, &b, false) {
			return
		}
		if ok, _ := s.lim.Allow(reqinfo.IP(r.Context())); !ok {
			httpx.WriteError(w, http.StatusTooManyRequests, "rate_limited", "Too many counts from this network.")
			return
		}
		batch, keep, msg := Clean(b, s.now())
		if msg != "" {
			httpx.WriteError(w, http.StatusBadRequest, "invalid", msg)
			return
		}
		if keep && (len(batch.Counts) > 0 || len(batch.Sets) > 0) {
			if err := s.save(r.Context(), batch); err != nil {
				s.log.Error("usage", "error", err, "request_id", httpx.RequestIDFrom(r.Context()))
				httpx.WriteError(w, http.StatusInternalServerError, "internal", "The counts could not be saved just now.")
				return
			}
		}
		w.WriteHeader(http.StatusNoContent)
	})
}

// Clean checks a batch and turns it into totals. keep is false for a well-formed batch from outside the last
// KeepDays days (or from tomorrow, a wrong clock): it is answered 204 and dropped. msg names what is wrong otherwise.
func Clean(b Body, now time.Time) (batch Batch, keep bool, msg string) {
	if !dayFormat.MatchString(b.Day) {
		return Batch{}, false, "day must be YYYY-MM-DD"
	}
	day, err := time.ParseInLocation("2006-01-02", b.Day, IST)
	if err != nil {
		return Batch{}, false, "day must be a real date"
	}
	today := now.In(IST)
	today = time.Date(today.Year(), today.Month(), today.Day(), 0, 0, 0, 0, IST)
	keep = !day.After(today) && !day.Before(today.AddDate(0, 0, -KeepDays))

	if len(b.Pages) > MaxNames || len(b.Features) > MaxNames || len(b.Refs) > MaxNames || len(b.Sets) > MaxSets {
		return Batch{}, false, "too many names in one batch"
	}
	batch = Batch{Day: b.Day, Sets: map[SetKey]SetSum{}}
	add := func(kind string, m map[string]int, re *regexp.Regexp) string {
		for name, n := range m {
			if !re.MatchString(name) {
				return kind + " name not allowed: " + name
			}
			if n <= 0 {
				continue
			}
			batch.Counts = append(batch.Counts, Count{Kind: kind, Name: name, N: min(n, MaxPerName)})
		}
		return ""
	}
	for _, step := range []struct {
		kind string
		m    map[string]int
		re   *regexp.Regexp
	}{{"page", b.Pages, pageName}, {"feature", b.Features, featureName}, {"ref", b.Refs, refName}} {
		if msg := add(step.kind, step.m, step.re); msg != "" {
			return Batch{}, false, msg
		}
	}
	for _, a := range b.Sets {
		switch {
		case !setID.MatchString(a.ID) || !version.MatchString(a.V):
			return Batch{}, false, "set not allowed: " + a.ID
		case a.N < 1 || a.N > maxQuestion || a.C < 0 || a.C > a.N:
			return Batch{}, false, "set counts out of range: " + a.ID
		case a.Secs < 1 || a.Secs > MaxSetSecs:
			continue // not a timing worth keeping
		}
		k := SetKey{SetID: a.ID, Version: a.V, Minute: min(a.Secs/60, MaxMinute)}
		sum := batch.Sets[k]
		sum.Attempts++
		sum.Correct += a.C
		sum.Questions += a.N
		batch.Sets[k] = sum
	}
	return batch, keep, ""
}

// Postgres adds batches to usage.counts and usage.set_times, in one transaction.
func Postgres(db *pgxpool.Pool) Store {
	return func(ctx context.Context, b Batch) error {
		tx, err := db.Begin(ctx)
		if err != nil {
			return err
		}
		defer func() { _ = tx.Rollback(ctx) }()
		if len(b.Counts) > 0 {
			kinds, names, ns := make([]string, len(b.Counts)), make([]string, len(b.Counts)), make([]int32, len(b.Counts))
			for i, c := range b.Counts {
				kinds[i], names[i], ns[i] = c.Kind, c.Name, int32(c.N)
			}
			if _, err := tx.Exec(ctx, `insert into usage.counts (day, kind, name, n)
				select $1::date, k, nm, c from unnest($2::text[], $3::text[], $4::int[]) as t(k, nm, c)
				on conflict (day, kind, name) do update set n = usage.counts.n + excluded.n`, b.Day, kinds, names, ns); err != nil {
				return err
			}
		}
		if len(b.Sets) > 0 {
			var ids, vs []string
			var mins, atts, cs, qs []int32
			for k, s := range b.Sets {
				ids, vs = append(ids, k.SetID), append(vs, k.Version)
				mins, atts, cs, qs = append(mins, int32(k.Minute)), append(atts, int32(s.Attempts)), append(cs, int32(s.Correct)), append(qs, int32(s.Questions))
			}
			if _, err := tx.Exec(ctx, `insert into usage.set_times (day, set_id, version, minute, attempts, correct, questions)
				select $1::date, s, v, m, a, c, q from unnest($2::text[], $3::text[], $4::int[], $5::int[], $6::int[], $7::int[]) as t(s, v, m, a, c, q)
				on conflict (day, set_id, version, minute) do update set attempts = usage.set_times.attempts + excluded.attempts,
					correct = usage.set_times.correct + excluded.correct, questions = usage.set_times.questions + excluded.questions`,
				b.Day, ids, vs, mins, atts, cs, qs); err != nil {
				return err
			}
		}
		return tx.Commit(ctx)
	}
}
