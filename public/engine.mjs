import {decisionFor} from './branches.mjs';
export const worlds = [
  {
    "id": "harvest",
    "title": "The Last Harvest",
    "theme": "village",
    "intro": "Millbrook has three days before drought and a storm threaten its crops, deliveries and hospital.",
    "stats": [
      "Crops",
      "Food",
      "Power"
    ],
    "initial": [
      50,
      50,
      50
    ],
    "steps": [
      [
        "Water is running out.",
        "The reservoir floods the road; the pumps need electricity.",
        [
          [
            "Open the reservoir",
            [
              30,
              -25,
              0
            ],
            "Water reaches the fields; the main road floods."
          ],
          [
            "Use electric pumps",
            [
              25,
              0,
              -25
            ],
            "The fields recover, but the grid strains."
          ],
          [
            "Ration water",
            [
              5,
              0,
              0
            ],
            "The village buys time."
          ]
        ]
      ],
      [
        "A storm approaches.",
        "A generator needs fuel; bridge repairs take time.",
        [
          [
            "Repair the bridge",
            [
              0,
              30,
              0
            ],
            "The bridge reopens."
          ],
          [
            "Start the generator",
            [
              0,
              -10,
              35
            ],
            "Hospital power stabilizes; fuel reserves shrink."
          ],
          [
            "Dig drainage",
            [
              10,
              20,
              0
            ],
            "Water drains away from the road."
          ]
        ]
      ],
      [
        "The food truck arrives at the outskirts.",
        "The mountain route costs fuel; the main road needs to be dry.",
        [
          [
            "Send it over the bridge",
            [
              0,
              25,
              -5
            ],
            "The truck tries the main crossing."
          ],
          [
            "Use the mountain route",
            [
              0,
              25,
              -20
            ],
            "The truck climbs the mountain, consuming fuel."
          ],
          [
            "Order emergency supplies",
            [
              0,
              10,
              15
            ],
            "Emergency reserves arrive."
          ]
        ]
      ]
    ]
  },
  {
    "id": "orbit",
    "title": "The Quiet Orbit",
    "theme": "space",
    "intro": "A research station has lost contact with Earth. Six decisions will determine what survives the next orbital cycle.",
    "stats": [
      "Life support",
      "Energy",
      "Trust"
    ],
    "initial": [
      65,
      65,
      55
    ],
    "steps": [
      [
        "A leak is detected in the greenhouse.",
        "The greenhouse produces oxygen; sealing it preserves pressure but costs future oxygen.",
        [
          [
            "Seal the greenhouse",
            [
              -15,
              10,
              0
            ],
            "Pressure stabilizes, but oxygen production falls."
          ],
          [
            "Send the engineer",
            [
              15,
              -15,
              5
            ],
            "The leak is repaired at an energy cost."
          ],
          [
            "Share oxygen reserves",
            [
              5,
              0,
              -10
            ],
            "The crew shares dwindling reserves."
          ]
        ]
      ],
      [
        "The station enters shadow.",
        "Solar generation is unavailable. The previous oxygen decision changes the load.",
        [
          [
            "Dim the habitat",
            [
              -5,
              20,
              -5
            ],
            "Power is conserved."
          ],
          [
            "Use emergency cells",
            [
              10,
              -15,
              10
            ],
            "The crew stays comfortable, consuming reserves."
          ],
          [
            "Suspend experiments",
            [
              0,
              15,
              -10
            ],
            "Research equipment is disconnected."
          ]
        ]
      ],
      [
        "A rescue beacon is detected.",
        "Transmitting uses energy. Trust affects whether the crew agrees to wait.",
        [
          [
            "Send a distress signal",
            [
              0,
              -20,
              20
            ],
            "The beacon receives your transmission."
          ],
          [
            "Listen silently",
            [
              0,
              10,
              -5
            ],
            "The station conserves power."
          ],
          [
            "Launch a relay drone",
            [
              -5,
              -10,
              15
            ],
            "The drone extends the station's reach."
          ]
        ]
      ],
      [
        "A cooling loop overheats.",
        "Low energy makes the cooling problem more severe.",
        [
          [
            "Divert coolant",
            [
              15,
              -10,
              0
            ],
            "The habitat receives more cooling."
          ],
          [
            "Power down the lab",
            [
              0,
              20,
              -10
            ],
            "The lab goes dark."
          ],
          [
            "Ask volunteers to repair it",
            [
              10,
              -5,
              15
            ],
            "The crew rallies around the repair."
          ]
        ]
      ],
      [
        "The crew disagrees about evacuation.",
        "A depleted station cannot support everyone indefinitely.",
        [
          [
            "Prepare lifeboats",
            [
              -10,
              -10,
              20
            ],
            "The crew prepares an evacuation."
          ],
          [
            "Hold position",
            [
              10,
              5,
              -10
            ],
            "The station stays in orbit."
          ],
          [
            "Share the full telemetry",
            [
              0,
              -5,
              20
            ],
            "The crew makes an informed plan."
          ]
        ]
      ],
      [
        "The rescue ship approaches.",
        "Your remaining energy, life support and trust determine the outcome.",
        [
          [
            "Dock immediately",
            [
              15,
              -15,
              10
            ],
            "The docking sequence begins."
          ],
          [
            "Stabilize the station first",
            [
              15,
              10,
              -10
            ],
            "Systems stabilize while rescue waits."
          ],
          [
            "Transfer the most vulnerable",
            [
              -5,
              5,
              20
            ],
            "The vulnerable crew members transfer first."
          ]
        ]
      ]
    ]
  },
  {
    "id": "delta",
    "title": "The River Remembers",
    "theme": "river",
    "intro": "A riverside city faces a season of rising water. Balance its people, wetlands and infrastructure.",
    "stats": [
      "Safety",
      "Nature",
      "Resources"
    ],
    "initial": [
      55,
      65,
      65
    ],
    "steps": [
      [
        "Rainfall exceeds forecasts.",
        "Wetlands absorb water; concrete barriers divert it.",
        [
          [
            "Restore wetlands",
            [
              5,
              20,
              -15
            ],
            "Water spreads into restored wetlands."
          ],
          [
            "Raise levees",
            [
              20,
              -15,
              -15
            ],
            "The city gains a hard barrier."
          ],
          [
            "Issue flood warnings",
            [
              10,
              0,
              -5
            ],
            "Residents prepare."
          ]
        ]
      ],
      [
        "Upstream farms request water.",
        "Releasing water now reduces reservoir pressure but changes downstream flow.",
        [
          [
            "Release water",
            [
              -10,
              10,
              10
            ],
            "The river rises downstream."
          ],
          [
            "Hold water",
            [
              10,
              -10,
              -5
            ],
            "The reservoir retains water."
          ],
          [
            "Negotiate a schedule",
            [
              5,
              5,
              -10
            ],
            "Farms coordinate releases."
          ]
        ]
      ],
      [
        "A neighborhood reports rising groundwater.",
        "Wetland health affects how quickly groundwater recedes.",
        [
          [
            "Move residents",
            [
              20,
              0,
              -20
            ],
            "Families move to safer ground."
          ],
          [
            "Install pumps",
            [
              15,
              -10,
              -10
            ],
            "Pumps drain streets."
          ],
          [
            "Open a floodplain",
            [
              5,
              20,
              -5
            ],
            "The river gains room."
          ]
        ]
      ],
      [
        "Businesses demand reopening.",
        "Reopening restores resources but can put people at risk.",
        [
          [
            "Reopen now",
            [
              -15,
              0,
              25
            ],
            "Commerce resumes."
          ],
          [
            "Keep streets closed",
            [
              15,
              0,
              -15
            ],
            "Exposure falls."
          ],
          [
            "Open safe corridors",
            [
              5,
              -5,
              10
            ],
            "Selected roads reopen."
          ]
        ]
      ],
      [
        "The river is cresting.",
        "Resource reserves determine how much maintenance is possible.",
        [
          [
            "Reinforce barriers",
            [
              20,
              -10,
              -20
            ],
            "Crews strengthen the banks."
          ],
          [
            "Let wetlands absorb flow",
            [
              5,
              15,
              -5
            ],
            "Floodwater spreads into wetlands."
          ],
          [
            "Deploy community crews",
            [
              10,
              5,
              -10
            ],
            "Residents protect essential services."
          ]
        ]
      ],
      [
        "The water begins to fall.",
        "Your previous decisions shape recovery.",
        [
          [
            "Rebuild quickly",
            [
              10,
              -15,
              15
            ],
            "Construction begins."
          ],
          [
            "Restore the riverbank",
            [
              5,
              25,
              -15
            ],
            "Natural buffers return."
          ],
          [
            "Fund resilient housing",
            [
              20,
              5,
              -20
            ],
            "Residents gain safer homes."
          ]
        ]
      ]
    ]
  }
];
export const clamp = n => Math.max(0,Math.min(100,n));
export const dayKey = (date = new Date()) => date.toISOString().slice(0,10);
export function legacyDailyWorld(day) {
 const n = Math.floor(Date.parse(day+'T00:00:00Z')/86400000);
 return {...worlds[1+((n%2)+2)%2], rulesVersion:day >= '2026-12-15' ? 2 : 1};
}
// Population is the objective. The three hidden resource values still drive
// the world's systems, but they are not points and cannot resurrect people.
// All quantities are authored fictional game parameters, not disaster forecasts.
const POPULATION = {harvest:240,orbit:120,delta:1200};
const deficit=(target,value)=>Math.max(0,target-value);
function survivalRisk(id,step,choice,history,stats){
 const [a,b,c]=stats,d=deficit;
 if(id==='delta'){
  const risk=[
   d(55,a)*.18,
   d(70,a)*.16+(choice===0?d(75,a)*.12+(history[0]===1?1.5:0):0),
   (d(80,a)*.25+d(60,b)*.15+d(35,c)*.15)*(choice===0?.55:1),
   d(80,a)*.23+d(45,c)*.12+(choice===0?d(90,a)*.20:0),
   d(90,a)*.40+d(70,b)*.20+d(35,c)*.24,
   d(80,a)*.15+d(50,c)*.20+d(50,b)*.10
  ];
  return {risk:risk[step],cause:['early flood exposure','rising downstream water','inundation of homes','unsafe access and shortages','peak flooding and limited response capacity','recovery and essential supplies'][step]};
 }
 if(id==='orbit'){
  const risk=[
   d(70,a)*.27,
   d(70,a)*.18+d(60,b)*.20,
   d(65,a)*.16+d(50,b)*.20+d(45,c)*.12,
   d(75,a)*.35+d(60,b)*.30,
   d(70,a)*.24+d(45,b)*.16+d(60,c)*.20,
   d(75,a)*.35+d(55,b)*.24+d(60,c)*.20
  ];
  return {risk:risk[step],cause:['the oxygen leak','life support during orbital shadow','depleted communications and life support','cooling failure','evacuation delays','rescue and docking complications'][step]};
 }
 const risk=[
  d(60,a)*.20+d(40,c)*.20,
  d(45,b)*.18+d(50,c)*.25,
  d(65,a)*.18+d(55,b)*.32+d(55,c)*.30
 ];
 return {risk:risk[step],cause:['water and power shortages','storm disruption','food shortages and hospital outages'][step]};
}
export function play(world, history) {
 if(!Array.isArray(history)||history.length>world.steps.length) throw Error('Invalid history');
 let stats=[...world.initial], events=[];
 const initialPopulation=world.population??POPULATION[world.id];if(!Number.isSafeInteger(initialPopulation))throw Error('Unknown population');let alive=initialPopulation;
 for(let i=0;i<history.length;i++){
  const c=history[i]; if(!Number.isInteger(c)||c<0||c>2) throw Error('Invalid choice');
  const option=decisionFor(world,history.slice(0,i),stats)[2][c];
  stats=stats.map((v,j)=>clamp(v+option[1][j]));
  let cascade='';
  if(world.id==='orbit' && i===3 && stats[1]<35){stats[0]=clamp(stats[0]-12);cascade=' Low power compromises cooling.';}
  if(world.id==='orbit' && i===4 && stats[2]<35){stats[0]=clamp(stats[0]-8);cascade=' Crew disagreement delays maintenance.';}
  if(world.id==='delta' && i===2 && stats[1]<45){stats[0]=clamp(stats[0]-12);cascade=' Damaged wetlands cannot absorb the rising water.';}
  if(world.id==='delta' && i===4 && stats[2]<35){stats[0]=clamp(stats[0]-10);cascade=' Resource shortages delay repairs.';}
  if(world.id==='harvest' && i===2 && stats[2]<35){stats[1]=clamp(stats[1]-15);cascade=' Fuel shortages delay the delivery.';}
  const hazard=world.hazards?.[i];
  const {risk,cause}=hazard?{
   risk:hazard.threshold.reduce((sum,t,k)=>sum+deficit(t,stats[k])*[.28,.19,.20][k],hazard.exposure[c]),
   cause:hazard.cause
  }:survivalRisk(world.id,i,c,history,stats);
  // Percent loss is evaluated against the people still alive at this stage.
  // Round to whole people and never deduct more than remain.
  const lost=Math.min(alive,Math.round(alive*Math.max(0,Math.min(100,risk))/100));
  alive-=lost;
  const consequence=lost?(' '+lost+' '+(lost===1?'life lost':'lives lost')+' due to '+cause+'.'):' No lives lost during this event.';
  events.push({choice:option[0],effect:option[2]+cascade+consequence,change:option[2],cascade:cascade.trim(),cause,risk,stats:[...stats],population:alive,lost});
 }
 const complete=history.length===world.steps.length;
 const score=Math.round(alive/initialPopulation*1000)/10;
 const ending=alive===initialPopulation?'Everyone survived':score>=90?'Most survived':score>=70?'A difficult survival':alive===0?'No survivors':'Devastating losses';
 const population={initial:initialPopulation,alive,lost:initialPopulation-alive,percent:score};
 return {stats,events,population,complete,score,ending,next:complete?null:decisionFor(world,history,stats)};
}
export function validate(world){
 let paths=0; const endings=new Set(); const scores=new Set();
 function visit(h){const s=play(world,h);if(s.complete){paths++;endings.add(s.ending);scores.add(s.score);return;}if(s.next[2].length!==3)throw Error('Expected three choices');for(let c=0;c<3;c++)visit([...h,c]);}
 visit([]);if(world.id!=='harvest'&&paths<500)throw Error('Too few paths');return {id:world.id,paths,endings:[...endings],scores:scores.size};
}
