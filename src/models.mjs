import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export function rng(seed=12){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};}
const materials=new Map();
export function mat(color,extra={}){
 const key=JSON.stringify([color,extra]);if(!materials.has(key)){const m=new T.MeshStandardMaterial({color,roughness:.88,...extra});m.userData.shared=true;materials.set(key,m);}return materials.get(key);
}
const geometries=new Map();
function geo(key,create){if(!geometries.has(key)){const g=create();g.userData.shared=true;geometries.set(key,g);}return geometries.get(key);}
export function mesh(g,material,x=0,y=0,z=0){
 const m=new T.Mesh(g,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;
}
export function box(w,h,d,c,x=0,y=0,z=0){return mesh(geo('b'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),typeof c==='object'?c:mat(c),x,y,z);}
export function cyl(rt,rb,h,c,x=0,y=0,z=0,sides=12){return mesh(geo('c'+[rt,rb,h,sides],()=>new T.CylinderGeometry(rt,rb,h,sides)),typeof c==='object'?c:mat(c),x,y,z);}
export function orb(r,c,x=0,y=0,z=0,detail=1){return mesh(geo('o'+[r,detail],()=>new T.IcosahedronGeometry(r,detail)),typeof c==='object'?c:mat(c),x,y,z);}
export function group(x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);return g;}
export function batch(source){
 source.updateMatrixWorld(true);const bins=new Map();
 source.traverse(o=>{if(!o.isMesh)return;const k=o.material;let arr=bins.get(k);if(!arr)bins.set(k,arr=[]);let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);arr.push(g);});
 const output=new T.Group();
 for(const [material,gs] of bins){const merged=mergeGeometries(gs,false);gs.forEach(g=>g.dispose());if(merged){const m=mesh(merged,material);output.add(m);}}
 return output;
}
const roofGeo=geo('roof',()=>{const s=new T.Shape();s.moveTo(-.57,0);s.lineTo(0,.58);s.lineTo(.57,0);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:1.15,bevelEnabled:false});g.translate(0,0,-.575);return g;});
export function house(w=4,d=4,h=3,palette=0,stilts=false){
 const walls=[0xd6c5aa,0xe2c9a0,0xb7bfa4,0xc7b09c,0xb7c7c1],roofs=[0x8c5443,0x5b7270,0x8a7456,0x61736f];
 const g=group(),floor=stilts?1.1:.17,wall=walls[palette%walls.length],roof=roofs[palette%roofs.length];
 g.add(box(w+.28,.22,d+.28,0x6d7366,0,floor,0),box(w,h,d,wall,0,floor+h/2,0));
 const r=mesh(roofGeo,mat(roof),0,floor+h,0);r.scale.set(w,h*.68,d);g.add(r);
 g.add(box(w*1.12,.15,d*1.12,0x4e5751,0,floor+h+.03,0),box(.48,.88,.52,0x665952,w*.27,floor+h+.5,-d*.17));
 for(const side of [-1,1]){
  for(const x of [-w*.28,w*.28]){
   g.add(box(.78,1.03,.07,0x797967,x,floor+h*.61,side*(d/2+.035)),box(.59,.82,.08,0x38585d,x,floor+h*.61,side*(d/2+.08)),box(.07,.82,.09,0xb8bdab,x,floor+h*.61,side*(d/2+.13)),box(.59,.06,.09,0xb8bdab,x,floor+h*.61,side*(d/2+.13)));
  }
  for(const z of [-d*.23,d*.23]){
   g.add(box(.08,.85,.64,0x6e827f,side*(w/2+.04),floor+h*.61,z),box(.11,.08,.76,0xe3cead,side*(w/2+.08),floor+h*.16,z));
  }
 }
 g.add(box(.78,1.65,.11,0x4b655d,0,floor+.82,d/2+.08),box(.93,.18,.5,0x9a9d85,0,floor-.02,d/2+.28));
 if(stilts)for(const x of [-w*.37,w*.37])for(const z of [-d*.37,d*.37])g.add(box(.24,floor,.24,0x776f5a,x,floor/2,z));
 return g;
}
export function tree(size=1,pine=false){
 const g=group();g.add(cyl(.14*size,.25*size,1.8*size,0x786a52,0,.9*size,0,7));
 if(pine){for(let j=0;j<3;j++)g.add(cyl(0,(1.05-j*.19)*size,1.7*size,j===1?0x4e7564:0x64876a,0,(1.6+j*.68)*size,0,9));}
 else {const leaf=orb(1.05*size,0x748c59,0,2.2*size,0,1);leaf.scale.set(1.18,1,.95);g.add(leaf,orb(.73*size,0x527954,.72*size,1.8*size,.14*size,1),orb(.65*size,0x95a66d,-.57*size,2.34*size,-.14*size,1));}
 return g;
}
export function vehicle(color=0xc9aa70,truck=false){
 const g=group();g.add(box(truck?1.5:1.3,.6,truck?3.1:2.1,color,0,.52,0),box(1.13,.55,1.04,0xb0c5c4,0,1,-.2),box(1.25,.08,1.1,color,0,1.3,-.2));
 if(truck)g.add(box(1.45,1.1,1.6,color,0,1.02,.65));
 for(const x of [-.68,.68])for(const z of [-.73,.73]){const wheel=cyl(.29,.29,.21,0x292f31,x,.29,z,10);wheel.rotation.z=Math.PI/2;g.add(wheel);}
 g.add(box(.25,.18,.05,0xf9e5a0,-.39,.57,-1.06),box(.25,.18,.05,0xf9e5a0,.39,.57,-1.06));
 return g;
}
export function person(color=0xd6b47e,astronaut=false){
 const g=group();const body=cyl(.22,.25,.54,color,0,.84,0,8),head=orb(astronaut?.27:.19,astronaut?0xd8e5e2:0xb68a6c,0,1.24,0,1);g.add(body,head);
 if(astronaut)g.add(box(.3,.15,.13,0x446677,0,1.25,.19),box(.33,.43,.18,0x8a999b,0,.87,-.24));
 const legs=[-.13,.13].map(x=>{const p=group(x,.57,0);p.add(box(.16,.44,.17,0x41545a,0,-.22,0));g.add(p);return p;});
 for(const x of [-.3,.3])g.add(box(.13,.42,.14,color,x,.81,0));
 g.userData.legs=legs;return g;
}
export function road(w,d,x,z){return box(w,.08,d,0x777e74,x,.055,z);}
export function bridge(){
 const g=group(0,0,-5);g.add(box(23,.55,4.7,0x8d8e80,0,1.28,0),box(23,.07,3.8,0x5f6a64,0,1.6,0));
 for(const x of [-8,0,8]){g.add(box(1.2,1.9,3.6,0xaaa795,x,.5,0));}
 for(const z of [-2.2,2.2]){g.add(box(23,.15,.13,0xd1c8b0,0,2.32,z));for(let x=-11;x<=11;x+=2)g.add(box(.15,.84,.15,0xd1c8b0,x,1.94,z));}
 return g;
}
export function stationModule(length,r,color,axis='x'){
 const g=group();const shell=cyl(r,r,length,color,0,0,0,20);shell.rotation.z=Math.PI/2;g.add(shell);
 for(const x of [-length/2+.28,length/2-.28,0]){const band=cyl(r+.09,r+.09,.24,0x859da1,x,0,0,20);band.rotation.z=Math.PI/2;g.add(band);}
 for(const x of [-length*.28,0,length*.28]){g.add(box(.95,.56,.13,0x426b7d,x,.32,r+.03),box(1.05,.08,.16,0xc5d8d4,x,.68,r+.09));}
 if(axis==='z')g.rotation.y=Math.PI/2;return g;
}
