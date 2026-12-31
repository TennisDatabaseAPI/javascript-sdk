# Tennis Database API: JavaScript and TypeScript client

The official JavaScript client for the [Tennis Database API](https://tennisdatabaseapi.com): tennis results back to 1877 for men and women, live scores, fixtures, rankings, Elo, serve and return statistics, point by point, draws, head to head and closing prices.

[Website](https://tennisdatabaseapi.com) · [Documentation](https://tennisdatabaseapi.com/documentation) · [Get a free key](https://tennisdatabaseapi.com/documentation/quick-start) · [Plans](https://tennisdatabaseapi.com/pricing) · [Support](https://tennisdatabaseapi.com/support)

```js
import { TennisAPI } from 'tennisdatabaseapi';

const tennis = new TennisAPI('your key');

for await (const { winner, loser, score, tournament } of await tennis.matches.yesterday()) {
  console.log(winner.name, 'beat', loser.name, score, 'at', tournament.name);
}
```

That runs on the free key.

## Contents

- [What the data covers](#what-the-data-covers)
- [Install](#install)
- [Quick start](#quick-start)
- [What the free key opens](#what-the-free-key-opens)
- [Recipes](#recipes): [find a player](#find-a-player) · [head to head](#head-to-head) · [serve and return statistics](#serve-and-return-statistics) · [rankings and Elo](#rankings-and-elo) · [a Grand Slam draw](#a-grand-slam-draw) · [fixtures and live scores](#fixtures-and-live-scores) · [point by point](#point-by-point)
- [Every endpoint](#every-endpoint)
- [Paging](#paging)
- [TypeScript](#typescript)
- [Errors](#errors)
- [Limits and retries](#limits-and-retries)
- [Settings](#settings)
- [Questions](#questions)

## What the data covers

| | |
|---|---|
| **Results** | More than 2.3 million matches from 1877 to today, from Grand Slams and tour events to challengers and ITF tournaments, singles and doubles |
| **Statistics** | Aces, double faults, first serve, break points, points won on serve and return and more, for the match and each set |
| **Point by point** | Every game in order, with who served, breaks, break points and set points |
| **Players** | Profiles, records by season and surface, titles, and head to head |
| **Rankings** | The lists now and by week, men from 1973 and women from 2003, and an Elo rating before every match |
| **Tournaments** | Every season held, with its matches, draw and champions |
| **Closing prices** | The market's closing and opening prices for matches already played, and how often the favourite won |
| **Now** | Fixtures up to two days ahead, and live scores read every 15 seconds |

Older and lower-level matches have fewer details than recent tour matches. The [coverage page](https://tennisdatabaseapi.com/coverage) counts what is held, season by season.

## Install

```bash
npm install github:TennisDatabaseAPI/javascript-sdk
```

Node 18 or newer, Deno, Bun or Cloudflare Workers. No dependencies, and the types are included. It is an ES module, so use `import`.

## Quick start

1. Get a [free key](https://tennisdatabaseapi.com/documentation/quick-start). No card is needed.
2. Set it as `TENNIS_API_KEY`, or pass it to `new TennisAPI('your key')`.
3. Ask for something:

```js
import { TennisAPI } from 'tennisdatabaseapi';

const tennis = new TennisAPI();
for await (const m of await tennis.matches.onDay({ date: 'yesterday', tour: 'women' })) {
  console.log(m.tournament.name, m.round, m.winner.name, m.score);
}
```

Every call gives an answer with the data in it, and what the API said about the call:

```js
const player = await tennis.players.get('pl_f560sfd7');
player.data.full_name;               // 'Zverev Alexander'
player.meta;                         // paging, and notes on the answer
player.rateLimit.quotaRemaining;     // calls left
```

What a call must have goes first; everything else goes in an object, under the API's own names: `tennis.rankings.elo({ tour: 'women', surface: 'clay' })`. Dates can be `YYYY-MM-DD` or a `Date`.

There are more ready-to-run scripts in [`examples/`](examples).

## What the free key opens

26 of the 46 endpoints here, marked **Free** in [the table below](#every-endpoint), at 10 calls a minute and 50 a day. Matches on it run from yesterday to two days ahead. Rankings, Elo, player profiles, titles and champions are open too.

A call your plan does not reach throws `UpgradeRequiredError` and says which plan opens it. A single field your plan does not include is still there, as `null`.

## Recipes

### Find a player

```js
for (const p of (await tennis.players.search('zverev', { tour: 'men' })).data) {
  console.log(p.id, p.full_name, p.country, p.ranking);
}
```

Every list and match gives the same `id`, so you only look it up once.

### Head to head

```js
const meetings = await tennis.players.headToHead('pl_f560sfd7', 'pl_3vde2gfg');
console.log(meetings.meta.wins);                                // wins of each, by id
for await (const m of meetings) console.log(m.date, m.tournament.name, m.winner.name, m.score);
```

### Serve and return statistics

```js
// One match, or one set of it
const { data: match } = await tennis.matches.statistics('mt_9e5aq213');
console.log(match.stats.match.aces.winner, match.stats.match.aces.loser);
console.log(match.stats.set_1.break_points_won);

// A player's season on one surface, beside their opponents
const { data: clay } = await tennis.players.statistics('pl_f560sfd7', { season: 2026, surface: 'clay' });
const held = clay.stats.service_games_won;
console.log(held.player.pct, held.opponents.pct);

// Season by season
const { data: years } = await tennis.players.seasonStatistics('pl_f560sfd7', { from_season: 2024 });
for (const s of years.seasons) console.log(s.season, s.matches_played, 'matches,', s.stats.aces.player.per_match, 'aces a match');
```

### Rankings and Elo

```js
for (const row of (await tennis.rankings.current({ tour: 'women', limit: 10 })).data) {
  console.log(row.rank, row.player.name, row.elo);
}

await tennis.rankings.onDate('2015-06-01', { tour: 'men' });              // the list of that week
await tennis.rankings.elo({ tour: 'women', surface: 'clay' });        // the best on clay

for await (const w of await tennis.players.rankings('pl_f560sfd7', { from: '2026-01-01' })) {
  console.log(w.week, w.rank, w.points);
}
```

### A Grand Slam draw

```js
const { data: draw } = await tennis.tournaments.draw('tn_1d50xrzv', 2026);      // the men's US Open
for (const r of draw.rounds) console.log(r.round, r.matches.length);

const { data: history } = await tennis.tournaments.champions('tn_1d50xrzv');
for (const f of history.champions.slice(0, 10)) console.log(f.season, f.champion.name, f.score);
```

`tennis.tournaments.search('wimbledon')` finds the ids. The men's and women's events have one each.

### Fixtures and live scores

```js
for await (const f of await tennis.matches.fixtures({ tier: 'tour' })) {
  console.log(f.start_time, f.player_1.player.name, 'v', f.player_2.player.name);
}

for await (const m of await tennis.matches.live()) console.log(m.id, m.score, m.age_seconds, 'seconds old');

const news = await tennis.matches.liveChanges({ tour: 'men' });                 // the last 15 minutes
const next = news.meta.next_cursor;    // pass it as since next time, and only what is new comes back
```

### Point by point

```js
const { data: points } = await tennis.matches.points('mt_9e5aq213');
for (const g of points.games) {
  console.log(g.set, g.game, 'served by the', g.server, g.break ? 'break' : '', g.points);
}
```

## Every endpoint

Each endpoint links to its own page in the documentation, with every parameter. **Paid** is any paid plan, **Live** a plan with live scores.

### Matches, results and live scores

| Call | Endpoint | What it gives | Plan |
|---|---|---|---|
| `matches.onDay()` | [`GET /v1/matches`](https://tennisdatabaseapi.com/documentation/endpoints/matches) | Every singles match of a day, with scores and closing prices | Free |
| `matches.yesterday()` | [`GET /v1/results/yesterday`](https://tennisdatabaseapi.com/documentation/endpoints/results-yesterday) | Yesterday's results | Free |
| `matches.fixtures()` | [`GET /v1/fixtures`](https://tennisdatabaseapi.com/documentation/endpoints/fixtures) | Matches under way and up to two days ahead, with start time, rankings and Elo | Free |
| `matches.live()` | [`GET /v1/live`](https://tennisdatabaseapi.com/documentation/endpoints/live) | Singles matches in play, read every 15 seconds, and those just finished | Live |
| `matches.liveMatch()` | [`GET /v1/live/{id}`](https://tennisdatabaseapi.com/documentation/endpoints/live-match) | One match in play, point by point | Live |
| `matches.liveStatistics()` | [`GET /v1/live/{id}/statistics`](https://tennisdatabaseapi.com/documentation/endpoints/live-statistics) | Running serve and return figures of a match in play | Live |
| `matches.liveChanges()` | [`GET /v1/live/changes`](https://tennisdatabaseapi.com/documentation/endpoints/live-changes) | Only what is new in live matches since the last call: each point, game and set | Live |
| `matches.get()` | [`GET /v1/matches/{id}`](https://tennisdatabaseapi.com/documentation/endpoints/match) | One match in full, with statistics, prices, court, weather and every point | Free |
| `matches.statistics()` | [`GET /v1/matches/{id}/statistics`](https://tennisdatabaseapi.com/documentation/endpoints/match-statistics) | Serve and return figures for the match and each set | Free |
| `matches.points()` | [`GET /v1/matches/{id}/points`](https://tennisdatabaseapi.com/documentation/endpoints/match-points) | Every game and point, with who served and who broke | Free |
| `matches.prices()` | [`GET /v1/matches/{id}/odds`](https://tennisdatabaseapi.com/documentation/endpoints/match-odds) | Closing and opening prices, and the games, sets and score markets | Free |
| `matches.priceMoves()` | [`GET /v1/matches/{id}/moves`](https://tennisdatabaseapi.com/documentation/endpoints/match-moves) | Each change of the match price before the start, timed | Free |

### Players

| Call | Endpoint | What it gives | Plan |
|---|---|---|---|
| `players.search()` | [`GET /v1/players`](https://tennisdatabaseapi.com/documentation/endpoints/players) | Find players by at least 3 letters of a name | Free |
| `players.get()` | [`GET /v1/players/{id}`](https://tennisdatabaseapi.com/documentation/endpoints/player) | A player's profile, with wins and losses by surface | Free |
| `players.matches()` | [`GET /v1/players/{id}/matches`](https://tennisdatabaseapi.com/documentation/endpoints/player-matches) | A player's matches, newest first | Paid |
| `players.seasons()` | [`GET /v1/players/{id}/seasons`](https://tennisdatabaseapi.com/documentation/endpoints/player-seasons) | Won and lost by season, and by surface within each | Free |
| `players.statistics()` | [`GET /v1/players/{id}/statistics`](https://tennisdatabaseapi.com/documentation/endpoints/player-statistics) | Serve and return figures over many matches, beside those of the opponents | Paid |
| `players.seasonStatistics()` | [`GET /v1/players/{id}/statistics/seasons`](https://tennisdatabaseapi.com/documentation/endpoints/player-statistics-seasons) | Serve and return figures season by season, beside those of the opponents | Paid |
| `players.titles()` | [`GET /v1/players/{id}/titles`](https://tennisdatabaseapi.com/documentation/endpoints/player-titles) | Every final won and lost, by level | Free |
| `players.rankings()` | [`GET /v1/players/{id}/rankings`](https://tennisdatabaseapi.com/documentation/endpoints/player-rankings) | Ranking and points week by week, newest first | Paid |
| `players.elo()` | [`GET /v1/players/{id}/elo`](https://tennisdatabaseapi.com/documentation/endpoints/player-elo) | The Elo rating now, and before every match | Paid |
| `players.headToHead()` | [`GET /v1/h2h/{a}/{b}`](https://tennisdatabaseapi.com/documentation/endpoints/h2h) | Every meeting of two players | Paid |
| `players.headToHeadStatistics()` | [`GET /v1/h2h/{a}/{b}/statistics`](https://tennisdatabaseapi.com/documentation/endpoints/h2h-statistics) | Two players' serve and return figures over their matches against each other | Paid |

### Rankings and Elo

| Call | Endpoint | What it gives | Plan |
|---|---|---|---|
| `rankings.current()` | [`GET /v1/rankings`](https://tennisdatabaseapi.com/documentation/endpoints/rankings) | The singles rankings now, with each player's highest ranking and Elo | Free |
| `rankings.onDate()` | [`GET /v1/rankings/{date}`](https://tennisdatabaseapi.com/documentation/endpoints/rankings-date) | The list of the week of a date, men from 1973 and women from 2003 | Paid |
| `rankings.elo()` | [`GET /v1/elo`](https://tennisdatabaseapi.com/documentation/endpoints/elo) | The players Elo rates highest, overall or on one surface | Free |

### Tournaments

| Call | Endpoint | What it gives | Plan |
|---|---|---|---|
| `tournaments.search()` | [`GET /v1/tournaments`](https://tennisdatabaseapi.com/documentation/endpoints/tournaments) | Tournaments by name, tour or tier | Free |
| `tournaments.get()` | [`GET /v1/tournaments/{id}`](https://tennisdatabaseapi.com/documentation/endpoints/tournament) | A tournament and every season held | Free |
| `tournaments.champions()` | [`GET /v1/tournaments/{id}/champions`](https://tennisdatabaseapi.com/documentation/endpoints/tournament-champions) | The final of every season, and who has won it most | Free |
| `tournaments.season()` | [`GET /v1/tournaments/{id}/{season}`](https://tennisdatabaseapi.com/documentation/endpoints/tournament-season) | Every match of one season | Paid |
| `tournaments.draw()` | [`GET /v1/tournaments/{id}/{season}/draw`](https://tennisdatabaseapi.com/documentation/endpoints/tournament-draw) | One season round by round, with seeds and entry | Paid |
| `tournaments.calendar()` | [`GET /v1/calendar`](https://tennisdatabaseapi.com/documentation/endpoints/calendar) | The events played in the week of a date, this week when left out | Free |

### Doubles

| Call | Endpoint | What it gives | Plan |
|---|---|---|---|
| `doubles.onDay()` | [`GET /v1/doubles`](https://tennisdatabaseapi.com/documentation/endpoints/doubles) | Every doubles match of a day, yesterday when left out, with both pairs and the score | Paid |
| `doubles.statistics()` | [`GET /v1/doubles/matches/{id}/statistics`](https://tennisdatabaseapi.com/documentation/endpoints/doubles-statistics) | Each pair's serve and return figures, where the match has them | Paid |
| `doubles.points()` | [`GET /v1/doubles/matches/{id}/points`](https://tennisdatabaseapi.com/documentation/endpoints/doubles-points) | Every game and point, where the match has them | Paid |
| `doubles.pair()` | [`GET /v1/doubles/pairs/{id}`](https://tennisdatabaseapi.com/documentation/endpoints/doubles-pair) | A pair's record together | Paid |

### Closing prices

| Call | Endpoint | What it gives | Plan |
|---|---|---|---|
| `markets.accuracy()` | [`GET /v1/markets/accuracy`](https://tennisdatabaseapi.com/documentation/endpoints/markets-accuracy) | How often the closing favourite won, by price, level, surface and season | Free |
| `markets.upsets()` | [`GET /v1/markets/upsets`](https://tennisdatabaseapi.com/documentation/endpoints/markets-upsets) | The biggest upsets at Grand Slam and tour level, by closing price | Free |
| `markets.margins()` | [`GET /v1/markets/margins`](https://tennisdatabaseapi.com/documentation/endpoints/markets-margins) | Each bookmaker's average margin since the start of last year | Paid |

### Records

| Call | Endpoint | What it gives | Plan |
|---|---|---|---|
| `records.allTime()` | [`GET /v1/records`](https://tennisdatabaseapi.com/documentation/endpoints/records) | The most matches won and the most titles, all time | Free |
| `records.season()` | [`GET /v1/records/{season}`](https://tennisdatabaseapi.com/documentation/endpoints/records-season) | The most matches won and the most titles in one season | Free |

### Search and coverage

| Call | Endpoint | What it gives | Plan |
|---|---|---|---|
| `database.search()` | [`GET /v1/search`](https://tennisdatabaseapi.com/documentation/endpoints/search) | Players and tournaments together, by at least 2 letters of a name | Free |
| `database.coverage()` | [`GET /v1/meta/coverage`](https://tennisdatabaseapi.com/documentation/endpoints/coverage) | What is held, season by season | Free |
| `database.freshness()` | [`GET /v1/freshness`](https://tennisdatabaseapi.com/documentation/endpoints/freshness) | The newest day held of each kind of data | Free |
| `database.changes()` | [`GET /v1/changes`](https://tennisdatabaseapi.com/documentation/endpoints/changes) | Which matches were added, corrected or removed since a time | Paid |

### Your key

| Call | Endpoint | What it gives | Plan |
|---|---|---|---|
| `account.usage()` | [`GET /v1/usage`](https://tennisdatabaseapi.com/documentation/endpoints/usage) | Your plan, calls used, limits and the dates it reads | Free |

## Paging

Long lists come a page at a time. Loop over an answer to walk all of them, fetching as you go:

```js
const matches = await tennis.players.matches('pl_f560sfd7');

matches.data;                                           // this page
for await (const m of matches) { }                      // every match
for await (const m of matches.items({ max: 100 })) { }  // the last 100
for await (const page of matches.pages()) { }           // page by page
```

Each page is one call.

## TypeScript

The types come with the package: every call, its parameters, the answer and the errors. The rows themselves are `any`; the [documentation](https://tennisdatabaseapi.com/documentation) shows the fields of each one.

```ts
import { TennisAPI, type Answer } from 'tennisdatabaseapi';

const table: Answer = await new TennisAPI().rankings.current({ tour: 'men' });
```

## Errors

Every error extends `TennisAPIError`. Those the API sends also carry `status`, `code` and `docs`, a link that explains it.

| Error | When |
|---|---|
| `AuthenticationError` | No key, or one the API does not know |
| `UpgradeRequiredError` | The endpoint or the dates are on a bigger plan, which `planNeeded` names |
| `NotFoundError` | No such player, match, tournament or pair |
| `ValidationError` | A parameter is missing, malformed or unknown; the message names it |
| `RateLimitError` | Too many calls this minute, and the retries ran out |
| `QuotaExceededError` | The day's or month's calls are spent |
| `ServerError` | Something went wrong on the API's side |
| `ConnectionError` | No answer came back |

```js
import { NotFoundError, UpgradeRequiredError } from 'tennisdatabaseapi';

try {
  await tennis.players.statistics('pl_f560sfd7');
} catch (e) {
  if (e instanceof NotFoundError) console.log('No such player');
  else if (e instanceof UpgradeRequiredError) console.log(e.message, e.planNeeded);
  else throw e;
}
```

The API's own list is on the [errors page](https://tennisdatabaseapi.com/documentation/errors).

## Limits and retries

- Over the minute's limit, the client waits as long as the API asks, then tries again.
- Server errors and lost connections are tried twice more, with a growing wait.
- A spent quota, a bad request or a missing plan is thrown at once.
- `tennis.lastRateLimit` holds the limits from the last answer, and `tennis.account.usage()` reads them in full without counting as a call.

The limits for each plan are on the [plans page](https://tennisdatabaseapi.com/pricing).

## Settings

```js
new TennisAPI('your key', {       // or TENNIS_API_KEY
  timeout: 30_000,               // milliseconds for one call
  maxRetries: 2,
  maxRetryDelay: 60_000,         // a longer wait is thrown instead
  fetch: myFetch,                // your own fetch, for a proxy
});
```

Any path can also be asked for directly: `tennis.get('/v1/players/{id}', { id: 'pl_f560sfd7' })`.

## Questions

**Is there a free tennis API?** Yes. A [free key](https://tennisdatabaseapi.com/documentation/quick-start) reads yesterday's results, the next two days' fixtures, the rankings, player profiles and champions, with no card.

**Does it have live tennis scores?** Yes, on the plans with live scores, through `tennis.matches.live()`. Each match says how many seconds old its score is.

**Does it cover the men's and the women's game?** Both, from Grand Slams to ITF events. Most calls take `tour: 'men'` or `tour: 'women'`.

**How far back do results go?** To the first Wimbledon in 1877. Matches with full statistics run mostly from 1991 for men and from 2017 for women.

**Is there a Python version?** Yes, the [Python client](https://github.com/TennisDatabaseAPI/python-sdk).

**Can I call it from a browser?** Call it from your server: a key in a web page can be copied by anyone who opens it.

**Can an AI assistant use it?** Yes. The API has its own [MCP server](https://tennisdatabaseapi.com/documentation/mcp) for Claude and other assistants.

**Something is wrong or missing.** For the data or your account, use the [support page](https://tennisdatabaseapi.com/support). For this client, open an [issue](https://github.com/TennisDatabaseAPI/javascript-sdk/issues).

## Licence

The code is MIT licensed, see [LICENSE](LICENSE). The data is under the [API's terms](https://tennisdatabaseapi.com/terms).
