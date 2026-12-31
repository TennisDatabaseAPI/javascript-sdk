export declare const VERSION: string;
export declare const BASE_URL: string;

/** The key's limits as an answer reported them. Null where the answer did not say. */
export interface RateLimit {
  /** Calls a minute on this plan. */
  limit: number | null;
  /** Calls left this minute. */
  remaining: number | null;
  /** `X-RateLimit-Reset`, as the API sent it. */
  reset: number | null;
  /** Calls left today on the free key, or this month on a paid plan. */
  quotaRemaining: number | null;
}

/** One answer: `data`, `meta`, and for lists every page after it. The documentation shows the fields of each one. */
export declare class Answer<T = any> implements AsyncIterable<any> {
  data: T;
  meta: Record<string, any>;
  readonly headers: Headers;
  readonly rateLimit: RateLimit;
  /** The rows of this page. */
  readonly rows: any[];
  /** Where the next page starts, or null on the last one. */
  readonly nextCursor: string | null;
  readonly hasMore: boolean;
  /** The next page, or null on the last one. */
  nextPage(): Promise<Answer<T> | null>;
  /** Every page, this one first. */
  pages(): AsyncGenerator<Answer<T>, void, undefined>;
  /** Every row of every page, fetched as you go. */
  items(options?: { max?: number }): AsyncGenerator<any, void, undefined>;
  [Symbol.asyncIterator](): AsyncGenerator<any, void, undefined>;
  toJSON(): { data: T; meta: Record<string, any> };
}

export interface Options {
  baseUrl?: string;
  /** Milliseconds for one call. 30000 when left out. */
  timeout?: number;
  /** 2 when left out. */
  maxRetries?: number;
  /** Milliseconds. A longer wait is thrown instead. 60000 when left out. */
  maxRetryDelay?: number;
  /** Your own fetch, for a proxy or a test. */
  fetch?: typeof fetch;
}

export type Params = Record<string, string | number | boolean | Date | string[] | Record<string, any> | null | undefined>;

export declare class TennisAPI {
  /** Your key, or TENNIS_API_KEY from the environment. Get one at https://tennisdatabaseapi.com/documentation/quick-start */
  constructor(apiKey?: string, options?: Options);
  readonly baseUrl: string;
  /** The limits the last answer reported, or null before the first call. */
  lastRateLimit: RateLimit | null;
  readonly matches: Matches;
  readonly players: Players;
  readonly rankings: Rankings;
  readonly tournaments: Tournaments;
  readonly doubles: Doubles;
  readonly markets: Markets;
  readonly records: Records;
  readonly database: Database;
  readonly account: Account;
  /** Any GET path: `tennis.get('/v1/players/{id}', { id: 'pl_f560sfd7' })`. */
  get(path: string, params?: Params): Promise<Answer>;
  buildUrl(path: string, params?: Params): string;
}

/** Results, fixtures, live scores and everything held about one match. */
export interface Matches {
  /** `GET /v1/matches`: every singles match of a day, with scores and closing prices. `date` can also be `today` or `yesterday`, and is today when left out. `from` and `to` read a range instead, up to 366 days. Free key. */
  onDay(options?: { date?: string | Date; tour?: string; tier?: string; tournament?: string; from?: string | Date; to?: string | Date; has_points?: boolean; has_statistics?: boolean; limit?: number; page?: number; cursor?: string }): Promise<Answer>;
  /** `GET /v1/results/yesterday`: yesterday's results. Free key. */
  yesterday(options?: { tour?: string; tier?: string; limit?: number; page?: number; cursor?: string }): Promise<Answer>;
  /** `GET /v1/fixtures`: matches under way and up to two days ahead, with start time, rankings and Elo. `include` is `bookmakers`, `markets` or both with a comma between. Free key. */
  fixtures(options?: { tour?: string; tier?: string; tournament?: string; player?: string; include?: string; limit?: number; page?: number; cursor?: string }): Promise<Answer>;
  /** `GET /v1/live`: singles matches in play, read every 15 seconds, and those just finished. `status` is `live` or `finished`. */
  live(options?: { tour?: string; tier?: string; tournament?: string; status?: string; player?: string; match_id?: string; limit?: number; page?: number; cursor?: string }): Promise<Answer>;
  /** `GET /v1/live/{id}`: one match in play, point by point. `live_id` is the `lv_` id from `live()`. */
  liveMatch(liveId: string): Promise<Answer>;
  /** `GET /v1/live/{id}/statistics`: running serve and return figures of a match in play. `period` is `match`, `set_1` to `set_5` or `current_set`. */
  liveStatistics(liveId: string, options?: { period?: string }): Promise<Answer>;
  /** `GET /v1/live/changes`: only what is new in live matches: each point, game and set. Pass the last answer's `meta["next_cursor"]` as `since` to get what came after it. */
  liveChanges(options?: { since?: string; match?: string; player?: string; tour?: string; tier?: string; per_page?: number }): Promise<Answer>;
  /** `GET /v1/matches/{id}`: one match in full, with statistics, prices, court, weather and every point. Free key. */
  get(matchId: string): Promise<Answer>;
  /** `GET /v1/matches/{id}/statistics`: serve and return figures for the match and each set. Free key. */
  statistics(matchId: string): Promise<Answer>;
  /** `GET /v1/matches/{id}/points`: every game and point, with who served and who broke. Free key. */
  points(matchId: string): Promise<Answer>;
  /** `GET /v1/matches/{id}/odds`: closing and opening prices, and the games, sets and score markets. Free key. */
  prices(matchId: string): Promise<Answer>;
  /** `GET /v1/matches/{id}/moves`: each change of the match price before the start, timed. Free key. */
  priceMoves(matchId: string): Promise<Answer>;
}

