// One season of a tournament, round by round. Needs a paid plan.
//
// Run: TENNIS_API_KEY=... node examples/tournament-draw.js tn_1d50xrzv 2026
import { TennisAPI, UpgradeRequiredError } from '../src/index.js';

const tennis = new TennisAPI();
const [id = 'tn_1d50xrzv', season = '2026'] = process.argv.slice(2);

try {
  const { data: draw } = await tennis.tournaments.draw(id, Number(season));
  console.log(`${draw.tournament.name} ${draw.season}`);
  if (draw.champion) console.log(`Won by ${draw.champion.name}`);
  for (const r of draw.rounds) {
    console.log(`\n${(r.round ?? 'round not known').replaceAll('_', ' ')}: ${r.matches.length} matches`);
    for (const m of r.matches.slice(0, 4)) console.log(`  ${m.winner.name} beat ${m.loser.name}  ${m.score ?? ''}`);
  }
} catch (e) {
  if (!(e instanceof UpgradeRequiredError)) throw e;
  console.error(e.message);
  process.exitCode = 1;
}
