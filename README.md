# Fall Line

A 3D ski and snowboard game that runs in the browser. Real mountains, real trail names, real lifts.

## Play

Open `index.html` in Chrome or Edge. It needs the internet to load the mountains.

To get a public link with GitHub Pages: open the repository's **Settings**, then **Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and press **Save**.

## Controls

| Key | On the snow | In the air |
| --- | --- | --- |
| A / D | Turn | Spin |
| W | Skis: tuck and speed up. Snowboard: pump for speed | Frontflip |
| S | Brake | Backflip |
| Space | Hold, then let go to jump | |
| E | | Grab |
| Q | Switch around | |
| L | Get in a lift line | |
| C / M / P | Camera / map / pause | |
| Drag the mouse | Move the view. It stays where you leave it, for each camera | |
| V or double-click | Put the view back to normal | |
| F / R | Bail / restart | |

Tricks only turn while you hold the key, so let go when you are lined up to land.

## Changing the game

The code is in `src`. Run `node src/build.js` to join it into `index.html`, or `node src/serve.js` to play at http://localhost:5178 with changes built on every reload.

## Data

- Trails and lifts: © OpenStreetMap contributors, ODbL
- Satellite pictures: Sentinel-2 cloudless by EOX (contains modified Copernicus Sentinel data 2020), CC BY-NC-SA 4.0
- Elevation: Mapzen / AWS Terrain Tiles
- Weather: Open-Meteo

The Two Mile Park, tree paths and side jumps are made up for the game. They are not real trails.
