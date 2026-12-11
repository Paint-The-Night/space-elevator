import base64, subprocess,sys
js=subprocess.check_output([sys.argv[1],'app.js','--bundle','--minify']).decode()
for file,mime in [('earth.jpg','jpeg'),('clouds.png','png')]:
 js=js.replace(file,'data:image/'+mime+';base64,'+base64.b64encode(open(file,'rb').read()).decode())
open('Space-Elevator.html','w').write(open('index.html').read().replace('<script type="module" src="app.js">','<script>'+js))
