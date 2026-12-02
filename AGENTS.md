# Capital Dominion development instructions

- Inspect repository code, current gameplay and deployment entry points before edits. Keep scope aligned to the current roadmap milestone.
- Keep the prototype buildless and compatible with GitHub Pages. Use relative asset URLs and avoid introducing backend or runtime dependencies for prototype UI work.
- Preserve the `aldoria-v1` localStorage key and player progress. Supply backward-compatible defaults or migrations. Restrict reset to a confirmed user action.
- Keep game rules in `game.js`, views in `interface.js`, styles in `styles.css` and application markup in `index.html`.
- Derive financial UI from state and label estimates. Describe simulated counterparties accurately. Add market charts only when actual price history is recorded.
- Use stable country identifiers in new systems. Aldoria is the only playable prototype country.
- Verify existing gameplay paths, legacy saves, keyboard controls and narrow viewport widths. Check desktop and landscape layout when changing responsive styles.
- Future multiplayer must put financial authority, scheduling and privileged operations on the server. Keep developer administration distinct from in-game political roles.
- Maintain README, changelog and roadmap. Make a descriptive commit and open a pull request when supported. Preserve GitHub Pages settings and unrelated code.
