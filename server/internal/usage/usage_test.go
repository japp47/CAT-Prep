package usage

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

// 2 Dec 2026, 22:00 in India, which is 16:30 UTC.
var now = time.Date(2026, 12, 2, 16, 30, 0, 0, time.UTC)

func TestCleanAddsUpSetsIntoMinuteBuckets(t *testing.T) {
	b, keep, msg := Clean(Body{Day: "2026-12-02",
		Pages:    map[string]int{"/today": 3, "/practice/rc": 1, "/guides": 0},
		Features: map[string]int{"setup:done": 1},
		Refs:     map[string]int{"instagram.com": 2, "ref:ig": 1},
		Sets: []SetAttempt{
			{ID: "rc:pat-proxies", V: "a1", Secs: 610, C: 3, N: 4},
			{ID: "rc:pat-proxies", V: "a1", Secs: 659, C: 4, N: 4}, // the same minute: one bucket, two attempts
			{ID: "rc:pat-proxies", V: "a1", Secs: 0, C: 1, N: 4},   // no timing: dropped
			{ID: "lr:arr-1", V: "", Secs: 9 * 3600, C: 1, N: 4},    // longer than three hours: dropped
		}}, now)
	if msg != "" || !keep {
		t.Fatalf("msg %q keep %v", msg, keep)
	}
	if len(b.Counts) != 5 { // the zero count is left out
		t.Fatalf("counts %v", b.Counts)
	}
	got := b.Sets[SetKey{"rc:pat-proxies", "a1", 10}]
	if got != (SetSum{Attempts: 2, Correct: 7, Questions: 8}) || len(b.Sets) != 1 {
		t.Fatalf("sets %v", b.Sets)
	}
}

func TestCleanRefusesIdsAndQueriesInNames(t *testing.T) {
	for _, body := range []Body{
		{Day: "2026-12-02", Pages: map[string]int{"/practice/rc?id=1": 1}},
		{Day: "2026-12-02", Pages: map[string]int{"/Today": 1}},
		{Day: "2026-12-02", Features: map[string]int{"a b": 1}},
		{Day: "2026-12-02", Refs: map[string]int{"https://x.com/path": 1}},
		{Day: "2026-12-02", Sets: []SetAttempt{{ID: "rc:x", Secs: 60, C: 5, N: 4}}},
		{Day: "2 Dec", Pages: map[string]int{"/today": 1}},
		{Day: "2026-02-30", Pages: map[string]int{"/today": 1}},
	} {
		if _, _, msg := Clean(body, now); msg == "" {
			t.Errorf("accepted %+v", body)
		}
	}
}

func TestCleanCapsCountsAndDropsOldOrFutureDays(t *testing.T) {
	b, _, _ := Clean(Body{Day: "2026-12-02", Pages: map[string]int{"/today": 1_000_000}}, now)
	if b.Counts[0].N != MaxPerName {
		t.Fatalf("count %d", b.Counts[0].N)
	}
	for day, want := range map[string]bool{"2026-12-02": true, "2026-11-25": true, "2026-11-24": false, "2026-12-03": false} {
		if _, keep, msg := Clean(Body{Day: day}, now); keep != want || msg != "" {
			t.Errorf("%s: keep %v msg %q", day, keep, msg)
		}
	}
	// Just after midnight in India the new day is already today, though it is still the day before in UTC.
	if _, keep, _ := Clean(Body{Day: "2026-12-03"}, time.Date(2026, 12, 2, 18, 45, 0, 0, time.UTC)); !keep {
		t.Fatal("IST midnight")
	}
}

func TestMedianIsTheMinuteOfTheMiddleAttempt(t *testing.T) {
	for _, c := range []struct {
		h    []Bucket
		want int
	}{
		{nil, 0},
		{[]Bucket{{8, 1}}, 8},
		{[]Bucket{{5, 1}, {9, 1}}, 5},
		{[]Bucket{{5, 1}, {9, 1}, {30, 1}}, 9},
		{[]Bucket{{6, 10}, {7, 1}, {40, 9}}, 6},
	} {
		if got := Median(c.h); got != c.want {
			t.Errorf("%v: %d, want %d", c.h, got, c.want)
		}
	}
}

func TestHandlerSavesDropsAndLimits(t *testing.T) {
	var saved []Batch
	s := New(func(_ context.Context, b Batch) error { saved = append(saved, b); return nil }, slog.New(slog.NewTextHandler(io.Discard, nil)), 2)
	s.now = func() time.Time { return now }
	post := func(body any) int {
		raw, _ := json.Marshal(body)
		w := httptest.NewRecorder()
		s.Handler().ServeHTTP(w, httptest.NewRequest(http.MethodPost, "/v1/usage", bytes.NewReader(raw)))
		return w.Code
	}
	if got := post(Body{Day: "2026-12-02", Pages: map[string]int{"/today": 1}}); got != http.StatusNoContent || len(saved) != 1 {
		t.Fatalf("save: %d, %d batches", got, len(saved))
	}
	if got := post(Body{Day: "2026-10-01", Pages: map[string]int{"/today": 1}}); got != http.StatusNoContent || len(saved) != 1 {
		t.Fatalf("old day: %d, %d batches", got, len(saved))
	}
	if got := post(Body{Day: "2026-12-02"}); got != http.StatusTooManyRequests {
		t.Fatalf("limit: %d", got)
	}
	w := httptest.NewRecorder()
	big := `{"day":"2026-12-02","features":{"` + strings.Repeat("a", 40<<10) + `":1}}`
	s.Handler().ServeHTTP(w, httptest.NewRequest(http.MethodPost, "/v1/usage", strings.NewReader(big)))
	if w.Code != http.StatusRequestEntityTooLarge {
		t.Fatalf("big body: %d", w.Code)
	}
}
