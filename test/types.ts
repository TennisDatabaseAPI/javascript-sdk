// Read by tsc, never run: the types agree with how the client is used.
import { TennisAPI, UpgradeRequiredError, type Answer, type RateLimit } from 'tennisdatabaseapi';

const tennis = new TennisAPI('...', { timeout: 5000 });
const answer: Answer = await tennis.matches.onDay({ from: new Date(), to: '2026-01-31', limit: 5 });
for await (const x of answer.items({ max: 3 })) console.log(x.id);
for await (const page of answer.pages()) console.log(page.rows.length, page.nextCursor);
const limits: RateLimit | null = tennis.lastRateLimit;
await tennis.matches.liveMatch('a');
// @ts-expect-error an id is required
await tennis.matches.liveMatch();
// @ts-expect-error not a parameter this endpoint takes
await tennis.matches.onDay({ nonsense: 3 });
try {
  await tennis.get('/v1/players/{id}', { id: 'pl_f560sfd7' });
} catch (e) {
  if (e instanceof UpgradeRequiredError) console.log(e.planNeeded, limits?.remaining);
}
