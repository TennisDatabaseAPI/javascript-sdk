import { Resource } from './resource.js';

/** Results, fixtures, live scores and everything held about one match. */
export class Matches extends Resource {
  /**
   * `GET /v1/matches`: every singles match of a day, with scores and closing prices. `date` can also be `today` or `yesterday`, and is today when left out. `from` and `to` read a range instead, up to 366 days. Free key.
   * @param {string | Date} [options.date]
   * @param {string} [options.tour]
   * @param {string} [options.tier]
   * @param {string} [options.tournament]
   * @param {string | Date} [options.from]
   * @param {string | Date} [options.to]
   * @param {boolean} [options.has_points]
   * @param {boolean} [options.has_statistics]
   * @param {number} [options.limit]
   * @param {number} [options.page]
   * @param {string} [options.cursor]
   */
  onDay(options = {}) {
    return this._get('/v1/matches', options);
  }

  /**
   * `GET /v1/results/yesterday`: yesterday's results. Free key.
   * @param {string} [options.tour]
   * @param {string} [options.tier]
   * @param {number} [options.limit]
   * @param {number} [options.page]
   * @param {string} [options.cursor]
   */
  yesterday(options = {}) {
    return this._get('/v1/results/yesterday', options);
  }

  /**
   * `GET /v1/fixtures`: matches under way and up to two days ahead, with start time, rankings and Elo. `include` is `bookmakers`, `markets` or both with a comma between. Free key.
   * @param {string} [options.tour]
   * @param {string} [options.tier]
   * @param {string} [options.tournament]
   * @param {string} [options.player]
   * @param {string} [options.include]
   * @param {number} [options.limit]
   * @param {number} [options.page]
   * @param {string} [options.cursor]
   */
  fixtures(options = {}) {
    return this._get('/v1/fixtures', options);
  }

  /**
   * `GET /v1/live`: singles matches in play, read every 15 seconds, and those just finished. `status` is `live` or `finished`.
   * @param {string} [options.tour]
   * @param {string} [options.tier]
   * @param {string} [options.tournament]
   * @param {string} [options.status]
   * @param {string} [options.player]
   * @param {string} [options.match_id]
   * @param {number} [options.limit]
   * @param {number} [options.page]
   * @param {string} [options.cursor]
   */
  live(options = {}) {
    return this._get('/v1/live', options);
  }

  /**
   * `GET /v1/live/{id}`: one match in play, point by point. `live_id` is the `lv_` id from `live()`.
   */
  liveMatch(liveId) {
    return this._get('/v1/live/{id}', { id: liveId });
  }

  /**
   * `GET /v1/live/{id}/statistics`: running serve and return figures of a match in play. `period` is `match`, `set_1` to `set_5` or `current_set`.
   * @param {string} [options.period]
   */
  liveStatistics(liveId, options = {}) {
    return this._get('/v1/live/{id}/statistics', { id: liveId, ...options });
  }

  /**
   * `GET /v1/live/changes`: only what is new in live matches: each point, game and set. Pass the last answer's `meta["next_cursor"]` as `since` to get what came after it.
   * @param {string} [options.since]
   * @param {string} [options.match]
   * @param {string} [options.player]
   * @param {string} [options.tour]
   * @param {string} [options.tier]
   * @param {number} [options.per_page]
   */
  liveChanges(options = {}) {
    return this._get('/v1/live/changes', options);
  }

  /**
   * `GET /v1/matches/{id}`: one match in full, with statistics, prices, court, weather and every point. Free key.
   */
  get(matchId) {
    return this._get('/v1/matches/{id}', { id: matchId });
  }

  /**
   * `GET /v1/matches/{id}/statistics`: serve and return figures for the match and each set. Free key.
   */
  statistics(matchId) {
    return this._get('/v1/matches/{id}/statistics', { id: matchId });
  }

  /**
   * `GET /v1/matches/{id}/points`: every game and point, with who served and who broke. Free key.
   */
  points(matchId) {
    return this._get('/v1/matches/{id}/points', { id: matchId });
  }

  /**
   * `GET /v1/matches/{id}/odds`: closing and opening prices, and the games, sets and score markets. Free key.
   */
  prices(matchId) {
    return this._get('/v1/matches/{id}/odds', { id: matchId });
  }

