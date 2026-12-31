/**
 * The official JavaScript client for the Tennis Database API: https://tennisdatabaseapi.com
 *
 * Runs on Node 18 or newer, Deno, Bun and Cloudflare Workers, with no dependencies.
 */
export { TennisAPI, BASE_URL } from './client.js';
export { Answer } from './answer.js';
export {
  TennisAPIError, ConnectionError, APIError, AuthenticationError, UpgradeRequiredError,
  NotFoundError, ValidationError, RateLimitError, QuotaExceededError, ServerError,
} from './errors.js';
export { VERSION } from './version.js';
