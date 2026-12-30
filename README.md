# Coldborn Mafia Club Winnipeg

Club manager and live host console for 10-seat intellectual (sport) Mafia, in English and Ukrainian. No installation: download the folder and open `index.html`.

## Try it with an invented club

Open **`example.html`**. It has 16 invented players, 48 full games with the host's notes, two seasons and all statistics and achievements filled in. It keeps its data apart from `index.html`, so nothing you do there changes your real club.

- `example/example-club.json` is the same club as a file. You can load it in Settings, but **adding it to a real club mixes the invented games into the rating.**
- `node make-example.js 30 5` makes another club: 30 evenings, variation 5. `node make-example.js` brings back the original one.

## Share new games with everyone

The site is only files: each visitor's games stay in their own browser. To give everyone the new ones:

1. Hosts save their games with **Settings → Save to a file** and send you the file.
2. Load each file in your own copy with **Settings → Load a file → Add to this club**, then save your copy to a file.
3. Run `node update-data.js <your file>` (needs Node.js). It puts the file into `data.js`, and stops if the file is older or lacks games that are already published.
4. Upload `data.js` to the site. Visitors get the new games the next time they open it.

Only what's missing is added: a game corrected or deleted later stays as it was for people who already have it. Host notes are included, and anyone who can open the site can read them.

## Development

- `node --test` runs all tests (needs Node.js and Edge or Chrome).
- `node make-guide-images.js` redraws the guide's pictures, `node make-video.js` records the videos.
