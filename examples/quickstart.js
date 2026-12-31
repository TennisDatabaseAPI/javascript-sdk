// Yesterday's tennis results, tournament by tournament. Works on the free key.
//
// Run: TENNIS_API_KEY=... node examples/quickstart.js
import { TennisAPI } from '../src/index.js';

const tennis = new TennisAPI();
const byTournament = new Map();
for await (const m of await tennis.matches.yesterday()) {
  const { name } = m.tournament;
  if (!byTournament.has(name)) byTournament.set(name, []);
  byTournament.get(name).push(m);
}
for (const [name, matches] of byTournament) {
  console.log(name);
  for (const m of matches) console.log(`  ${m.winner.name.padStart(24)}  beat  ${m.loser.name.padEnd(24)} ${m.score ?? ''}`);
}
