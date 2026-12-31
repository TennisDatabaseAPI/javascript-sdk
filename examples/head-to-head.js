// Two players' record against each other. Needs a paid plan.
//
// Run: TENNIS_API_KEY=... node examples/head-to-head.js zverev shelton
import { TennisAPI, UpgradeRequiredError } from '../src/index.js';

const tennis = new TennisAPI();
const [first = 'zverev', second = 'shelton'] = process.argv.slice(2);

// Several players share a surname: take the one ranked highest now.
const place = p => p.ranking?.current ?? 99_999;
const find = async name => {
  const found = (await tennis.players.search(name)).data;
  if (!found.length) throw new Error(`No player found for ${name}`);
  return found.reduce((best, p) => (place(p) < place(best) ? p : best));
};

try {
  const a = await find(first);
  const b = await find(second);
  const meetings = await tennis.players.headToHead(a.id, b.id);
  const { wins } = meetings.meta;
  console.log(`${a.name} ${wins[a.id] ?? 0} - ${wins[b.id] ?? 0} ${b.name}\n`);
  for await (const m of meetings) console.log(`${m.date}  ${m.tournament.name.padEnd(24)} ${m.winner.name} ${m.score ?? ''}`);
} catch (e) {
  console.error(e instanceof UpgradeRequiredError ? e.message : String(e));
  process.exitCode = 1;
}