/** Players: search, profiles, results, statistics, titles, rankings and head to head. */
export interface Players {
  /** `GET /v1/players`: find players by at least 3 letters of a name. Free key. */
  search(search: string, options?: { tour?: string; limit?: number; page?: number; cursor?: string }): Promise<Answer>;
  /** `GET /v1/players/{id}`: a player's profile, with wins and losses by surface. Free key. */
  get(playerId: string): Promise<Answer>;
  /** `GET /v1/players/{id}/matches`: a player's matches, newest first. `result` is `won` or `lost`, and `opponent_rank_max: 10` keeps to opponents ranked in the top ten that day. */
  matches(playerId: string, options?: { season?: number; from?: string | Date; to?: string | Date; surface?: string; tier?: string; round?: string; opponent?: string; opponent_rank_max?: number; result?: string; status?: string; has_points?: boolean; has_statistics?: boolean; limit?: number; page?: number; cursor?: string }): Promise<Answer>;
  /** `GET /v1/players/{id}/seasons`: won and lost by season, and by surface within each. Free key. */
  seasons(playerId: string): Promise<Answer>;
  /** `GET /v1/players/{id}/statistics`: serve and return figures over many matches, beside those of the opponents. `surface` is `hard`, `clay`, `grass` or `carpet`. `last_n` keeps to the latest matches, and `before_match` to those completed before one started. */
  statistics(playerId: string, options?: { season?: number; surface?: string; from?: string | Date; to?: string | Date; tier?: string; round?: string; opponent?: string; opponent_rank_max?: number; result?: string; status?: string; before_match?: string; last_n?: number }): Promise<Answer>;
  /** `GET /v1/players/{id}/statistics/seasons`: serve and return figures season by season, beside those of the opponents. */
  seasonStatistics(playerId: string, options?: { from_season?: number; to_season?: number; surface?: string }): Promise<Answer>;
  /** `GET /v1/players/{id}/titles`: every final won and lost, by level. Free key. */
  titles(playerId: string, options?: { tier?: string }): Promise<Answer>;
  /** `GET /v1/players/{id}/rankings`: ranking and points week by week, newest first. `items()` walks the weeks. */
  rankings(playerId: string, options?: { from?: string | Date; to?: string | Date; limit?: number; page?: number; cursor?: string }): Promise<Answer>;
  /** `GET /v1/players/{id}/elo`: the Elo rating now, and before every match. `items()` walks the matches. */
  elo(playerId: string, options?: { limit?: number; page?: number; cursor?: string }): Promise<Answer>;
  /** `GET /v1/h2h/{a}/{b}`: every meeting of two players. `meta["wins"]` has the count for each. */
  headToHead(playerId: string, opponentId: string, options?: { limit?: number; page?: number; cursor?: string }): Promise<Answer>;
  /** `GET /v1/h2h/{a}/{b}/statistics`: two players' serve and return figures added up over their matches against each other. */
  headToHeadStatistics(playerId: string, opponentId: string, options?: { surface?: string; season?: number; tier?: string }): Promise<Answer>;
}

/** The ranking lists, now and on any date, and Elo. */
export interface Rankings {
  /** `GET /v1/rankings`: the singles rankings now, with each player's highest ranking and Elo. Free key. */
  current(options?: { tour?: string; limit?: number; page?: number; cursor?: string }): Promise<Answer>;
  /** `GET /v1/rankings/{date}`: the list of the week of a date, men from 1973 and women from 2003. `list` is `singles` or, for women, `doubles`. */
  onDate(date: string | Date, options?: { tour?: string; list?: string; limit?: number; page?: number; cursor?: string }): Promise<Answer>;
  /** `GET /v1/elo`: the players Elo rates highest, overall or on one surface. `surface` is `all`, `hard`, `clay` or `grass`. Free key. */
  elo(options?: { tour?: string; surface?: string; limit?: number; page?: number; cursor?: string }): Promise<Answer>;
}

