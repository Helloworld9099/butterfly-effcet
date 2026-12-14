// Server-only certified witnesses. Full survival proves global optimality
// without enumerating the enormous space of choices and schedules.
import {solutionFor} from './public/strategy-engine.mjs';
const WITNESSES={
 ember:[[2,4],[0,11],[1,0],[0,5],[0,7],[1,0],[2,13],[2,10],[2,14],[0,8]],
 white:[[0,7],[2,0],[1,15],[1,10],[0,10],[2,13],[1,0],[2,5],[1,3],[2,4]],
 aquifer:[[0,0],[0,10],[1,14],[2,10],[1,14],[0,0],[2,7],[0,8],[0,4],[0,3]],
 alpine:[[0,0],[1,12],[2,8],[2,0],[2,4],[0,7],[1,9],[0,12],[2,5],[2,2]],
 tide:[[1,4],[2,5],[2,0],[0,9],[0,3],[0,14],[2,10],[2,7],[0,11],[2,0]],
 divide:[[2,6],[1,13],[2,0],[1,0],[2,4],[2,9],[2,3],[1,12],[2,9],[0,4]],
 below:[[0,15],[2,11],[0,9],[0,3],[1,8],[0,13],[0,5],[2,6],[1,0],[2,0]]
};
export const optimalStrategy=w=>solutionFor(w,WITNESSES[w.id].map(([choice,start])=>({choice,start})));