  /**
   * `GET /v1/matches/{id}/moves`: each change of the match price before the start, timed. Free key.
   */
  priceMoves(matchId) {
    return this._get('/v1/matches/{id}/moves', { id: matchId });
  }
}

/** Players: search, profiles, results, statistics, titles, rankings and head to head. */
export class Players extends Resource {
  /**
   * `GET /v1/players`: find players by at least 3 letters of a name. Free key.
   * @param {string} [options.tour]
   * @param {number} [options.limit]
   * @param {number} [options.page]
   * @param {string} [options.cursor]
   */
  search(search, options = {}) {
    return this._get('/v1/players', { search, ...options });
  }

  /**
   * `GET /v1/players/{id}`: a player's profile, with wins and losses by surface. Free key.
   */
  get(playerId) {
    return this._get('/v1/players/{id}', { id: playerId });
  }

  /**
   * `GET /v1/players/{id}/matches`: a player's matches, newest first. `result` is `won` or `lost`, and `opponent_rank_max: 10` keeps to opponents ranked in the top ten that day.
   * @param {number} [options.season]
   * @param {string | Date} [options.from]
   * @param {string | Date} [options.to]
   * @param {string} [options.surface]
   * @param {string} [options.tier]
   * @param {string} [options.round]
   * @param {string} [options.opponent]
   * @param {number} [options.opponent_rank_max]
   * @param {string} [options.result]
   * @param {string} [options.status]
   * @param {boolean} [options.has_points]
   * @param {boolean} [options.has_statistics]
   * @param {number} [options.limit]
   * @param {number} [options.page]
   * @param {string} [options.cursor]
   */
  matches(playerId, options = {}) {
    return this._get('/v1/players/{id}/matches', { id: playerId, ...options });
  }

  /**
   * `GET /v1/players/{id}/seasons`: won and lost by season, and by surface within each. Free key.
   */
  seasons(playerId) {
    return this._get('/v1/players/{id}/seasons', { id: playerId });
  }

  /**
   * `GET /v1/players/{id}/statistics`: serve and return figures over many matches, beside those of the opponents. `surface` is `hard`, `clay`, `grass` or `carpet`. `last_n` keeps to the latest matches, and `before_match` to those completed before one started.
   * @param {number} [options.season]
   * @param {string} [options.surface]
   * @param {string | Date} [options.from]
   * @param {string | Date} [options.to]
   * @param {string} [options.tier]
   * @param {string} [options.round]
   * @param {string} [options.opponent]
   * @param {number} [options.opponent_rank_max]
   * @param {string} [options.result]
   * @param {string} [options.status]
   * @param {string} [options.before_match]
   * @param {number} [options.last_n]
   */
  statistics(playerId, options = {}) {
    return this._get('/v1/players/{id}/statistics', { id: playerId, ...options });
  }

  /**
   * `GET /v1/players/{id}/statistics/seasons`: serve and return figures season by season, beside those of the opponents.
   * @param {number} [options.from_season]
   * @param {number} [options.to_season]
   * @param {string} [options.surface]
   */
  seasonStatistics(playerId, options = {}) {
    return this._get('/v1/players/{id}/statistics/seasons', { id: playerId, ...options });
  }

  /**
   * `GET /v1/players/{id}/titles`: every final won and lost, by level. Free key.
   * @param {string} [options.tier]
   */
  titles(playerId, options = {}) {
    return this._get('/v1/players/{id}/titles', { id: playerId, ...options });
  }

  /**
   * `GET /v1/players/{id}/rankings`: ranking and points week by week, newest first. `items()` walks the weeks.
   * @param {string | Date} [options.from]
   * @param {string | Date} [options.to]
   * @param {number} [options.limit]
   * @param {number} [options.page]
   * @param {string} [options.cursor]
   */
  rankings(playerId, options = {}) {
    return this._get('/v1/players/{id}/rankings', { id: playerId, ...options });
  }

  /**
   * `GET /v1/players/{id}/elo`: the Elo rating now, and before every match. `items()` walks the matches.
   * @param {number} [options.limit]
   * @param {number} [options.page]
   * @param {string} [options.cursor]
   */
  elo(playerId, options = {}) {
    return this._get('/v1/players/{id}/elo', { id: playerId, ...options });
  }