/** Tournaments, their seasons, draws and champions, and the week's calendar. */
export interface Tournaments {
  /** `GET /v1/tournaments`: tournaments by name, tour or tier. Free key. */
  search(options?: { search?: string; tour?: string; tier?: string; limit?: number; page?: number; cursor?: string }): Promise<Answer>;
  /** `GET /v1/tournaments/{id}`: a tournament and every season held. Free key. */
  get(tournamentId: string): Promise<Answer>;
  /** `GET /v1/tournaments/{id}/champions`: the final of every season, and who has won it most. Free key. */
  champions(tournamentId: string): Promise<Answer>;
  /** `GET /v1/tournaments/{id}/{season}`: every match of one season. */
  season(tournamentId: string, season: number, options?: { has_points?: boolean; has_statistics?: boolean; limit?: number; page?: number; cursor?: string }): Promise<Answer>;
  /** `GET /v1/tournaments/{id}/{season}/draw`: one season round by round, with seeds and entry. */
  draw(tournamentId: string, season: number): Promise<Answer>;
  /** `GET /v1/calendar`: the events played in the week of a date, this week when left out. `season`, or `from` and `to`, read further. Free key. */
  calendar(options?: { date?: string | Date; tour?: string; tier?: string; season?: number; from?: string | Date; to?: string | Date; surface?: string; limit?: number; page?: number; cursor?: string }): Promise<Answer>;
}

/** Doubles matches and pairs. */
export interface Doubles {
  /** `GET /v1/doubles`: every doubles match of a day, yesterday when left out, with both pairs and the score. */
  onDay(options?: { date?: string | Date; tour?: string; tier?: string; limit?: number; page?: number; cursor?: string }): Promise<Answer>;
  /** `GET /v1/doubles/matches/{id}/statistics`: each pair's serve and return figures, where the match has them. */
  statistics(matchId: string): Promise<Answer>;
  /** `GET /v1/doubles/matches/{id}/points`: every game and point, where the match has them. */
  points(matchId: string): Promise<Answer>;
  /** `GET /v1/doubles/pairs/{id}`: a pair's record together. `items()` walks their matches, newest first. */
  pair(pairId: string, options?: { limit?: number; page?: number; cursor?: string }): Promise<Answer>;
}

/** What closing prices have said about results, counted over the whole archive. */
export interface Markets {
  /** `GET /v1/markets/accuracy`: how often the closing favourite won, by price, level, surface and season. Free key. */
  accuracy(): Promise<Answer>;
  /** `GET /v1/markets/upsets`: the biggest upsets at Grand Slam and tour level, by closing price. Free key. */
  upsets(): Promise<Answer>;
  /** `GET /v1/markets/margins`: each bookmaker's average margin since the start of last year. */
  margins(): Promise<Answer>;
}

/** Who has won most. */
export interface Records {
  /** `GET /v1/records`: the most matches won and the most titles, all time. Free key. */
  allTime(options?: { tour?: string }): Promise<Answer>;
  /** `GET /v1/records/{season}`: the most matches won and the most titles in one season. Free key. */
  season(season: number, options?: { tour?: string }): Promise<Answer>;
}

/** What is held, how current it is, and one search over it all. */
export interface Database {
  /** `GET /v1/search`: players and tournaments together, by at least 2 letters of a name. Free key. */
  search(q: string): Promise<Answer>;
  /** `GET /v1/meta/coverage`: what is held, season by season. Free key. */
  coverage(options?: { season?: number; tour?: string; tier?: string }): Promise<Answer>;
  /** `GET /v1/freshness`: the newest day held of each kind of data. Not counted as a call. Free key. */
  freshness(): Promise<Answer>;
  /** `GET /v1/changes`: which matches were added, corrected or removed since a time in UTC, the last 24 hours when left out. `dataset` is `matches`, `points`, `statistics` or `odds`. */
  changes(options?: { since?: string | Date; dataset?: string; tour?: string; per_page?: number; cursor?: string }): Promise<Answer>;
}

/** Your key. */
export interface Account {
  /** `GET /v1/usage`: your plan, calls used, limits and the dates it reads. Not counted as a call. Free key. */
  usage(): Promise<Answer>;
}

/** Every error this package throws extends this one. */
export declare class TennisAPIError extends Error {}
/** No answer came back. */
export declare class ConnectionError extends TennisAPIError {}
export declare class APIError extends TennisAPIError {
  readonly status: number;
  readonly code: string;
  readonly error: Record<string, any>;
  /** A link that explains the error. */
  readonly docs: string | null;
}
export declare class AuthenticationError extends APIError {}
export declare class UpgradeRequiredError extends APIError {
  /** The plan that opens it. */
  readonly planNeeded: any;
}
export declare class NotFoundError extends APIError {}
export declare class ValidationError extends APIError {}
export declare class RateLimitError extends APIError {
  readonly retryAfter: number | null;
}
export declare class QuotaExceededError extends RateLimitError {}
export declare class ServerError extends APIError {}
