# Space Elevator
Serve this folder with python3 -m http.server 8000 and visit http://localhost:8000. No runtime network dependencies. Three.js r180 and Earth textures from https://threejs.org/examples/textures/planets/ (earth_atmos_2048.jpg and earth_clouds_1024.png).

For a single-file build install esbuild with npm install --no-save esbuild and run python3 build.py node_modules/.bin/esbuild. Deploy the resulting Space-Elevator.html as index.html at the HTTPS origin for spaceelevator.garyperrigo.com. Include THREE-LICENSE.

Check that GEO gives 0.000 m/s², T1100G shows 427.5 km, and a change from 20 to 21 g/m raises the default $22B scenario to $22.5B. Physics and cost assumptions are documented in the dialogs. The tour is schematic.