  /**
   * `GET /v1/h2h/{a}/{b}`: every meeting of two players. `meta["wins"]` has the count for each.
   * @param {number} [options.limit]
   * @param {number} [options.page]
   * @param {string} [options.cursor]
   */
  headToHead(playerId, opponentId, options = {}) {
    return this._get('/v1/h2h/{a}/{b}', { a: playerId, b: opponentId, ...options });
  }

  /**
   * `GET /v1/h2h/{a}/{b}/statistics`: two players' serve and return figures added up over their matches against each other.
   * @param {string} [options.surface]
   * @param {number} [options.season]
   * @param {string} [options.tier]
   */
  headToHeadStatistics(playerId, opponentId, options = {}) {
    return this._get('/v1/h2h/{a}/{b}/statistics', { a: playerId, b: opponentId, ...options });
  }
}

/** The ranking lists, now and on any date, and Elo. */
export class Rankings extends Resource {
  /**
   * `GET /v1/rankings`: the singles rankings now, with each player's highest ranking and Elo. Free key.
   * @param {string} [options.tour]
   * @param {number} [options.limit]
   * @param {number} [options.page]
   * @param {string} [options.cursor]
   */
  current(options = {}) {
    return this._get('/v1/rankings', options);
  }

  /**
   * `GET /v1/rankings/{date}`: the list of the week of a date, men from 1973 and women from 2003. `list` is `singles` or, for women, `doubles`.
   * @param {string} [options.tour]
   * @param {string} [options.list]
   * @param {number} [options.limit]
   * @param {number} [options.page]
   * @param {string} [options.cursor]
   */
  onDate(date, options = {}) {
    return this._get('/v1/rankings/{date}', { date, ...options });
  }

  /**
   * `GET /v1/elo`: the players Elo rates highest, overall or on one surface. `surface` is `all`, `hard`, `clay` or `grass`. Free key.
   * @param {string} [options.tour]
   * @param {string} [options.surface]
   * @param {number} [options.limit]
   * @param {number} [options.page]
   * @param {string} [options.cursor]
   */
  elo(options = {}) {
    return this._get('/v1/elo', options);
  }
}

/** Tournaments, their seasons, draws and champions, and the week's calendar. */
export class Tournaments extends Resource {
  /**
   * `GET /v1/tournaments`: tournaments by name, tour or tier. Free key.
   * @param {string} [options.search]
   * @param {string} [options.tour]
   * @param {string} [options.tier]
   * @param {number} [options.limit]
   * @param {number} [options.page]
   * @param {string} [options.cursor]
   */
  search(options = {}) {
    return this._get('/v1/tournaments', options);
  }

  /**
   * `GET /v1/tournaments/{id}`: a tournament and every season held. Free key.
   */
  get(tournamentId) {
    return this._get('/v1/tournaments/{id}', { id: tournamentId });
  }

  /**
   * `GET /v1/tournaments/{id}/champions`: the final of every season, and who has won it most. Free key.
   */
  champions(tournamentId) {
    return this._get('/v1/tournaments/{id}/champions', { id: tournamentId });
  }

  /**
   * `GET /v1/tournaments/{id}/{season}`: every match of one season.
   * @param {boolean} [options.has_points]
   * @param {boolean} [options.has_statistics]
   * @param {number} [options.limit]
   * @param {number} [options.page]
   * @param {string} [options.cursor]
   */
  season(tournamentId, season, options = {}) {
    return this._get('/v1/tournaments/{id}/{season}', { id: tournamentId, season, ...options });
  }

  /**
   * `GET /v1/tournaments/{id}/{season}/draw`: one season round by round, with seeds and entry.
   */
  draw(tournamentId, season) {
    return this._get('/v1/tournaments/{id}/{season}/draw', { id: tournamentId, season });
  }

  /**
   * `GET /v1/calendar`: the events played in the week of a date, this week when left out. `season`, or `from` and `to`, read further. Free key.
   * @param {string | Date} [options.date]
   * @param {string} [options.tour]
   * @param {string} [options.tier]
   * @param {number} [options.season]
   * @param {string | Date} [options.from]
   * @param {string | Date} [options.to]
   * @param {string} [options.surface]
   * @param {number} [options.limit]
   * @param {number} [options.page]
   * @param {string} [options.cursor]
   */
  calendar(options = {}) {
    return this._get('/v1/calendar', options);
  }
}

