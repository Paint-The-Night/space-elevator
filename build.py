"""Build a standalone HTML demo with a locally installed esbuild."""
from pathlib import Path
import subprocess
import sys

bundle = subprocess.check_output([sys.argv[1], 'tower.js', '--bundle', '--minify']).decode()
import base64
bundle = bundle.replace('earth.jpg','data:image/jpeg;base64,'+base64.b64encode(Path('earth.jpg').read_bytes()).decode())
page = Path('index.html').read_text()
page = page.replace('<script type="module" src="tower.js">', '<script>' + bundle)
Path('Space-Elevator.html').write_text(page)
