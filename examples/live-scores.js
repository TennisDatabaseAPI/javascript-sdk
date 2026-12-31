// Live tennis scores, printed as they change. Needs a plan with live scores.
//
// Run: TENNIS_API_KEY=... node examples/live-scores.js
import { setTimeout as wait } from 'node:timers/promises';
import { TennisAPI } from '../src/index.js';

const tennis = new TennisAPI();
const seen = new Map();

for (;;) {
  for await (const m of await tennis.matches.live()) {
    if (seen.get(m.id) !== m.score) console.log(m.tournament.name, m.player_1, m.player_2, m.score);
    seen.set(m.id, m.score);
  }
  await wait(15_000); // the scores are read every 15 seconds
}
