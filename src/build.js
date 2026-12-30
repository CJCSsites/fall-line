// Joins the source parts into one double-clickable index.html
const fs=require('fs'),p=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const js=['1-world.js','2-terrain.js','3-nature.js','runs.js','lifts.js','3a-runs.js','3b-trails.js','3c-live.js','3d-rush.js','3e-signs.js','3f-solid.js','3h-cuts.js','3g-lifts.js','4-rider.js','4a-people.js','4b-shop.js','4c-rag.js','4d-look.js','4e-map.js','4f-first.js','5-game.js'].map(p).join('\n');
fs.writeFileSync(__dirname+'/../index.html',p('page.html').replace('/*GAME*/',()=>js));

// the web version: same game, mountains saved beside it in web/m
if(fs.existsSync(__dirname+'/../web'))fs.writeFileSync(__dirname+'/../web/index.html',fs.readFileSync(__dirname+'/../index.html','utf8').replace(/<title>.*?<\/title>/,()=>'<title>Fall Line</title><meta name="claude:search" content="Fall Line is a 3D ski and snowboard game. Pick one of 32 real mountains, choose a real trail, ride down, hit jumps, rails and terrain parks, crash, and take the lifts back up. Realistic snow scenery with trail signs, other riders and first person view. A skiing or snowboarding simulator.">').replace('<script type="importmap">',()=>'<script>window.PACKED=true</script><script type="importmap">'));
