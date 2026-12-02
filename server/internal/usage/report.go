package usage

import (
	"context"
	"log/slog"
	"net/http"
	"sort"
	"strconv"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/japp47/CAT-Prep/server/internal/httpx"
)

// MinAttempts is the fewest timed attempts before a set's median is shown (docs/analyze.md A36; F109 uses the same
// rule in public). Below it the report gives the count only.
const MinAttempts = 20

// Named is one name's total over the window.
type Named struct {
	Name string `json:"name"`
	N    int64  `json:"n"`
}

// Daily is one day's page views and feature uses.
type Daily struct {
	Day      string `json:"day"`
	Pages    int64  `json:"pages"`
	Features int64  `json:"features"`
}

// SetStat is one set version's timed attempts over the window. MedianMinutes and Accuracy are null under MinAttempts.
type SetStat struct {
	ID            string   `json:"id"`
	Version       string   `json:"version"`
	Attempts      int64    `json:"attempts"`
	MedianMinutes *int     `json:"medianMinutes"`
	Accuracy      *float64 `json:"accuracy"` // right answers / questions, 0 to 1
}

// Report is GET /v1/admin/usage: totals over the last Days days, nothing about any one student.
type Report struct {
	Days        int       `json:"days"`
	From        string    `json:"from"`
	Daily       []Daily   `json:"daily"`
	Pages       []Named   `json:"pages"`
	Features    []Named   `json:"features"`
	Refs        []Named   `json:"refs"`
	Sets        []SetStat `json:"sets"`
	MinAttempts int       `json:"minAttempts"`
}

// Top is how many names each list shows.
const Top = 50

// ReportHandler answers GET /v1/admin/usage?days=N (1 to 90, default 28). The caller checks the staff permission.
func ReportHandler(db *pgxpool.Pool, log *slog.Logger) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		days := 28
		if v, err := strconv.Atoi(r.URL.Query().Get("days")); err == nil && v >= 1 && v <= 90 {
			days = v
		}
		rep, err := BuildReport(r.Context(), db, days, time.Now())
		if err != nil {
			log.Error("usage report", "error", err, "request_id", httpx.RequestIDFrom(r.Context()))
			httpx.WriteError(w, http.StatusInternalServerError, "internal", "Something went wrong on our side.")
			return
		}
		httpx.WriteJSON(w, http.StatusOK, rep)
	})
}

// BuildReport reads the totals from the day days-1 before today (IST) to today.
func BuildReport(ctx context.Context, db *pgxpool.Pool, days int, now time.Time) (Report, error) {
	from := now.In(IST).AddDate(0, 0, -(days - 1)).Format("2006-01-02")
	rep := Report{Days: days, From: from, MinAttempts: MinAttempts, Daily: []Daily{}, Pages: []Named{}, Features: []Named{}, Refs: []Named{}, Sets: []SetStat{}}

	rows, err := db.Query(ctx, `select day::text, coalesce(sum(n) filter (where kind = 'page'), 0), coalesce(sum(n) filter (where kind = 'feature'), 0)
		from usage.counts where day >= $1::date group by day order by day`, from)
	if err != nil {
		return rep, err
	}
	for rows.Next() {
		var d Daily
		if err := rows.Scan(&d.Day, &d.Pages, &d.Features); err != nil {
			return rep, err
		}
		rep.Daily = append(rep.Daily, d)
	}
	if err := rows.Err(); err != nil {
		return rep, err
	}

	rows, err = db.Query(ctx, `select kind, name, sum(n) as total from usage.counts where day >= $1::date
		group by kind, name order by total desc, name`, from)
	if err != nil {
		return rep, err
	}
	for rows.Next() {
		var kind string
		var n Named
		if err := rows.Scan(&kind, &n.Name, &n.N); err != nil {
			return rep, err
		}
		list := map[string]*[]Named{"page": &rep.Pages, "feature": &rep.Features, "ref": &rep.Refs}[kind]
		if list != nil && len(*list) < Top {
			*list = append(*list, n)
		}
	}
	if err := rows.Err(); err != nil {
		return rep, err
	}

	rows, err = db.Query(ctx, `select set_id, version, minute, sum(attempts), sum(correct), sum(questions) from usage.set_times
		where day >= $1::date group by set_id, version, minute order by set_id, version, minute`, from)
	if err != nil {
		return rep, err
	}
	type acc struct {
		stat       SetStat
		hist       []Bucket
		right, qus int64
	}
	byKey := map[string]*acc{}
	var order []string
	for rows.Next() {
		var id, v string
		var minute int
		var a, c, q int64
		if err := rows.Scan(&id, &v, &minute, &a, &c, &q); err != nil {
			return rep, err
		}
		key := id + "\x00" + v
		x := byKey[key]
		if x == nil {
			x = &acc{stat: SetStat{ID: id, Version: v}}
			byKey[key] = x
			order = append(order, key)
		}
		x.stat.Attempts += a
		x.right += c
		x.qus += q
		x.hist = append(x.hist, Bucket{Minute: minute, Attempts: a})
	}
	if err := rows.Err(); err != nil {
		return rep, err
	}
	for _, k := range order {
		x := byKey[k]
		if x.stat.Attempts >= MinAttempts {
			m := Median(x.hist)
			x.stat.MedianMinutes = &m
			if x.qus > 0 {
				share := float64(x.right) / float64(x.qus)
				x.stat.Accuracy = &share
			}
		}
		rep.Sets = append(rep.Sets, x.stat)
	}
	sort.SliceStable(rep.Sets, func(i, j int) bool { return rep.Sets[i].Attempts > rep.Sets[j].Attempts })
	if len(rep.Sets) > Top*2 {
		rep.Sets = rep.Sets[:Top*2]
	}
	return rep, nil
}

// Bucket is one minute of a set's histogram.
type Bucket struct {
	Minute   int
	Attempts int64
}

// Median is the lower median minute of a histogram sorted by minute: the minute bucket holding the middle attempt
// (for an even count, the first of the two middle attempts). Minutes are whole, so this is "about N minutes".
func Median(h []Bucket) int {
	var total int64
	for _, b := range h {
		total += b.Attempts
	}
	if total == 0 {
		return 0
	}
	mid := (total + 1) / 2
	var seen int64
	for _, b := range h {
		seen += b.Attempts
		if seen >= mid {
			return b.Minute
		}
	}
	return h[len(h)-1].Minute
}
