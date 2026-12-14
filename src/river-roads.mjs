// Shared road graph: route positions and rendered roads use the same edges.
export const riverX=z=>Math.sin(z/14)*3.2+Math.sin(z/7)*1.3;
const xs=[15,23,39],zs=[-29,-5,12,33];
export const NODES=Object.fromEntries([...xs.flatMap(x=>zs.map(z=>[x,z])),[-15,-29],[-15,-5],[-35,-29],[-35,-5],[-35,12],[-35,33],[-27,33]].map(([x,z])=>[x+','+z,[x,z]]));
export const EDGES=[...xs.flatMap(x=>zs.slice(1).map((z,i)=>[x+','+zs[i],x+','+z])),...zs.flatMap(z=>xs.slice(1).map((x,i)=>[xs[i]+','+z,x+','+z])),['-15,-29','-35,-29'],['-15,-29','-15,-5'],['-35,-29','-35,-5'],['-35,-5','-35,12'],['-35,12','-35,33'],['-35,33','-27,33'],['-35,-5','-15,-5'],['-15,-5','15,-5']];
export const isBridge=(x,z)=>Math.abs(z+5)<1.9&&Math.abs(x)<=15.01;
export function roadHeight(x,z){if(!isBridge(x,z))return .10;const a=Math.abs(x);return a<=11.5?1.64:.10+1.54*Math.max(0,(15-a)/3.5);}
export const inRiver=(x,z,flood=1)=>Math.abs(x-riverX(z))<(10+7*flood)/2+.30;
export const safeRoadPoint=(x,z,flood=1)=>isBridge(x,z)||!inRiver(x,z,flood);
export function routeFrom(keys){
 const points=keys.map(k=>{if(!NODES[k])throw Error('Unknown road node');return NODES[k];});let length=0;const segments=[];
 for(let i=1;i<keys.length;i++){if(!EDGES.some(([a,b])=>a===keys[i-1]&&b===keys[i]||b===keys[i-1]&&a===keys[i]))throw Error('Disconnected route');const a=points[i-1],b=points[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);segments.push({a,b,len,start:length});length+=len;}
 return {length,at(t){const d=Math.min(length,Math.max(0,t)*length),s=segments.find(s=>d<=s.start+s.len)||segments.at(-1),f=(d-s.start)/s.len,x=s.a[0]+(s.b[0]-s.a[0])*f,z=s.a[1]+(s.b[1]-s.a[1])*f;return {x,y:roadHeight(x,z),z,dx:(s.b[0]-s.a[0])/s.len,dz:(s.b[1]-s.a[1])/s.len};}};
}
export const TOWN=routeFrom(['15,-29','23,-29','39,-29','39,-5','39,12','39,33','23,33','15,33','15,12','15,-5','15,-29']);
export const CROSS=routeFrom(['-15,-29','-35,-29','-35,-5','-15,-5','15,-5','23,-5','23,12','15,12','15,-5','-15,-5','-15,-29']);
export const EVAC=routeFrom(['23,12','39,12','39,33','23,33','23,12']);
export function nearestNode(x,z){return Object.keys(NODES).reduce((a,b)=>Math.hypot(NODES[a][0]-x,NODES[a][1]-z)<=Math.hypot(NODES[b][0]-x,NODES[b][1]-z)?a:b);}
export function shortestRoute(start,end){
 if(start===end){const n=EDGES.find(e=>e.includes(start)).find(n=>n!==start);return routeFrom([n,start]);}
 const costs=new Map([[start,0]]),prev=new Map(),remaining=new Set(Object.keys(NODES));
 while(remaining.size){const u=[...remaining].reduce((a,b)=>(costs.get(a)??Infinity)<=(costs.get(b)??Infinity)?a:b);remaining.delete(u);if(u===end)break;for(const e of EDGES){if(!e.includes(u))continue;const v=e.find(n=>n!==u);if(!remaining.has(v))continue;const a=NODES[u],b=NODES[v],d=(costs.get(u)??Infinity)+Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<(costs.get(v)??Infinity)){costs.set(v,d);prev.set(v,u);}}}
 const path=[end];while(path[0]!==start){const p=prev.get(path[0]);if(!p)throw Error('Disconnected road network');path.unshift(p);}return routeFrom(path);
}
