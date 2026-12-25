import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {createRequire} from 'node:module'
import {references} from './src/reference.js'
const source=await build({stdin:{contents:"export * from './src/world.js';export * from './src/landmarks.js'",resolveDir:process.cwd()},
  bundle:true,platform:'node',format:'cjs',write:false})
const lib={}
new Function('module','require',source.outputFiles[0].text)(lib,createRequire(import.meta.url))
const {ground,osm,sites,heightFor,mountHomes,elevations,summit}=lib.exports
test('Landmarks retain independently projected HK1980 positions',()=>{
  // Polygon centroid in metres, independently projected from the original PBF.
  const expected=[[249.6,-.3],[13.6,-668],[718.5,-75.9],[-4.7,.4],[223,-555.3],[-1230.7,-591],[-1164.7,-214],[151.7,2001.9]]
  for(const [i,[x,z]] of expected.entries()){
    const [name,,h,u,v]=sites[i]
    assert.ok(Math.hypot(u-x,v-z)<(i===6?14:5),name)
    assert.ok(Number.isFinite(ground(u,v)))
    assert.ok(h>50)
    assert.equal(osm.buildings.some(r=>r[0]===osm.icons[i][0]),false)
  }
})
test('Heights are traceable or the footprint alone is shown',()=>{
  for(const b of osm.buildings){
    const [height,source]=heightFor(b)
    assert.ok(b[1].length>=6 && b[1].length%2===0)
    assert.ok(Number.isFinite(height)&&height>=0)
    if(!height)assert.match(source,/仅表示占地/)
    if(b[2])assert.equal(height,b[2])
    else assert.doesNotMatch(source,/标注高度/)
  }
  assert.equal(mountHomes.length,14)
  assert.equal(new Set(mountHomes.map(b=>b[0])).size,14)
})
test('Terrain transition stays continuous at the high resolution inset',()=>{
  for(let i=0;i<320;i++){
    for(const x of [1340,1660])assert.ok(Math.abs(ground(x-.001,i-1240)-ground(x+.001,i-1240))<.01)
    for(const z of [-1240,-920])assert.ok(Math.abs(ground(i+1340,z-.001)-ground(i+1340,z+.001))<.01)
  }
})
test('Seven camera positions each link three external photo pages',()=>{
  assert.equal(references.length,7)
  for(const [note,...links] of references){
    assert.ok(note.length>10)
    assert.equal(new Set(links).size,3)
    links.forEach(link=>assert.equal(new URL(link).protocol,'https:'))
  }
})
test('Mount Austin homes have unique government blocks and match the recorded storeys',()=>{
  const ids=new Set()
  for(const [id] of mountHomes){
    const [low,top,levels,ref]=elevations[id]
    assert.ok(top>low && (levels===2||levels===3))
    assert.equal(summit.peak[id][1].length,8)
    ids.add(ref)
  }
  assert.equal(ids.size,14)
  assert.equal(Object.keys(summit.peak).filter(id=>elevations[id]).length,463)
  assert.deepEqual(elevations[143716612].slice(0,3),[378,425.4,7])
  assert.deepEqual(elevations[156335591].slice(0,3),[397.2,418.2,5])
})
test('The cap of Tregunter 3 begins at the top of its 64-storey support',()=>{
  const {segments}=lib.exports
  const cap=segments[1324700694],base=segments[1324700698]
  assert.deepEqual(cap.slice(0,3),base.slice(0,3))
  assert.equal(cap[3],base[4])
  assert.ok(cap[4]>cap[3])
})
