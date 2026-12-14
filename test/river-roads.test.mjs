import {test} from 'node:test';import assert from 'node:assert/strict';import {NODES,EDGES,TOWN,CROSS,EVAC,shortestRoute,isBridge,inRiver,safeRoadPoint,roadHeight} from '../src/river-roads.mjs';
test('all road routes and emergency journeys stay on connected dry roads or bridge deck',()=>{
 for(const route of [TOWN,CROSS,EVAC,...Object.keys(NODES).map(end=>shortestRoute('23,33',end))]){
  for(let i=0;i<=1000;i++){const p=route.at(i/1000);assert.ok(safeRoadPoint(p.x,p.z,1));if(inRiver(p.x,p.z,1)){assert.ok(isBridge(p.x,p.z));assert.ok(p.y>=1.5);}assert.equal(p.y,roadHeight(p.x,p.z));}
 }
 assert.equal(roadHeight(0,-5),1.64);assert.ok(roadHeight(14,-5)>.10);
});
