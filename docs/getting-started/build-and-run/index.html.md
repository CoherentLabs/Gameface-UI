# Build and run

> Documentation index: https://gameface-ui.coherent-labs.com/llms.txt lists every page of this documentation as Markdown; the full text is in https://gameface-ui.coherent-labs.com/llms-full.txt.

Source: https://gameface-ui.coherent-labs.com/docs/getting-started/build-and-run/

## Build & run the project in production

To create a production build, run `npm run build` from this folder. This will generate a production build within the `dist` directory.

Each view located in `src/views` will be built into `dist/${viewName}`. For instance, `src/views/hud` will be built in `dist/hud`.

To run the project, open the specific view by loading the `index.html` in the corresponding `dist/${viewName}` directory. For example, to load the hud view, open `dist/hud/index.html`.

## Run in development

To start the project in development mode, run `npm run dev` from this folder. This will start a server on `localhost:${port}`, typically on port `3000`.

Opening `http://localhost:3000` lists every view in `src/views` with a link to it, so you can pick one from there.

To go straight to a view, navigate to `http://localhost:3000/${viewName}` - for example `http://localhost:3000/hud`. The trailing slash is optional.

If you are using the `Player.bat` file to open the player and load the UI, you can specify the view url as an argument. For example, to load the hud view you can modify the last line of the `Player.bat` file to look like this:

```bat
start "Player" /d "%wd%" "..\Player\Player.exe" --player "--url=http://localhost:3000/hud"
```

**Tip:** Point the player at `http://localhost:3000` instead and you can switch between views from the list without restarting it.

With the development server running, HOT module replacement will be enabled, so any changes you make will immediately be reflected.
