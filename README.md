# Space Elevator

[Ride the tower](https://spaceelevator.garyperrigo.com/)

Serve this folder with `python3 -m http.server 8000` and visit http://localhost:8000. WebGL 2 is required. The simulation uses local Three.js r180 modules and generates the landscape and structure in the browser. Run `node test.mjs` with Node 22.12+ for the stress, stability and mesh convergence checks.

## Simulation

Drag to rotate, use the wheel or pinch to zoom and scrub the altitude slider to reposition the lift. The four cameras cover the approach, lift, cabin and whole tower. The ascent uses a trapezoidal vertical velocity profile up to 20 m/s, with 1 m/s² acceleration, scaled by the selected playback speed.

Tower lab searches 12 profiles for the tallest passing frame under steel stress, buckling and bearing assumptions. It does not optimize for cost. The default 10.71 km result is specific to that grid, idealized foundation and load case. It does not establish constructibility. The visible cladding and city are illustrative. See model.js and the in-app notes for equations, exclusions and assumed quantities. Steel pricing and the percentage allowances are scenarios, with no contractor quotes.

## Orbital comparison

Choose “Could we reach orbit?” to simulate a co-rotating release in an equatorial inertial plane. orbit.js plots the analytic conic to first surface intersection, one revolution, or a truncated escape arc. It also integrates effective gravity from the equator to GEO to estimate ideal lower-tether taper. Nominal short-fiber data overstate real cable performance. The tower and tether are separate concepts.

## Packaging

For an offline HTML file install esbuild with `npm install --no-save esbuild` and run `python3 build.py node_modules/.bin/esbuild`. Keep THREE-LICENSE with copies. For static hosting, deploy index.html, tower.js, model.js, space.js, orbit.js, earth.jpg (Three.js examples earth_atmos_2048.jpg), both Three.js modules, favicon.ico and THREE-LICENSE. Update modules before HTML and invalidate cached paths in CloudFront. GitHub pushes do not trigger deployment.
