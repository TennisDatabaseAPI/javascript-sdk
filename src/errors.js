/** Every error this package throws extends TennisAPIError, so one `instanceof` covers them all. */
export class TennisAPIError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = new.target.name;
  }
}

/** No answer came back: a dropped connection or the timeout. Retried before it is thrown. */
export class ConnectionError extends TennisAPIError {}

/** The API answered with an error: a machine `code`, a `message` written for people, and a link to `docs`. */
export class APIError extends TennisAPIError {
  constructor(message, { status, code, error = {}, headers = null }) {
    super(message);
    this.status = status;
    this.code = code;
    this.error = error;
    this.docs = error.docs ?? null;
    Object.defineProperty(this, 'headers', { value: headers });
  }
}

/** 401: no key, or one the API does not recognise. Get a free key at https://tennisdatabaseapi.com/documentation/quick-start. */
export class AuthenticationError extends APIError {}

/** 403 `upgrade_required`: the endpoint, or the dates asked for, are on a bigger plan than the key's. */
export class UpgradeRequiredError extends APIError {
  /** The plan that opens it, or null. */
  get planNeeded() {
    return this.error.plan_needed ?? null;
  }
}

/** 404: no player, match, tournament or pair with that id, or no such endpoint. */
export class NotFoundError extends APIError {}

/** 400 or 422: a parameter is missing, malformed or not one the endpoint takes. The message names it. */
export class ValidationError extends APIError {}

/** 429 `rate_limited`: too many calls this minute. Retried after `Retry-After`, then thrown. */
export class RateLimitError extends APIError {
  /** Seconds until a call will be answered again, or null. */
  get retryAfter() {
    const v = this.headers?.get('retry-after');
    return v && Number.isFinite(Number(v)) ? Number(v) : null;
  }
}

/** 429 `quota_exceeded`: the day's calls (free key) or month's calls are spent. Never retried. */
export class QuotaExceededError extends RateLimitError {}

/** 5xx: something went wrong on the API's side. Retried before it is thrown. */
export class ServerError extends APIError {}

/** Turns an error answer into the most specific error. */
export function errorFrom(status, headers, body) {
  const error = body && typeof body.error === 'object' && body.error ? body.error : {};
  const code = String(error.code ?? `http_${status}`);
  const Kind = status === 401 ? AuthenticationError
    : status === 403 ? UpgradeRequiredError
      : status === 404 ? NotFoundError
        : status === 400 || status === 422 ? ValidationError
          : status === 429 ? (code === 'quota_exceeded' ? QuotaExceededError : RateLimitError)
            : status >= 500 ? ServerError : APIError;
  return new Kind(String(error.message ?? `The API answered HTTP ${status}.`), { status, code, error, headers });
}
