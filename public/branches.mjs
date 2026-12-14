// Versioned branching. Old dates retain their original outcomes; new dates use
// conditional events and option variants that are replayed deterministically.
export function decisionFor(world,history,stats){
 const step=world.steps[history.length];if(!step)return null;
 if((world.rulesVersion??2)<2)return step;
 const [question,clue,options]=step;
 const copy=options.map(o=>[o[0],[...o[1]],o[2]]);
 const i=history.length;
 const rule=world.branchRules?.find(b=>b.step===i&&history[b.after]===b.choice);
 if(rule){copy[rule.option]=[rule.replacement[0],[...rule.replacement[1]],rule.replacement[2]];return [rule.question,rule.clue,copy];}
 if(world.id==='delta'){
  if(i===2 && history[0]===1){
   copy[2]=['Open a downstream relief channel',[8,15,-10],'A relief channel diverts the flow pushed downstream by the levees.'];
   return ['Redirected water threatens the lower district.', 'The levees protected the center, but downstream flow has intensified. A relief channel trades resources for natural drainage.',copy];
  }
  if(i===2 && history[0]===2){
   copy[0]=['Complete the planned evacuation',[22,0,-12],'The warning network enables an organized evacuation with fewer resources.'];
   return ['The evacuation teams report to the lower district.','Early warnings made the residents ready. Moving them now costs less than an unprepared evacuation.',copy];
  }
  if(i===2 && history[0]===0){
   copy[2]=['Expand the restored wetland',[10,16,-8],'The restored marsh becomes a larger floodplain.'];
   return ['The restored marsh is nearing capacity.','Additional floodplain gives the river more room without relying entirely on pumps.',copy];
  }
  if(i===3 && history[2]===0){
   copy[2]=['Open a relief and supply corridor',[10,-5,12],'An organized supply corridor serves displaced households.'];
   return ['Displaced residents need food and medicine.','Evacuation changed the market’s role. Supplies and safety are now linked.',copy];
  }
  if(i===3 && stats[0]<45){
   copy[0]=['Reopen despite flood damage',[-22,0,25],'Unprotected shops reopen; flooded streets cause additional harm.'];
   return ['Damaged shops demand reopening.','Safety is already low. Opening unprotected streets is especially dangerous.',copy];
  }
  if(i===4 && history[0]===0){
   copy[1]=['Connect the restored marsh',[12,13,-5],'Connected wetlands absorb the crest more effectively.'];
   return ['The crest reaches the restored wetlands.','The earlier restoration created extra room for floodwater.',copy];
  }
  if(i===5 && history[3]===1){
   copy[0]=['Reopen and rebuild the closed market',[8,-12,20],'The long closure ends as repairs revive commerce.'];
   return ['The market has exhausted its reserves.','The closed streets kept residents safe but reduced income. Recovery now requires a trade-off.',copy];
  }
 }
 if(world.id==='orbit'){
  if(i===1 && history[0]===0){copy[0]=['Dim nonessential modules',[-10,22,-5],'The greenhouse is isolated; the crew conserves power at an oxygen cost.'];return ['The sealed greenhouse changes the oxygen budget.','The station is entering shadow with reduced oxygen production.',copy];}
  if(i===3 && history[0]===1){copy[2]=['Send the experienced repair team',[15,-5,12],'The engineer leads a trained volunteer team.'];return ['The repaired greenhouse stabilizes; the cooling loop overheats.','The earlier repair left the crew better prepared.',copy];}
  if(i===5 && history[2]===0){copy[0]=['Dock using the transmitted coordinates',[18,-12,10],'The distress signal enables a coordinated docking.'];return ['The rescue ship has your coordinates.','The earlier transmission gives the rescue crew a reliable approach.',copy];}
 }
 return [question,clue,copy];
}
