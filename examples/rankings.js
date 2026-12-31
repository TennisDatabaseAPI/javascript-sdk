// The top of the singles rankings, with Elo beside it. Works on the free key.
//
// Run: TENNIS_API_KEY=... node examples/rankings.js women
import { TennisAPI } from '../src/index.js';

const tennis = new TennisAPI();
const tour = process.argv[2] ?? 'men';
const table = await tennis.rankings.current({ tour, limit: 20 });
console.log(`${tour}, ${table.meta.as_of}\n`);
for (const { rank, player, highest, elo } of table.data) {
  console.log(`${String(rank).padStart(3)}  ${player.name.padEnd(24)} ${(player.country ?? '').padEnd(16)} highest ${highest ?? '-'}, Elo ${elo ?? '-'}`);
}
