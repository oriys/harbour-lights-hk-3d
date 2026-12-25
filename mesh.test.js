import test from 'node:test'
import assert from 'node:assert/strict'
import {Batch,Tiles,meshFromBuffers} from './src/mesh.js'

test('Batch preserves normals, UVs, paint and facade data for triangles and quads',()=>{
  const batch=new Batch()
  batch.face([0,0,0],[3,0,0],[0,4,0],null,0xff8000,2,.5)
  batch.face([1,0,0],[1,2,0],[1,2,3],[1,0,3],0x768087,0,4,[[0,1],[1,1],[1,0],[0,0]])
  const {attributes,index}=batch.build().geometry
  const tri=[1,128/255,0,2,.5],metal=[118/255,128/255,135/255,10,4]
  assert.deepEqual(attributes.position.array,new Float32Array([
    0,0,0, 0,0,1, 0,0, ...tri,
    3,0,0, 0,0,1, 3,0, ...tri,
    0,4,0, 0,0,1, 3,4, ...tri,
    1,0,0, 1,0,0, 0,1, ...metal,
    1,2,0, 1,0,0, 1,1, ...metal,
    1,2,3, 1,0,0, 1,0, ...metal,
    1,0,3, 1,0,0, 0,0, ...metal
  ]))
  assert.deepEqual([...index.array],[0,1,2,3,4,5,3,5,6])
})

test('Batch keeps a face across a chunk boundary and preserves large indices',()=>{
  const batch=new Batch(),a=[0,0,0],b=[1,0,0],c=[1,1,0]
  for(let i=0;i<65535;i+=3)batch.face(a,b,c,null,0)
  batch.face(a,b,c,[0,1,0],[1,0,0])
  const {attributes,index}=batch.build().geometry
  assert.equal(attributes.position.count,65539)
  assert.deepEqual([...index.array.slice(-6)],[65535,65536,65537,65535,65537,65538])
  assert.deepEqual([...attributes.position.array.slice(-13)],[0,1,0, 0,0,1, 0,1, 1,0,0, 0,0])
})

test('Precomputed terrain data is shared by all interleaved attributes',()=>{
  const data=new Float32Array(3*13)
  const {attributes}=meshFromBuffers(data,[0,1,2]).geometry
  for(const [key,offset] of Object.entries({position:0,normal:3,uv:6,paint:8,kind:11})){
    assert.equal(attributes[key].array,data)
    assert.equal(attributes[key].offset,offset)
  }
})

test('Spatial tiles keep crossing faces intact and independently cullable',()=>{
  const tiles=new Tiles(100)
  const a=tiles.at(-1,0),b=tiles.at(101,0)
  assert.equal(a,tiles.at(-100,99))
  assert.notEqual(a,tiles.at(0,0))
  a.face([-1,0,0],[1,0,0],[1,0,2],[-1,0,2],0)
  b.face([101,0,0],[102,0,0],[101,0,2],null,0)
  const group=tiles.build()
  assert.equal(group.children.length,2)
  const bounds=group.children.map(({geometry})=>{
    geometry.computeBoundingBox()
    return [geometry.boundingBox.min.x,geometry.boundingBox.max.x,geometry.index.count]
  })
  assert.deepEqual(bounds,[[-1,1,6],[101,102,3]])
})
