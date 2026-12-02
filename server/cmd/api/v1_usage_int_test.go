package main

import (
	"context"
	"net/http"
	"testing"
	"time"

	"github.com/japp47/CAT-Prep/server/internal/ids"
	"github.com/japp47/CAT-Prep/server/internal/usage"
)

// Usage counts (D5), end to end as cat_app: two batches add up, nothing about the sender is kept.

func TestUsageBatchesAddUpWithoutAnyIdentity(t *testing.T) {
	srv, admin := apiServer(t, testOpts)
	ctx := context.Background()
	day := time.Now().In(usage.IST).Format("2006-01-02")
	tag := "t-" + ids.New()[24:] // the random tail, so runs never meet
	set := "rc:" + tag
	batch := map[string]any{
		"day":      day,
		"pages":    map[string]int{"/" + tag: 2},
		"features": map[string]int{tag: 1},
		"refs":     map[string]int{"ref:" + tag: 1},
		"sets":     []map[string]any{{"id": set, "v": "v1", "secs": 125, "c": 3, "n": 4}},
	}
	guest := newDevice(t, srv)
	synced := newDevice(t, srv).turnOn()
	for _, d := range []*device{guest, synced} {
		if got := d.call("/v1/usage", batch, nil); got != http.StatusNoContent {
			t.Fatalf("usage: %d", got)
		}
	}
	var pages int
	if err := admin.QueryRow(ctx, `select n from usage.counts where day = $1::date and kind = 'page' and name = $2`, day, "/"+tag).Scan(&pages); err != nil || pages != 4 {
		t.Fatalf("pages %d, %v", pages, err)
	}
	var attempts, correct, questions, minute int
	if err := admin.QueryRow(ctx, `select minute, attempts, correct, questions from usage.set_times where set_id = $1`, set).
		Scan(&minute, &attempts, &correct, &questions); err != nil || minute != 2 || attempts != 2 || correct != 6 || questions != 8 {
		t.Fatalf("set row: minute %d attempts %d correct %d questions %d, %v", minute, attempts, correct, questions, err)
	}
	// The tables have no column that could hold who sent a batch.
	var cols int
	_ = admin.QueryRow(ctx, `select count(*) from information_schema.columns where table_schema = 'usage'
		and (column_name like '%identity%' or column_name like '%device%' or column_name like '%ip%' or column_name like '%user%')`).Scan(&cols)
	if cols != 0 {
		t.Fatalf("%d columns that could identify a sender", cols)
	}

	rep, err := usage.BuildReport(ctx, admin, 1, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	found := false
	for _, s := range rep.Sets {
		if s.ID == set {
			found = s.Attempts == 2 && s.MedianMinutes == nil // under MinAttempts: count only
		}
	}
	if !found {
		t.Fatalf("report sets %+v", rep.Sets)
	}
	if got := guest.call("/v1/usage", map[string]any{"day": day, "pages": map[string]int{"/practice/rc/secret?x=1": 1}}, nil); got != http.StatusBadRequest {
		t.Fatalf("a page with a query: %d", got)
	}
}
