import * as T from 'three'
import levels from './range.json'
import mass from './background.json'
import {Batch} from './mesh.js'

export {mass}
export function skyline(mat){
  const tiles=new Map(),group=new T.Group()
  for(const [x,z,w,d,h] of mass){
    const u=Math.round(x/80)+150,v=Math.round(z/80)+150
    const y=Math.max(0,levels[v*301+u]-5)
    const key=Math.floor(x/1300)+':'+Math.floor(z/1300)
    if(!tiles.has(key))tiles.set(key,new Batch())
    const b=tiles.get(key)
    const base=Math.min(-5,y-6)
    b.box(x,base,z,w,y+h-base,d,0xa4abb3,20,(x+z)*.076)
  }
  for(const b of tiles.values())group.add(b.build(mat))
  return group
}
