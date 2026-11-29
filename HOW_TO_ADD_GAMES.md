# Adding or Replacing Games (Developer Guide)

Only developers modify the game files and JSON registry in this repository. Visitors on the website only see the Home Screen and playable games.

## 1. Folder Structure

Each game lives in its own folder under `public/games/`:

```
public/games/
  games.json          # Master catalog storing each game's iframe entry
  snake-grid/
    index.html
    style.css
    game.js
  brick-breaker/
    index.html
    style.css
    game.js
```

## 2. How to Add a New Game

1. Create a folder under `public/games/your-game-id/` containing `index.html`, `style.css`, and `game.js`.
2. Add a new object to the `"games"` array in `public/games/games.json`:

```json
{
  "id": "your-game-id",
  "title": "Your Game Title",
  "category": "Arcade",
  "players": "1 Player",
  "description": "Short one-line description shown on the Home Screen card.",
  "controls": "Arrow keys or mouse",
  "thumbnail": "/games/your-game-id/cover.jpg",
  "files": {
    "html": "/games/your-game-id/index.html",
    "css": "/games/your-game-id/style.css",
    "js": "/games/your-game-id/game.js"
  },
  "iframe": {
    "src": "/games/your-game-id/index.html",
    "title": "Your Game Title",
    "aspectRatio": "4:3",
    "sandbox": "allow-scripts allow-same-origin",
    "allow": "fullscreen",
    "html": "<iframe src=\"/games/your-game-id/index.html\" title=\"Your Game Title\" loading=\"lazy\" sandbox=\"allow-scripts allow-same-origin\" allow=\"fullscreen\"></iframe>"
  }
}
```

## 3. How to Replace an Existing Game

- **Swap the code:** Replace `index.html`, `style.css`, and `game.js` inside that game's folder (`public/games/<game-id>/`).
- **Or swap the iframe target:** Update the `"iframe"` fields (`src`, `title`, `aspectRatio`, `html`) for that game inside `public/games/games.json`.
- **Change the Featured Game on the Home Screen:** Put your preferred featured game first in the `"games"` array in `public/games/games.json`.