/** Doubles matches and pairs. */
export class Doubles extends Resource {
  /**
   * `GET /v1/doubles`: every doubles match of a day, yesterday when left out, with both pairs and the score.
   * @param {string | Date} [options.date]
   * @param {string} [options.tour]
   * @param {string} [options.tier]
   * @param {number} [options.limit]
   * @param {number} [options.page]
   * @param {string} [options.cursor]
   */
  onDay(options = {}) {
    return this._get('/v1/doubles', options);
  }

  /**
   * `GET /v1/doubles/matches/{id}/statistics`: each pair's serve and return figures, where the match has them.
   */
  statistics(matchId) {
    return this._get('/v1/doubles/matches/{id}/statistics', { id: matchId });
  }

  /**
   * `GET /v1/doubles/matches/{id}/points`: every game and point, where the match has them.
   */
  points(matchId) {
    return this._get('/v1/doubles/matches/{id}/points', { id: matchId });
  }

  /**
   * `GET /v1/doubles/pairs/{id}`: a pair's record together. `items()` walks their matches, newest first.
   * @param {number} [options.limit]
   * @param {number} [options.page]
   * @param {string} [options.cursor]
   */
  pair(pairId, options = {}) {
    return this._get('/v1/doubles/pairs/{id}', { id: pairId, ...options });
  }
}

/** What closing prices have said about results, counted over the whole archive. */
export class Markets extends Resource {
  /**
   * `GET /v1/markets/accuracy`: how often the closing favourite won, by price, level, surface and season. Free key.
   */
  accuracy() {
    return this._get('/v1/markets/accuracy');
  }

  /**
   * `GET /v1/markets/upsets`: the biggest upsets at Grand Slam and tour level, by closing price. Free key.
   */
  upsets() {
    return this._get('/v1/markets/upsets');
  }

  /**
   * `GET /v1/markets/margins`: each bookmaker's average margin since the start of last year.
   */
  margins() {
    return this._get('/v1/markets/margins');
  }
}

/** Who has won most. */
export class Records extends Resource {
  /**
   * `GET /v1/records`: the most matches won and the most titles, all time. Free key.
   * @param {string} [options.tour]
   */
  allTime(options = {}) {
    return this._get('/v1/records', options);
  }

  /**
   * `GET /v1/records/{season}`: the most matches won and the most titles in one season. Free key.
   * @param {string} [options.tour]
   */
  season(season, options = {}) {
    return this._get('/v1/records/{season}', { season, ...options });
  }
}

/** What is held, how current it is, and one search over it all. */
export class Database extends Resource {
  /**
   * `GET /v1/search`: players and tournaments together, by at least 2 letters of a name. Free key.
   */
  search(q) {
    return this._get('/v1/search', { q });
  }

  /**
   * `GET /v1/meta/coverage`: what is held, season by season. Free key.
   * @param {number} [options.season]
   * @param {string} [options.tour]
   * @param {string} [options.tier]
   */
  coverage(options = {}) {
    return this._get('/v1/meta/coverage', options);
  }

  /**
   * `GET /v1/freshness`: the newest day held of each kind of data. Not counted as a call. Free key.
   */
  freshness() {
    return this._get('/v1/freshness');
  }

  /**
   * `GET /v1/changes`: which matches were added, corrected or removed since a time in UTC, the last 24 hours when left out. `dataset` is `matches`, `points`, `statistics` or `odds`.
   * @param {string | Date} [options.since]
   * @param {string} [options.dataset]
   * @param {string} [options.tour]
   * @param {number} [options.per_page]
   * @param {string} [options.cursor]
   */
  changes(options = {}) {
    return this._get('/v1/changes', options);
  }
}

/** Your key. */
export class Account extends Resource {
  /**
   * `GET /v1/usage`: your plan, calls used, limits and the dates it reads. Not counted as a call. Free key.
   */
  usage() {
    return this._get('/v1/usage');
  }
}
