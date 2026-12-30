// Puts a file saved in the app (Settings → Save to a file) into data.js, so everyone who opens the site gets those games.
// Run: node update-data.js <saved file> [--force]
const fs = require('node:fs'), path = require('node:path');
const HEAD = '// Club data for a copy opened from this folder: index.html loads it by itself.\nwindow.CLUB_DATA = ';
const size = o => Object.keys(o || {}).length;

function readData(js) { const m = /window\.CLUB_DATA = (\{.*\});\s*$/s.exec(js); if (!m) throw Error('data.js is damaged: no club data found in it.'); return JSON.parse(m[1]); }

// Checks the saved file against what is published now. "problems" are reasons to stop: most likely the wrong file was picked.
function update(old, text) {
  let x; try { x = JSON.parse(text); } catch {}
  if (x?.app !== 'coldborn-mafia' || !x.savedAt || [x.players, x.games].some(o => !o || typeof o !== 'object')) throw Error('This isn’t a file saved from the app.');
  const problems = [], names = new Set(Object.values(x.players).map(p => p.name.toLowerCase()));
  const games = Object.entries(old?.games || {}).filter(([id]) => !x.games[id]), players = Object.entries(old?.players || {}).filter(([id, p]) => !x.players[id] && !names.has(p.name.toLowerCase()));
  if (old && x.savedAt < old.savedAt) problems.push(`It is older than data.js: ${x.savedAt}, and data.js is from ${old.savedAt}.`);
  if (games.length) problems.push(`It lacks ${games.length} published game(s), played on ${[...new Set(games.map(([, g]) => g.date))].sort().join(', ')}.`);
  if (players.length) problems.push(`It lacks ${players.length} published player(s): ${players.map(([, p]) => p.name).join(', ')}.`);
  return { data: { ...x, live: null }, problems, unfinished: !!x.live }; // a game in progress would open at every new visitor's table
}
const write = data => `${HEAD}${JSON.stringify(data)};\n`;
module.exports = { readData, update, write };

if (require.main === module) {
  const args = process.argv.slice(2), force = args.includes('--force'), file = args.find(a => a !== '--force'), out = path.join(__dirname, 'data.js');
  const stop = (...lines) => { console.error(lines.join('\n')); process.exit(1); };
  if (!file) stop('Which file? Run: node update-data.js <file saved in Settings>');
  try {
    const old = fs.existsSync(out) ? readData(fs.readFileSync(out, 'utf8')) : null, { data, problems, unfinished } = update(old, fs.readFileSync(file, 'utf8'));
    if (problems.length && !force) stop('data.js was not changed.', ...problems.map(p => '- ' + p), 'Load the missing games in the app first (Settings → Load a file → Add to this club) and save again, or add --force to publish this file anyway.');
    fs.writeFileSync(out, write(data));
    console.log(`data.js now has ${size(data.players)} players and ${size(data.games)} games (before: ${size(old?.players)} and ${size(old?.games)}).${unfinished ? '\nThe game still in progress was left out: finish it, save it and run this again.' : ''}\nUpload data.js to the site for everyone to get it.`);
  } catch (e) { stop(e.message); }
}
