// Scene geography and response types; unreleased decision text stays server-side.
export const EXPEDITIONS = {
  "ember": {
    "shape": "volcano",
    "sky": 12821402,
    "ground": 6449499,
    "accent": 3618360,
    "water": 4815748,
    "road": 7037526,
    "seed": 104,
    "weather": "ash",
    "sites": [
      {
        "id": "observatory",
        "name": "Volcano observatory",
        "x": -12,
        "z": -23,
        "landmark": "observatory",
        "note": "Warnings reduce exposure; monitoring supports later evacuation."
      },
      {
        "id": "orchard",
        "name": "Southern orchard",
        "x": -26,
        "z": 13,
        "landmark": "farm",
        "note": "Covering food protects reserves; continuing harvest exposes workers."
      },
      {
        "id": "port",
        "name": "Western harbor",
        "x": -33,
        "z": 4,
        "landmark": "harbor",
        "note": "Taking vulnerable people first leaves cargo behind."
      },
      {
        "id": "village",
        "name": "Hillside village",
        "x": 18,
        "z": 20,
        "landmark": "housing",
        "note": "Moving people protects lives; repairing roads supports later evacuation."
      },
      {
        "id": "substation",
        "name": "Power substation",
        "x": 27,
        "z": -7,
        "landmark": "power",
        "note": "Restarting the whole grid risks overloading damaged equipment."
      },
      {
        "id": "clinic",
        "name": "Island clinic",
        "x": 7,
        "z": 26,
        "landmark": "clinic",
        "note": "Triage reaches more people but uses medical stock."
      },
      {
        "id": "ridge",
        "name": "Ridge road",
        "x": 18,
        "z": -24,
        "landmark": "tower",
        "note": "A detour is slower; a repair requires crews and materials."
      },
      {
        "id": "waterworks",
        "name": "Freshwater works",
        "x": -7,
        "z": 30,
        "landmark": "water",
        "note": "Isolation preserves clean reserves; treatment costs equipment."
      },
      {
        "id": "school",
        "name": "School refuge",
        "x": 29,
        "z": 22,
        "landmark": "shelter",
        "note": "Keep refuge air clean and prevent overcrowding."
      },
      {
        "id": "assembly",
        "name": "Coastal assembly area",
        "x": -19,
        "z": 30,
        "landmark": "depot",
        "note": "Evacuation, lifelines and provisions remain necessary."
      }
    ],
    "effects": [
      [
        {
          "id": "ember-0-0",
          "kind": "signal",
          "site": "observatory"
        },
        {
          "id": "ember-0-1",
          "kind": "repair",
          "site": "observatory"
        },
        {
          "id": "ember-0-2",
          "kind": "supply",
          "site": "observatory"
        }
      ],
      [
        {
          "id": "ember-1-0",
          "kind": "water",
          "site": "orchard"
        },
        {
          "id": "ember-1-1",
          "kind": "supply",
          "site": "orchard"
        },
        {
          "id": "ember-1-2",
          "kind": "hazard",
          "site": "orchard"
        }
      ],
      [
        {
          "id": "ember-2-0",
          "kind": "evacuate",
          "site": "port"
        },
        {
          "id": "ember-2-1",
          "kind": "repair",
          "site": "port"
        },
        {
          "id": "ember-2-2",
          "kind": "transport",
          "site": "port"
        }
      ],
      [
        {
          "id": "ember-3-0",
          "kind": "evacuate",
          "site": "village"
        },
        {
          "id": "ember-3-1",
          "kind": "route",
          "site": "village"
        },
        {
          "id": "ember-3-2",
          "kind": "barrier",
          "site": "village"
        }
      ],
      [
        {
          "id": "ember-4-0",
          "kind": "power",
          "site": "substation"
        },
        {
          "id": "ember-4-1",
          "kind": "repair",
          "site": "substation"
        },
        {
          "id": "ember-4-2",
          "kind": "hazard",
          "site": "substation"
        }
      ],
      [
        {
          "id": "ember-5-0",
          "kind": "medical",
          "site": "clinic"
        },
        {
          "id": "ember-5-1",
          "kind": "shelter",
          "site": "clinic"
        },
        {
          "id": "ember-5-2",
          "kind": "supply",
          "site": "clinic"
        }
      ],
      [
        {
          "id": "ember-6-0",
          "kind": "route",
          "site": "ridge"
        },
        {
          "id": "ember-6-1",
          "kind": "repair",
          "site": "ridge"
        },
        {
          "id": "ember-6-2",
          "kind": "signal",
          "site": "ridge"
        }
      ],
      [
        {
          "id": "ember-7-0",
          "kind": "barrier",
          "site": "waterworks"
        },
        {
          "id": "ember-7-1",
          "kind": "water",
          "site": "waterworks"
        },
        {
          "id": "ember-7-2",
          "kind": "supply",
          "site": "waterworks"
        }
      ],
      [
        {
          "id": "ember-8-0",
          "kind": "shelter",
          "site": "school"
        },
        {
          "id": "ember-8-1",
          "kind": "evacuate",
          "site": "school"
        },
        {
          "id": "ember-8-2",
          "kind": "repair",
          "site": "school"
        }
      ],
      [
        {
          "id": "ember-9-0",
          "kind": "evacuate",
          "site": "assembly"
        },
        {
          "id": "ember-9-1",
          "kind": "repair",
          "site": "assembly"
        },
        {
          "id": "ember-9-2",
          "kind": "supply",
          "site": "assembly"
        }
      ]
    ]
  },
  "white": {
    "shape": "polar",
    "sky": 12111322,
    "ground": 14477805,
    "accent": 9614535,
    "water": 4617615,
    "road": 10137012,
    "seed": 207,
    "weather": "snow",
    "sites": [
      {
        "id": "weather",
        "name": "Weather mast",
        "x": -24,
        "z": -19,
        "landmark": "tower",
        "note": "Advance preparation consumes supplies but reduces exposure."
      },
      {
        "id": "power",
        "name": "Generator yard",
        "x": 5,
        "z": -26,
        "landmark": "power",
        "note": "Rationing protects the grid but leaves rooms cold."
      },
      {
        "id": "ice",
        "name": "Ice crossing",
        "x": -31,
        "z": 9,
        "landmark": "crossing",
        "note": "A new route takes time; stranded teams need warmth."
      },
      {
        "id": "stores",
        "name": "Fuel and food stores",
        "x": 23,
        "z": 10,
        "landmark": "depot",
        "note": "Clear the access road or draw down existing supplies."
      },
      {
        "id": "habitat",
        "name": "Main habitat",
        "x": 12,
        "z": 6,
        "landmark": "module",
        "note": "Repair takes power; relocation reduces exposure."
      },
      {
        "id": "relay",
        "name": "Communications ridge",
        "x": -19,
        "z": -31,
        "landmark": "observatory",
        "note": "A backup link uses battery power; repair crews need shelter."
      },
      {
        "id": "clinic",
        "name": "Polar infirmary",
        "x": 29,
        "z": -11,
        "landmark": "clinic",
        "note": "A treatment station costs equipment; reserves can be moved."
      },
      {
        "id": "water",
        "name": "Meltwater plant",
        "x": -10,
        "z": 18,
        "landmark": "water",
        "note": "Restoring water requires heat and functioning equipment."
      },
      {
        "id": "runway",
        "name": "Snow-covered runway",
        "x": 4,
        "z": 33,
        "landmark": "runway",
        "note": "A clear runway, landing signals and ground rescue are alternatives."
      },
      {
        "id": "shelter",
        "name": "Southern refuge",
        "x": 31,
        "z": 27,
        "landmark": "shelter",
        "note": "Sustain residents until departure."
      }
    ],
    "effects": [
      [
        {
          "id": "white-0-0",
          "kind": "evacuate",
          "site": "weather"
        },
        {
          "id": "white-0-1",
          "kind": "signal",
          "site": "weather"
        },
        {
          "id": "white-0-2",
          "kind": "supply",
          "site": "weather"
        }
      ],
      [
        {
          "id": "white-1-0",
          "kind": "power",
          "site": "power"
        },
        {
          "id": "white-1-1",
          "kind": "shelter",
          "site": "power"
        },
        {
          "id": "white-1-2",
          "kind": "repair",
          "site": "power"
        }
      ],
      [
        {
          "id": "white-2-0",
          "kind": "route",
          "site": "ice"
        },
        {
          "id": "white-2-1",
          "kind": "evacuate",
          "site": "ice"
        },
        {
          "id": "white-2-2",
          "kind": "shelter",
          "site": "ice"
        }
      ],
      [
        {
          "id": "white-3-0",
          "kind": "route",
          "site": "stores"
        },
        {
          "id": "white-3-1",
          "kind": "supply",
          "site": "stores"
        },
        {
          "id": "white-3-2",
          "kind": "medical",
          "site": "stores"
        }
      ],
      [
        {
          "id": "white-4-0",
          "kind": "repair",
          "site": "habitat"
        },
        {
          "id": "white-4-1",
          "kind": "evacuate",
          "site": "habitat"
        },
        {
          "id": "white-4-2",
          "kind": "power",
          "site": "habitat"
        }
      ],
      [
        {
          "id": "white-5-0",
          "kind": "signal",
          "site": "relay"
        },
        {
          "id": "white-5-1",
          "kind": "repair",
          "site": "relay"
        },
        {
          "id": "white-5-2",
          "kind": "barrier",
          "site": "relay"
        }
      ],
      [
        {
          "id": "white-6-0",
          "kind": "medical",
          "site": "clinic"
        },
        {
          "id": "white-6-1",
          "kind": "supply",
          "site": "clinic"
        },
        {
          "id": "white-6-2",
          "kind": "shelter",
          "site": "clinic"
        }
      ],
      [
        {
          "id": "white-7-0",
          "kind": "water",
          "site": "water"
        },
        {
          "id": "white-7-1",
          "kind": "supply",
          "site": "water"
        },
        {
          "id": "white-7-2",
          "kind": "repair",
          "site": "water"
        }
      ],
      [
        {
          "id": "white-8-0",
          "kind": "route",
          "site": "runway"
        },
        {
          "id": "white-8-1",
          "kind": "signal",
          "site": "runway"
        },
        {
          "id": "white-8-2",
          "kind": "evacuate",
          "site": "runway"
        }
      ],
      [
        {
          "id": "white-9-0",
          "kind": "shelter",
          "site": "shelter"
        },
        {
          "id": "white-9-1",
          "kind": "power",
          "site": "shelter"
        },
        {
          "id": "white-9-2",
          "kind": "supply",
          "site": "shelter"
        }
      ]
    ]
  },
  "aquifer": {
    "shape": "desert",
    "sky": 14859151,
    "ground": 13082989,
    "accent": 10118987,
    "water": 4955290,
    "road": 11700826,
    "seed": 309,
    "weather": "dust",
    "sites": [
      {
        "id": "well",
        "name": "Deep well",
        "x": -25,
        "z": -19,
        "landmark": "water",
        "note": "Conservation preserves reserves; deeper pumping strains equipment."
      },
      {
        "id": "plaza",
        "name": "Central shade plaza",
        "x": 4,
        "z": 3,
        "landmark": "shelter",
        "note": "Shade is fast; active cooling requires power."
      },
      {
        "id": "canal",
        "name": "Old irrigation canal",
        "x": -19,
        "z": 16,
        "landmark": "water",
        "note": "Lining saves water; closing protects households but threatens food."
      },
      {
        "id": "market",
        "name": "Desert market",
        "x": 21,
        "z": 13,
        "landmark": "depot",
        "note": "Distribution maintains access but consumes reserves."
      },
      {
        "id": "hospital",
        "name": "City hospital",
        "x": 26,
        "z": -13,
        "landmark": "clinic",
        "note": "Prioritize patients, repair the system, or bring independent cooling."
      },
      {
        "id": "grid",
        "name": "Solar field",
        "x": 31,
        "z": -29,
        "landmark": "power",
        "note": "Cleaning requires water; batteries can bridge the gap."
      },
      {
        "id": "district",
        "name": "Outer housing district",
        "x": -27,
        "z": 27,
        "landmark": "housing",
        "note": "Tankers reach homes quickly; network repair provides longer relief."
      },
      {
        "id": "reservoir",
        "name": "Municipal reservoir",
        "x": 0,
        "z": -28,
        "landmark": "water",
        "note": "Limit withdrawal, connect storage or obtain deliveries."
      },
      {
        "id": "pass",
        "name": "Eastern canyon road",
        "x": 36,
        "z": 4,
        "landmark": "crossing",
        "note": "An alternate route costs fuel; protected staging saves exposure."
      },
      {
        "id": "hall",
        "name": "Civic emergency hall",
        "x": 6,
        "z": 27,
        "landmark": "observatory",
        "note": "Balance essential services and household water."
      }
    ],
    "effects": [
      [
        {
          "id": "aquifer-0-0",
          "kind": "water",
          "site": "well"
        },
        {
          "id": "aquifer-0-1",
          "kind": "repair",
          "site": "well"
        },
        {
          "id": "aquifer-0-2",
          "kind": "supply",
          "site": "well"
        }
      ],
      [
        {
          "id": "aquifer-1-0",
          "kind": "shelter",
          "site": "plaza"
        },
        {
          "id": "aquifer-1-1",
          "kind": "power",
          "site": "plaza"
        },
        {
          "id": "aquifer-1-2",
          "kind": "signal",
          "site": "plaza"
        }
      ],
      [
        {
          "id": "aquifer-2-0",
          "kind": "repair",
          "site": "canal"
        },
        {
          "id": "aquifer-2-1",
          "kind": "water",
          "site": "canal"
        },
        {
          "id": "aquifer-2-2",
          "kind": "route",
          "site": "canal"
        }
      ],
      [
        {
          "id": "aquifer-3-0",
          "kind": "supply",
          "site": "market"
        },
        {
          "id": "aquifer-3-1",
          "kind": "repair",
          "site": "market"
        },
        {
          "id": "aquifer-3-2",
          "kind": "transport",
          "site": "market"
        }
      ],
      [
        {
          "id": "aquifer-4-0",
          "kind": "medical",
          "site": "hospital"
        },
        {
          "id": "aquifer-4-1",
          "kind": "repair",
          "site": "hospital"
        },
        {
          "id": "aquifer-4-2",
          "kind": "evacuate",
          "site": "hospital"
        }
      ],
      [
        {
          "id": "aquifer-5-0",
          "kind": "power",
          "site": "grid"
        },
        {
          "id": "aquifer-5-1",
          "kind": "repair",
          "site": "grid"
        },
        {
          "id": "aquifer-5-2",
          "kind": "signal",
          "site": "grid"
        }
      ],
      [
        {
          "id": "aquifer-6-0",
          "kind": "water",
          "site": "district"
        },
        {
          "id": "aquifer-6-1",
          "kind": "repair",
          "site": "district"
        },
        {
          "id": "aquifer-6-2",
          "kind": "evacuate",
          "site": "district"
        }
      ],
      [
        {
          "id": "aquifer-7-0",
          "kind": "barrier",
          "site": "reservoir"
        },
        {
          "id": "aquifer-7-1",
          "kind": "water",
          "site": "reservoir"
        },
        {
          "id": "aquifer-7-2",
          "kind": "supply",
          "site": "reservoir"
        }
      ],
      [
        {
          "id": "aquifer-8-0",
          "kind": "route",
          "site": "pass"
        },
        {
          "id": "aquifer-8-1",
          "kind": "shelter",
          "site": "pass"
        },
        {
          "id": "aquifer-8-2",
          "kind": "evacuate",
          "site": "pass"
        }
      ],
      [
        {
          "id": "aquifer-9-0",
          "kind": "water",
          "site": "hall"
        },
        {
          "id": "aquifer-9-1",
          "kind": "repair",
          "site": "hall"
        },
        {
          "id": "aquifer-9-2",
          "kind": "supply",
          "site": "hall"
        }
      ]
    ]
  },
  "alpine": {
    "shape": "alpine",
    "sky": 12765388,
    "ground": 8558460,
    "accent": 10263712,
    "water": 7509412,
    "road": 7895920,
    "seed": 411,
    "weather": "snow",
    "sites": [
      {
        "id": "ridge",
        "name": "Avalanche watch ridge",
        "x": -18,
        "z": -26,
        "landmark": "observatory",
        "note": "Close exposed routes early or strengthen response."
      },
      {
        "id": "cable",
        "name": "Cable station",
        "x": -21,
        "z": -9,
        "landmark": "tower",
        "note": "A repair restores access; rescue teams can move people sooner."
      },
      {
        "id": "pass",
        "name": "Mountain pass",
        "x": 19,
        "z": -26,
        "landmark": "crossing",
        "note": "A short route is more exposed than the valley detour."
      },
      {
        "id": "village",
        "name": "Lower valley village",
        "x": 5,
        "z": 14,
        "landmark": "housing",
        "note": "Relocate residents or shelter in reinforced buildings."
      },
      {
        "id": "clinic",
        "name": "Valley medical post",
        "x": -5,
        "z": 25,
        "landmark": "clinic",
        "note": "Portable heat is quick; repairs restore reliability."
      },
      {
        "id": "hydro",
        "name": "Hydropower intake",
        "x": -26,
        "z": 20,
        "landmark": "power",
        "note": "Backup power buys time; clearing requires crews."
      },
      {
        "id": "depot",
        "name": "Mountain supply depot",
        "x": 25,
        "z": 12,
        "landmark": "depot",
        "note": "Deliver safely, distribute reserves or move people near supplies."
      },
      {
        "id": "forest",
        "name": "Protective forest",
        "x": -30,
        "z": -1,
        "landmark": "forest",
        "note": "Closure reduces exposure but delays deliveries."
      },
      {
        "id": "relay",
        "name": "Valley radio station",
        "x": 29,
        "z": -9,
        "landmark": "tower",
        "note": "Reliable communications and protected staging are essential."
      },
      {
        "id": "refuge",
        "name": "Central winter refuge",
        "x": 8,
        "z": 33,
        "landmark": "shelter",
        "note": "Keep residents safe and reopen essential routes."
      }
    ],
    "effects": [
      [
        {
          "id": "alpine-0-0",
          "kind": "barrier",
          "site": "ridge"
        },
        {
          "id": "alpine-0-1",
          "kind": "signal",
          "site": "ridge"
        },
        {
          "id": "alpine-0-2",
          "kind": "supply",
          "site": "ridge"
        }
      ],
      [
        {
          "id": "alpine-1-0",
          "kind": "evacuate",
          "site": "cable"
        },
        {
          "id": "alpine-1-1",
          "kind": "repair",
          "site": "cable"
        },
        {
          "id": "alpine-1-2",
          "kind": "shelter",
          "site": "cable"
        }
      ],
      [
        {
          "id": "alpine-2-0",
          "kind": "route",
          "site": "pass"
        },
        {
          "id": "alpine-2-1",
          "kind": "supply",
          "site": "pass"
        },
        {
          "id": "alpine-2-2",
          "kind": "hazard",
          "site": "pass"
        }
      ],
      [
        {
          "id": "alpine-3-0",
          "kind": "evacuate",
          "site": "village"
        },
        {
          "id": "alpine-3-1",
          "kind": "shelter",
          "site": "village"
        },
        {
          "id": "alpine-3-2",
          "kind": "route",
          "site": "village"
        }
      ],
      [
        {
          "id": "alpine-4-0",
          "kind": "medical",
          "site": "clinic"
        },
        {
          "id": "alpine-4-1",
          "kind": "repair",
          "site": "clinic"
        },
        {
          "id": "alpine-4-2",
          "kind": "evacuate",
          "site": "clinic"
        }
      ],
      [
        {
          "id": "alpine-5-0",
          "kind": "repair",
          "site": "hydro"
        },
        {
          "id": "alpine-5-1",
          "kind": "power",
          "site": "hydro"
        },
        {
          "id": "alpine-5-2",
          "kind": "shelter",
          "site": "hydro"
        }
      ],
      [
        {
          "id": "alpine-6-0",
          "kind": "route",
          "site": "depot"
        },
        {
          "id": "alpine-6-1",
          "kind": "supply",
          "site": "depot"
        },
        {
          "id": "alpine-6-2",
          "kind": "evacuate",
          "site": "depot"
        }
      ],
      [
        {
          "id": "alpine-7-0",
          "kind": "barrier",
          "site": "forest"
        },
        {
          "id": "alpine-7-1",
          "kind": "repair",
          "site": "forest"
        },
        {
          "id": "alpine-7-2",
          "kind": "route",
          "site": "forest"
        }
      ],
      [
        {
          "id": "alpine-8-0",
          "kind": "signal",
          "site": "relay"
        },
        {
          "id": "alpine-8-1",
          "kind": "shelter",
          "site": "relay"
        },
        {
          "id": "alpine-8-2",
          "kind": "supply",
          "site": "relay"
        }
      ],
      [
        {
          "id": "alpine-9-0",
          "kind": "shelter",
          "site": "refuge"
        },
        {
          "id": "alpine-9-1",
          "kind": "repair",
          "site": "refuge"
        },
        {
          "id": "alpine-9-2",
          "kind": "supply",
          "site": "refuge"
        }
      ]
    ]
  },
  "tide": {
    "shape": "islands",
    "sky": 9482172,
    "ground": 8691320,
    "accent": 13350025,
    "water": 4488078,
    "road": 10195582,
    "seed": 512,
    "weather": "rain",
    "sites": [
      {
        "id": "watch",
        "name": "Coastal weather tower",
        "x": -24,
        "z": -20,
        "landmark": "tower",
        "note": "Early warnings and refuge staging compete for resources."
      },
      {
        "id": "harbor",
        "name": "Western ferry terminal",
        "x": -29,
        "z": 3,
        "landmark": "harbor",
        "note": "Evacuate now or improve ferry reliability."
      },
      {
        "id": "dunes",
        "name": "Barrier dune",
        "x": -24,
        "z": 19,
        "landmark": "forest",
        "note": "A natural buffer spreads water; barriers protect narrow areas."
      },
      {
        "id": "bridge",
        "name": "Inter-island causeway",
        "x": 0,
        "z": 0,
        "landmark": "crossing",
        "note": "Closing it protects travelers but interrupts deliveries."
      },
      {
        "id": "hospital",
        "name": "Island hospital",
        "x": 19,
        "z": 10,
        "landmark": "clinic",
        "note": "Restore the pump or move patients before the storm peak."
      },
      {
        "id": "grid",
        "name": "Island microgrid",
        "x": 23,
        "z": -18,
        "landmark": "power",
        "note": "Protect critical circuits instead of risking damaged lines."
      },
      {
        "id": "village",
        "name": "Eastern island village",
        "x": 32,
        "z": 7,
        "landmark": "housing",
        "note": "Move residents to high ground or defend shelter access."
      },
      {
        "id": "water",
        "name": "Desalination plant",
        "x": 30,
        "z": 24,
        "landmark": "water",
        "note": "Protect clean tanks and restore independent treatment."
      },
      {
        "id": "depot",
        "name": "Inland relief depot",
        "x": -7,
        "z": 25,
        "landmark": "depot",
        "note": "Use safe routes instead of reopening damaged crossings."
      },
      {
        "id": "refuge",
        "name": "High-ground refuge",
        "x": 8,
        "z": -28,
        "landmark": "shelter",
        "note": "Maintain safe shelter until the sea recedes."
      }
    ],
    "effects": [
      [
        {
          "id": "tide-0-0",
          "kind": "signal",
          "site": "watch"
        },
        {
          "id": "tide-0-1",
          "kind": "supply",
          "site": "watch"
        },
        {
          "id": "tide-0-2",
          "kind": "repair",
          "site": "watch"
        }
      ],
      [
        {
          "id": "tide-1-0",
          "kind": "evacuate",
          "site": "harbor"
        },
        {
          "id": "tide-1-1",
          "kind": "repair",
          "site": "harbor"
        },
        {
          "id": "tide-1-2",
          "kind": "transport",
          "site": "harbor"
        }
      ],
      [
        {
          "id": "tide-2-0",
          "kind": "barrier",
          "site": "dunes"
        },
        {
          "id": "tide-2-1",
          "kind": "evacuate",
          "site": "dunes"
        },
        {
          "id": "tide-2-2",
          "kind": "water",
          "site": "dunes"
        }
      ],
      [
        {
          "id": "tide-3-0",
          "kind": "barrier",
          "site": "bridge"
        },
        {
          "id": "tide-3-1",
          "kind": "repair",
          "site": "bridge"
        },
        {
          "id": "tide-3-2",
          "kind": "transport",
          "site": "bridge"
        }
      ],
      [
        {
          "id": "tide-4-0",
          "kind": "medical",
          "site": "hospital"
        },
        {
          "id": "tide-4-1",
          "kind": "water",
          "site": "hospital"
        },
        {
          "id": "tide-4-2",
          "kind": "evacuate",
          "site": "hospital"
        }
      ],
      [
        {
          "id": "tide-5-0",
          "kind": "power",
          "site": "grid"
        },
        {
          "id": "tide-5-1",
          "kind": "repair",
          "site": "grid"
        },
        {
          "id": "tide-5-2",
          "kind": "hazard",
          "site": "grid"
        }
      ],
      [
        {
          "id": "tide-6-0",
          "kind": "evacuate",
          "site": "village"
        },
        {
          "id": "tide-6-1",
          "kind": "route",
          "site": "village"
        },
        {
          "id": "tide-6-2",
          "kind": "shelter",
          "site": "village"
        }
      ],
      [
        {
          "id": "tide-7-0",
          "kind": "barrier",
          "site": "water"
        },
        {
          "id": "tide-7-1",
          "kind": "water",
          "site": "water"
        },
        {
          "id": "tide-7-2",
          "kind": "supply",
          "site": "water"
        }
      ],
      [
        {
          "id": "tide-8-0",
          "kind": "transport",
          "site": "depot"
        },
        {
          "id": "tide-8-1",
          "kind": "repair",
          "site": "depot"
        },
        {
          "id": "tide-8-2",
          "kind": "supply",
          "site": "depot"
        }
      ],
      [
        {
          "id": "tide-9-0",
          "kind": "shelter",
          "site": "refuge"
        },
        {
          "id": "tide-9-1",
          "kind": "repair",
          "site": "refuge"
        },
        {
          "id": "tide-9-2",
          "kind": "supply",
          "site": "refuge"
        }
      ]
    ]
  },
  "divide": {
    "shape": "forest",
    "sky": 13940641,
    "ground": 6454869,
    "accent": 9139547,
    "water": 7313561,
    "road": 10193777,
    "seed": 613,
    "weather": "ash",
    "sites": [
      {
        "id": "watch",
        "name": "Fire lookout",
        "x": -29,
        "z": -24,
        "landmark": "tower",
        "note": "Early warnings and resource staging reduce later exposure."
      },
      {
        "id": "clearing",
        "name": "Western forest clearing",
        "x": -22,
        "z": 7,
        "landmark": "forest",
        "note": "Residents can relocate while teams protect access."
      },
      {
        "id": "road",
        "name": "Ridge road",
        "x": 5,
        "z": -29,
        "landmark": "crossing",
        "note": "Close unsafe routes or mark a protected alternative."
      },
      {
        "id": "homes",
        "name": "Woodland neighborhood",
        "x": 23,
        "z": 6,
        "landmark": "housing",
        "note": "Prioritize evacuation, refuge space or emergency access."
      },
      {
        "id": "water",
        "name": "Emergency water reservoir",
        "x": -8,
        "z": 24,
        "landmark": "water",
        "note": "Independent power or stored water can sustain services."
      },
      {
        "id": "clinic",
        "name": "Regional clinic",
        "x": 28,
        "z": -13,
        "landmark": "clinic",
        "note": "Additional filtration and patient transfers reduce exposure."
      },
      {
        "id": "grid",
        "name": "Utility substation",
        "x": -12,
        "z": -17,
        "landmark": "power",
        "note": "Isolate damaged circuits and protect shelters."
      },
      {
        "id": "depot",
        "name": "Valley relief depot",
        "x": 10,
        "z": 19,
        "landmark": "depot",
        "note": "Alternate access or local distribution can keep people supplied."
      },
      {
        "id": "assembly",
        "name": "Southern evacuation field",
        "x": -27,
        "z": 30,
        "landmark": "runway",
        "note": "Coordinate evacuation and protect vulnerable residents."
      },
      {
        "id": "hall",
        "name": "Town emergency center",
        "x": 24,
        "z": 29,
        "landmark": "observatory",
        "note": "Do not expose survivors during recovery."
      }
    ],
    "effects": [
      [
        {
          "id": "divide-0-0",
          "kind": "signal",
          "site": "watch"
        },
        {
          "id": "divide-0-1",
          "kind": "repair",
          "site": "watch"
        },
        {
          "id": "divide-0-2",
          "kind": "supply",
          "site": "watch"
        }
      ],
      [
        {
          "id": "divide-1-0",
          "kind": "evacuate",
          "site": "clearing"
        },
        {
          "id": "divide-1-1",
          "kind": "route",
          "site": "clearing"
        },
        {
          "id": "divide-1-2",
          "kind": "shelter",
          "site": "clearing"
        }
      ],
      [
        {
          "id": "divide-2-0",
          "kind": "barrier",
          "site": "road"
        },
        {
          "id": "divide-2-1",
          "kind": "route",
          "site": "road"
        },
        {
          "id": "divide-2-2",
          "kind": "supply",
          "site": "road"
        }
      ],
      [
        {
          "id": "divide-3-0",
          "kind": "evacuate",
          "site": "homes"
        },
        {
          "id": "divide-3-1",
          "kind": "shelter",
          "site": "homes"
        },
        {
          "id": "divide-3-2",
          "kind": "route",
          "site": "homes"
        }
      ],
      [
        {
          "id": "divide-4-0",
          "kind": "power",
          "site": "water"
        },
        {
          "id": "divide-4-1",
          "kind": "water",
          "site": "water"
        },
        {
          "id": "divide-4-2",
          "kind": "repair",
          "site": "water"
        }
      ],
      [
        {
          "id": "divide-5-0",
          "kind": "medical",
          "site": "clinic"
        },
        {
          "id": "divide-5-1",
          "kind": "evacuate",
          "site": "clinic"
        },
        {
          "id": "divide-5-2",
          "kind": "supply",
          "site": "clinic"
        }
      ],
      [
        {
          "id": "divide-6-0",
          "kind": "power",
          "site": "grid"
        },
        {
          "id": "divide-6-1",
          "kind": "repair",
          "site": "grid"
        },
        {
          "id": "divide-6-2",
          "kind": "signal",
          "site": "grid"
        }
      ],
      [
        {
          "id": "divide-7-0",
          "kind": "route",
          "site": "depot"
        },
        {
          "id": "divide-7-1",
          "kind": "supply",
          "site": "depot"
        },
        {
          "id": "divide-7-2",
          "kind": "evacuate",
          "site": "depot"
        }
      ],
      [
        {
          "id": "divide-8-0",
          "kind": "evacuate",
          "site": "assembly"
        },
        {
          "id": "divide-8-1",
          "kind": "shelter",
          "site": "assembly"
        },
        {
          "id": "divide-8-2",
          "kind": "transport",
          "site": "assembly"
        }
      ],
      [
        {
          "id": "divide-9-0",
          "kind": "barrier",
          "site": "hall"
        },
        {
          "id": "divide-9-1",
          "kind": "repair",
          "site": "hall"
        },
        {
          "id": "divide-9-2",
          "kind": "supply",
          "site": "hall"
        }
      ]
    ]
  },
  "below": {
    "shape": "cavern",
    "sky": 3423565,
    "ground": 6578540,
    "accent": 4605266,
    "water": 5666698,
    "road": 8749707,
    "seed": 714,
    "weather": "dust",
    "sites": [
      {
        "id": "sensor",
        "name": "Seismic station",
        "x": -29,
        "z": -22,
        "landmark": "observatory",
        "note": "Warnings and structural inspections protect residents in different ways."
      },
      {
        "id": "vent",
        "name": "Ventilation gallery",
        "x": 5,
        "z": -27,
        "landmark": "tower",
        "note": "Backup fans consume power; consolidation reduces demand."
      },
      {
        "id": "tunnel",
        "name": "Collapsed transport tunnel",
        "x": -23,
        "z": 4,
        "landmark": "crossing",
        "note": "A protected bypass is slower than an unstable clearance."
      },
      {
        "id": "power",
        "name": "Underground power plant",
        "x": 27,
        "z": -17,
        "landmark": "power",
        "note": "Protect critical circuits before restoring the full grid."
      },
      {
        "id": "clinic",
        "name": "Cavern medical center",
        "x": 24,
        "z": 8,
        "landmark": "clinic",
        "note": "Triage and resupply depend on safe access."
      },
      {
        "id": "water",
        "name": "Underground cistern",
        "x": -8,
        "z": 22,
        "landmark": "water",
        "note": "Isolate contamination or restore independent water."
      },
      {
        "id": "residence",
        "name": "Residential chamber",
        "x": -28,
        "z": 25,
        "landmark": "housing",
        "note": "Relocate residents or stabilize the chamber."
      },
      {
        "id": "relay",
        "name": "Emergency surface relay",
        "x": 31,
        "z": 26,
        "landmark": "tower",
        "note": "Restore communications or prepare a protected exit."
      },
      {
        "id": "shaft",
        "name": "Surface escape shaft",
        "x": 0,
        "z": 32,
        "landmark": "observatory",
        "note": "Move vulnerable groups or improve lift capacity."
      },
      {
        "id": "hall",
        "name": "Central refuge chamber",
        "x": 2,
        "z": 4,
        "landmark": "module",
        "note": "Keep critical services stable until everyone is safe."
      }
    ],
    "effects": [
      [
        {
          "id": "below-0-0",
          "kind": "evacuate",
          "site": "sensor"
        },
        {
          "id": "below-0-1",
          "kind": "repair",
          "site": "sensor"
        },
        {
          "id": "below-0-2",
          "kind": "supply",
          "site": "sensor"
        }
      ],
      [
        {
          "id": "below-1-0",
          "kind": "power",
          "site": "vent"
        },
        {
          "id": "below-1-1",
          "kind": "evacuate",
          "site": "vent"
        },
        {
          "id": "below-1-2",
          "kind": "repair",
          "site": "vent"
        }
      ],
      [
        {
          "id": "below-2-0",
          "kind": "route",
          "site": "tunnel"
        },
        {
          "id": "below-2-1",
          "kind": "shelter",
          "site": "tunnel"
        },
        {
          "id": "below-2-2",
          "kind": "hazard",
          "site": "tunnel"
        }
      ],
      [
        {
          "id": "below-3-0",
          "kind": "power",
          "site": "power"
        },
        {
          "id": "below-3-1",
          "kind": "repair",
          "site": "power"
        },
        {
          "id": "below-3-2",
          "kind": "shelter",
          "site": "power"
        }
      ],
      [
        {
          "id": "below-4-0",
          "kind": "medical",
          "site": "clinic"
        },
        {
          "id": "below-4-1",
          "kind": "supply",
          "site": "clinic"
        },
        {
          "id": "below-4-2",
          "kind": "evacuate",
          "site": "clinic"
        }
      ],
      [
        {
          "id": "below-5-0",
          "kind": "barrier",
          "site": "water"
        },
        {
          "id": "below-5-1",
          "kind": "water",
          "site": "water"
        },
        {
          "id": "below-5-2",
          "kind": "supply",
          "site": "water"
        }
      ],
      [
        {
          "id": "below-6-0",
          "kind": "evacuate",
          "site": "residence"
        },
        {
          "id": "below-6-1",
          "kind": "repair",
          "site": "residence"
        },
        {
          "id": "below-6-2",
          "kind": "shelter",
          "site": "residence"
        }
      ],
      [
        {
          "id": "below-7-0",
          "kind": "signal",
          "site": "relay"
        },
        {
          "id": "below-7-1",
          "kind": "route",
          "site": "relay"
        },
        {
          "id": "below-7-2",
          "kind": "supply",
          "site": "relay"
        }
      ],
      [
        {
          "id": "below-8-0",
          "kind": "evacuate",
          "site": "shaft"
        },
        {
          "id": "below-8-1",
          "kind": "repair",
          "site": "shaft"
        },
        {
          "id": "below-8-2",
          "kind": "shelter",
          "site": "shaft"
        }
      ],
      [
        {
          "id": "below-9-0",
          "kind": "evacuate",
          "site": "hall"
        },
        {
          "id": "below-9-1",
          "kind": "power",
          "site": "hall"
        },
        {
          "id": "below-9-2",
          "kind": "supply",
          "site": "hall"
        }
      ]
    ]
  }
};
const mix=(a,b,t)=>a+(b-a)*t;
function noise(x,z,seed){return Math.sin(x*.19+seed*.07)*Math.cos(z*.16-seed*.11)+.45*Math.sin(x*.47+z*.31+seed);}
export function terrainHeight(theme,x,z){
 const s=EXPEDITIONS[theme];if(!s)return 0;
 const r=Math.hypot(x,z),n=noise(x,z,s.seed);let h;
 switch(s.shape){
  case 'volcano': {const d=Math.hypot(x+1,z+13);h=2+24*Math.exp(-d*d/260)-5*Math.exp(-d*d/18)+(44-r)*.22+n*.75;break;}
  case 'polar': h=1.1+3*Math.sin((x+z)*.055)**2+8*Math.exp(-((x+32)**2+(z+29)**2)/160)+n*.48;break;
  case 'desert': h=2.4+4*Math.sin((x+z*.4)*.09)**2+13*Math.exp(-((x-43)**2+(z+12)**2)/190)+n*.65;break;
  case 'alpine': h=1.3+Math.max(0,Math.abs(x+Math.sin(z*.06)*5)-17)*.6+9*Math.exp(-((x-26)**2+(z+38)**2)/220)+n*.65;break;
  case 'islands': {const a=4.5-Math.hypot(x+23,z-2)*.18,b=4.6-Math.hypot(x-23,z-2)*.18,c=3.4-Math.hypot(x-6,z+27)*.23;h=Math.max(a,b,c)-.3+n*.22;break;}
  case 'forest': h=2+5*Math.sin((x-z)*.055)**2+8*Math.exp(-((x+32)**2+(z+29)**2)/230)+n*.85;break;
  case 'cavern': h=1+Math.max(0,r-38)*.6+2*Math.sin(x*.07)*Math.sin(z*.08)+n*.35;break;
  default:h=1+n*.4;
 }
 let best=Infinity,site=null;
 for(const p of s.sites){const d=Math.hypot(x-p.x,z-p.z);if(d<best){best=d;site=p;}}
 if(best<5.5&&site){const target=s.shape==='alpine'?2.6+Math.max(0,Math.abs(site.x)-17)*.45:s.shape==='volcano'?3+16*Math.exp(-((site.x+1)**2+(site.z+13)**2)/320):s.shape==='islands'?2.7:s.shape==='desert'?3.2:s.shape==='polar'?2.2:s.shape==='forest'?3.4:2;const t=Math.max(0,Math.min(1,(5.5-best)/2.4));h=mix(h,target,t*t*(3-2*t));}
 return h;
}
export function scenePlaces(theme){const s=EXPEDITIONS[theme];return s?s.sites.map(p=>({id:p.id,name:p.name,pos:[p.x,terrainHeight(theme,p.x,p.z)+1.5,p.z],note:p.note})):[];}
