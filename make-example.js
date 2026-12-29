// Makes an invented club to play with: example.html, example/club-data.js (which it opens) and example/example-club.json
// (the same club as a file for Settings → Load from file). Run: node make-example.js [evenings] [seed]
const fs = require('node:fs'), path = require('node:path'), { sampleClub } = require('./sample-club.js');
const NAMES = ['Лис', 'Сокіл', 'Ніка', 'Марс', 'Тінь', 'Зоря', 'Вітер', 'Тигр', 'Роза', 'Бурштин', 'Грім', 'Іскра', 'Хмара', 'Орел', 'Комета', 'Шторм'], HOSTS = ['Роза', 'Марс', 'Орел', 'Мирослава'];

function makeExample(evenings = 16, seed = 7) {
  const { players, games } = sampleClub(NAMES, { evenings, perEvening: 3, seed }), dates = [...new Set(Object.values(games).map(g => g.date))].sort(), half = dates[Math.ceil(dates.length / 2)] || '9', visits = {}, seasons = {};
  Object.values(games).forEach((g, i) => { // a host never plays in the same game
    const free = HOSTS.filter(n => !g.seats.some(s => s.name === n)); g.host = free[i % free.length]; g.season = g.date < half ? 'example-1' : 'example-2';
  });
  dates.forEach((date, i) => { for (const k of [i % NAMES.length, (i * 5 + 3) % NAMES.length]) if (i % 2) visits[`${date}_p${k}`] = { date, p: 'p' + k }; }); // came, but maybe didn't play
  const last = dates.filter(d => d < half).at(-1); seasons['example-1'] = { name: 'Сезон 1', start: dates[0], end: dates.length > 1 ? last : null, openedAt: 1 };
  if (dates.length > 1) seasons['example-2'] = { name: 'Сезон 2', start: half, end: null, openedAt: 2 };
  return { app: 'coldborn-mafia', version: 1, savedAt: `example-${evenings}-${seed}`, settings: null, players, games, visits, live: null, seasons, hosts: HOSTS };
}
const page = () => fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').replace('<script src="engine.js">', '<!-- Made from index.html by make-example.js -->\n<script>window.CLUB_EXAMPLE = true;</script>\n<script src="engine.js">').replace(/<title>.*?<\/title>/, '<title>Example club</title>');
module.exports = { makeExample, page };
if (require.main === module) {
  const dir = path.join(__dirname, 'example'), c = makeExample(+process.argv[2] || 16, +process.argv[3] || 7), json = JSON.stringify(c); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'example-club.json'), json); fs.writeFileSync(path.join(dir, 'club-data.js'), `// An invented club, made by make-example.js\nwindow.CLUB_DATA = ${json};\n`); fs.writeFileSync(path.join(__dirname, 'example.html'), page());
  console.log(`${Object.keys(c.players).length} players, ${Object.keys(c.games).length} games, ${Math.round(json.length / 1024)} KB`);
}
