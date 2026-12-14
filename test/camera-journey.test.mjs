import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BEATS,duration,locationPose,overviewPose,sampleJourney} from '../src/camera-journey.mjs';
import {DECISION_LOCATIONS,PLACES,decisionLocation} from '../public/world-state.mjs';
import {worlds} from '../public/engine.mjs';
for(const w of worlds)test(w.title+' has a guided location for each decision',()=>{
 assert.equal(DECISION_LOCATIONS[w.theme].length,w.steps.length);
 for(let i=0;i<w.steps.length;i++){const p=decisionLocation(w.theme,i);assert.ok(p);assert.ok(PLACES[w.theme].includes(p));assert.doesNotMatch(p.name,/^\d/);}
 assert.equal(decisionLocation(w.theme,w.steps.length),null);
});
for(const theme of Object.keys(DECISION_LOCATIONS))for(const aspect of [.75,1.5])test(theme+' camera rise, hold, descend '+aspect,()=>{
 const from=locationPose(theme,decisionLocation(theme,0),aspect),to=locationPose(theme,decisionLocation(theme,1),aspect),overview=overviewPose(theme,aspect);
 const j={from,to,overview,complete:false};
 assert.deepEqual(sampleJourney(j,0).pose,from);
 assert.equal(sampleJourney(j,BEATS.rise/2).phase,'rise');
 assert.deepEqual(sampleJourney(j,BEATS.rise).pose,overview);
 assert.ok(overview.position[1]>from.position[1]);
 assert.equal(sampleJourney(j,BEATS.rise+BEATS.observe/2).phase,'observe');
 assert.deepEqual(sampleJourney(j,BEATS.rise+BEATS.observe).pose,overview);
 assert.equal(sampleJourney(j,duration(false)-100).phase,'descend');
 assert.deepEqual(sampleJourney(j,duration(false)).pose,to);
 assert.equal(sampleJourney(j,duration(false)).phase,'settled');
 assert.deepEqual(sampleJourney({...j,complete:true},duration(true)).pose,overview);
 for(let t=0;t<=duration(false);t+=10){const s=sampleJourney(j,t);assert.ok([...s.pose.position,...s.pose.target].every(Number.isFinite));}
});
