-- Usage counts (D5, decided 2 Dec 2026; docs/feature.md F49): daily totals only. No identity, no device, no address:
-- nothing here can say what one student did. Pages, features and referrers are counted per day; set attempts are
-- kept as a histogram of whole minutes per set version, so medians can be computed later (F109) without storing
-- any single attempt.

-- +goose Up
create schema usage;
comment on schema usage is '99ile: daily usage totals. Nothing about any one student';
grant usage on schema usage to cat_app, cat_readonly;

create table usage.counts (
  day   date not null,
  kind  text not null check (kind in ('page', 'feature', 'ref')),
  name  text not null check (name ~ '^[a-z0-9/:._-]{1,100}$'),
  n     integer not null check (n > 0),
  primary key (day, kind, name)
);
comment on table usage.counts is 'How many times a page was opened, a feature used or a referrer seen, per day (IST)';
comment on column usage.counts.day is 'The day in India (IST) the browser counted it';
comment on column usage.counts.kind is 'page (route without ids), feature (a named action) or ref (the host a visit came from, or ref:<tag>)';
comment on column usage.counts.name is 'Lower case, no ids or query strings';
comment on column usage.counts.n is 'The total for that day';

create table usage.set_times (
  day       date not null,
  set_id    text not null check (set_id ~ '^[A-Za-z0-9:_.-]{1,100}$'),
  version   text not null default '' check (version ~ '^[A-Za-z0-9_-]{0,24}$'),
  minute    smallint not null check (minute between 0 and 120),
  attempts  integer not null check (attempts > 0),
  correct   integer not null check (correct >= 0),
  questions integer not null check (questions >= correct),
  primary key (day, set_id, version, minute)
);
comment on table usage.set_times is 'Timed set attempts as a histogram: how many attempts of a set version took this many whole minutes';
comment on column usage.set_times.set_id is 'rc:<set> or lr:<set>; article sets are never counted here';
comment on column usage.set_times.version is 'The content version on the attempt (F46), so an edited set starts a new count';
comment on column usage.set_times.minute is 'Whole minutes the attempt took, 120 meaning two hours or more';
comment on column usage.set_times.correct is 'Right answers across these attempts';
comment on column usage.set_times.questions is 'Questions across these attempts';

-- The server adds to totals (insert ... on conflict do update reads the old total, hence select).
grant select, insert, update on usage.counts, usage.set_times to cat_app;
grant select on usage.counts, usage.set_times to cat_readonly;

select app.lock_out_api_roles('usage');

-- +goose Down
drop table usage.set_times;
drop table usage.counts;
drop schema usage;
