# Capital Dominion

Capital Dominion is a browser-based economic and political simulation set in the fictional Republic of Aldoria. Version 0.2 is a single-player prototype with accelerated time. One real minute equals one game day.

## Play and develop

Open [Capital Dominion on GitHub Pages](https://cog-dub.github.io/capital-dominion/) or serve the repository root with a static web server. For example, run `python3 -m http.server 8000` and open `http://localhost:8000`. The game requires a modern browser and no build step.

Register a citizen to receive $25,000 and a government rental apartment. Explore employment, production, commodity trading, investments, property and the founding administration. Employers, market activity, contractors and tenants are simulated. Progress belongs to the browser and origin that created it.

## Architecture

- `index.html` defines the application shell.
- `styles.css` controls responsive layout and presentation.
- `game.js` owns prototype gameplay and loads browser saves.
- `interface.js` renders state, timers, estimates and notifications.

The prototype remains static for GitHub Pages. Relative asset URLs support project sites. Existing `aldoria-v1` saves acquire defaults for missing fields on load. Historical cash records are unavailable before 0.2. The new cash activity is a bounded display history. Estimated net worth uses listed asset values and current quotes, and daily income averages recurring wages, net rental payments and dividends over their payment intervals.

Aldoria remains the sole playable country. A stable country ID is stored for citizens and used in the world directory. See [ROADMAP.md](ROADMAP.md) for multiplayer and simulation plans.
