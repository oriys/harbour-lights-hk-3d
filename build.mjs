import { build } from 'esbuild'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
const { outputFiles } = await build({
  entryPoints: ['src/app.js'], bundle: true, minify: true, write: false,
  loader:{'.glsl':'text'},target: 'es2020', legalComments: 'inline'
})
const page = await readFile('src/page.html','utf8')
const style = await readFile('src/style.css','utf8')
const license = await readFile('node_modules/three/LICENSE','utf8')
await mkdir('dist',{recursive:true})
await writeFile('dist/index.html', page.replace('/*STYLE*/',()=>style)
  .replace('/*APP*/',()=> '/*! THREE.JS\n'+license+'*/\n'+outputFiles[0].text))

const readTable=async name=>JSON.parse(await readFile('src/'+name+'.json','utf8'))
const [osm,colors,shops,background]=await Promise.all(['osm','colors','shops','background'].map(readTable))
await writeFile('dist/Victoria-Harbour-OSM-ODbL.json',JSON.stringify({...osm,colors,shops,background,
  extraFields:{
    colors:'OSM ID to facade colour, roof colour, facade material and roof material',
    shops:'Matched building ID, local X and Z (metres), public name and type. Approximate association.',
    background:'49 m area representatives. Local X, Z, width, depth, approximate height in metres.'
  }
}))
