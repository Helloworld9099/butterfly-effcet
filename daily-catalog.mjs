// Authored, non-repeating daily editions. Server-only.
export const DAILY_CATALOG = [
  {
    "day": "2026-12-15",
    "id": "ember",
    "theme": "ember",
    "title": "Ember Island",
    "intro": "An island settlement sits beneath an awakening volcano. Keep its residents alive as ash and tremors reshape their home.",
    "population": 1800,
    "initial": [
      65,
      70,
      70
    ],
    "stats": [
      "Shelter",
      "Infrastructure",
      "Supplies"
    ],
    "rulesVersion": 3,
    "steps": [
      [
        "The instruments detect accelerating tremors.",
        "Warnings reduce exposure; monitoring supports later evacuation.",
        [
          [
            "Issue an island-wide evacuation warning",
            [
              20,
              -5,
              -9
            ],
            "Sirens warn the settlements."
          ],
          [
            "Reinforce the observatory",
            [
              2,
              18,
              -6
            ],
            "Monitoring survives stronger tremors."
          ],
          [
            "Stock village emergency shelters",
            [
              8,
              -4,
              15
            ],
            "Supplies reach refuges before roads fail."
          ]
        ]
      ],
      [
        "Ash begins settling over food production.",
        "Covering food protects reserves; continuing harvest exposes workers.",
        [
          [
            "Cover food stores and cisterns",
            [
              12,
              -4,
              10
            ],
            "Clean provisions remain protected."
          ],
          [
            "Move the harvest to town",
            [
              5,
              -8,
              20
            ],
            "The harvest reaches protected warehouses."
          ],
          [
            "Keep workers harvesting",
            [
              -10,
              5,
              16
            ],
            "Workers remain exposed to ash."
          ]
        ]
      ],
      [
        "A ferry is available before the sea turns rough.",
        "Taking vulnerable people first leaves cargo behind.",
        [
          [
            "Evacuate vulnerable residents first",
            [
              20,
              -6,
              -12
            ],
            "The ferry carries residents to safety."
          ],
          [
            "Load fuel and repair the ferry",
            [
              2,
              14,
              8
            ],
            "Fuel and repairs improve later sailings."
          ],
          [
            "Reserve the ferry for a mass departure",
            [
              7,
              6,
              -5
            ],
            "The ferry waits for a larger departure."
          ]
        ]
      ],
      [
        "A fissure opens above the village.",
        "Moving people protects lives; repairing roads supports later evacuation.",
        [
          [
            "Move families to the coast",
            [
              22,
              -8,
              -10
            ],
            "Families leave the threatened slope."
          ],
          [
            "Clear the evacuation road",
            [
              9,
              16,
              -8
            ],
            "Crews reopen the downhill route."
          ],
          [
            "Build a temporary exclusion barrier",
            [
              12,
              5,
              -5
            ],
            "Access to the fissure is restricted."
          ]
        ]
      ],
      [
        "A falling tree damages a power line.",
        "Restarting the whole grid risks overloading damaged equipment.",
        [
          [
            "Isolate the damaged circuit",
            [
              9,
              16,
              -5
            ],
            "Essential circuits stay operational."
          ],
          [
            "Distribute backup generators",
            [
              12,
              -4,
              -12
            ],
            "Shelters gain independent power."
          ],
          [
            "Restart the entire grid",
            [
              -8,
              20,
              -8
            ],
            "Power returns with damaged equipment still connected."
          ]
        ]
      ],
      [
        "The clinic runs short of masks and clean air.",
        "Triage reaches more people but uses medical stock.",
        [
          [
            "Distribute masks and clean-air kits",
            [
              18,
              -3,
              -8
            ],
            "Respiratory protection reaches families."
          ],
          [
            "Convert the school to a clean-air shelter",
            [
              15,
              8,
              -10
            ],
            "A filtered shelter opens."
          ],
          [
            "Import equipment by boat",
            [
              4,
              -5,
              19
            ],
            "Boats bring replacement supplies."
          ]
        ]
      ],
      [
        "Tremors crack the ridge road.",
        "A detour is slower; a repair requires crews and materials.",
        [
          [
            "Close the ridge and mark a detour",
            [
              17,
              -8,
              2
            ],
            "Traffic uses the lower road."
          ],
          [
            "Stabilize the cracked road",
            [
              8,
              20,
              -13
            ],
            "Engineers reinforce pavement."
          ],
          [
            "Stage evacuation teams at the junction",
            [
              13,
              4,
              -6
            ],
            "Teams prepare to move stranded residents."
          ]
        ]
      ],
      [
        "Ash contaminates the treatment intake.",
        "Isolation preserves clean reserves; treatment costs equipment.",
        [
          [
            "Seal the contaminated intake",
            [
              16,
              -8,
              -4
            ],
            "The unsafe intake is isolated."
          ],
          [
            "Install portable water treatment",
            [
              13,
              10,
              -10
            ],
            "Filtration restores safe water."
          ],
          [
            "Bring tanker supplies inland",
            [
              7,
              -4,
              20
            ],
            "Tankers replenish local reserves."
          ]
        ]
      ],
      [
        "A major eruption sends ash over the island.",
        "Keep refuge air clean and prevent overcrowding.",
        [
          [
            "Expand the protected refuge",
            [
              20,
              -3,
              -10
            ],
            "Additional shelter space opens."
          ],
          [
            "Move overflow residents to the harbor",
            [
              18,
              -10,
              -6
            ],
            "A second refuge reduces crowding."
          ],
          [
            "Reinforce air and water systems",
            [
              11,
              13,
              -8
            ],
            "Refuge lifelines stabilize."
          ]
        ]
      ],
      [
        "The eruption wanes; final ferries approach.",
        "Evacuation, lifelines and provisions remain necessary.",
        [
          [
            "Complete the evacuation",
            [
              18,
              -8,
              -8
            ],
            "Ferries transfer exposed residents."
          ],
          [
            "Restore shelter lifelines",
            [
              13,
              15,
              -10
            ],
            "Essential services return."
          ],
          [
            "Establish a protected supply base",
            [
              9,
              3,
              19
            ],
            "Supplies support survivors."
          ]
        ]
      ]
    ],
    "hazards": [
      {
        "threshold": [
          60,
          55,
          45
        ],
        "cause": "initial tremors",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          60,
          55,
          55
        ],
        "cause": "ash and contaminated food",
        "exposure": [
          0,
          0,
          1
        ]
      },
      {
        "threshold": [
          65,
          55,
          50
        ],
        "cause": "harbor evacuation delays",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          70,
          60,
          48
        ],
        "cause": "fissure exposure",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          65,
          65,
          50
        ],
        "cause": "electrical failure",
        "exposure": [
          0,
          0,
          1
        ]
      },
      {
        "threshold": [
          70,
          55,
          60
        ],
        "cause": "respiratory emergencies",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          70,
          62,
          50
        ],
        "cause": "blocked emergency access",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          65,
          60,
          65
        ],
        "cause": "unsafe water",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          75,
          60,
          60
        ],
        "cause": "peak ashfall",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          70,
          60,
          58
        ],
        "cause": "final evacuation",
        "exposure": [
          0,
          0,
          0
        ]
      }
    ],
    "branchRules": [
      {
        "step": 5,
        "after": 0,
        "choice": 0,
        "question": "Early warnings bring residents to the clinic in time.",
        "clue": "Organized distribution now uses fewer resources.",
        "option": 0,
        "replacement": [
          "Distribute the prepared respiratory kits",
          [
            22,
            -3,
            -4
          ],
          "Prepared teams distribute protection before ash thickens."
        ]
      }
    ]
  },
  {
    "day": "2026-12-16",
    "id": "white",
    "theme": "white",
    "title": "White Horizon",
    "intro": "A polar research settlement loses contact during an extreme cold front. Keep residents warm, supplied and connected.",
    "population": 320,
    "initial": [
      68,
      72,
      65
    ],
    "stats": [
      "Warmth",
      "Systems",
      "Reserves"
    ],
    "rulesVersion": 3,
    "steps": [
      [
        "A severe cold front arrives ahead of schedule.",
        "Advance preparation consumes supplies but reduces exposure.",
        [
          [
            "Recall all field teams",
            [
              20,
              -4,
              -7
            ],
            "Field teams return to heated modules."
          ],
          [
            "Upgrade the forecast link",
            [
              5,
              19,
              -7
            ],
            "The mast transmits reliable warnings."
          ],
          [
            "Move fuel to insulated storage",
            [
              7,
              -3,
              16
            ],
            "Fuel is protected from freezing."
          ]
        ]
      ],
      [
        "A generator trips as demand spikes.",
        "Rationing protects the grid but leaves rooms cold.",
        [
          [
            "Start the reserve generator",
            [
              17,
              10,
              -13
            ],
            "Reserve heat returns."
          ],
          [
            "Consolidate occupied buildings",
            [
              20,
              -8,
              -7
            ],
            "Residents gather in heated modules."
          ],
          [
            "Repair the tripped generator",
            [
              8,
              20,
              -8
            ],
            "The primary generator is restored."
          ]
        ]
      ],
      [
        "A crack spreads across the ice crossing.",
        "A new route takes time; stranded teams need warmth.",
        [
          [
            "Mark a safe land detour",
            [
              15,
              7,
              -6
            ],
            "Flags guide teams around cracked ice."
          ],
          [
            "Send insulated rescue sleds",
            [
              19,
              -7,
              -9
            ],
            "Rescue teams collect researchers."
          ],
          [
            "Set up a heated field shelter",
            [
              15,
              2,
              -12
            ],
            "Teams receive temporary refuge."
          ]
        ]
      ],
      [
        "Food deliveries are trapped in drifting snow.",
        "Clear the access road or draw down existing supplies.",
        [
          [
            "Clear the supply access lane",
            [
              9,
              15,
              -7
            ],
            "Snow clearing reopens the depot."
          ],
          [
            "Move rations into the habitat",
            [
              13,
              -6,
              14
            ],
            "Rations reach residents."
          ],
          [
            "Use emergency reserves",
            [
              18,
              -3,
              -10
            ],
            "Emergency packs sustain the settlement."
          ]
        ]
      ],
      [
        "A heat pipe freezes in the habitat.",
        "Repair takes power; relocation reduces exposure.",
        [
          [
            "Replace the frozen heat pipe",
            [
              15,
              15,
              -11
            ],
            "The damaged pipe is replaced."
          ],
          [
            "Move residents to the insulated wing",
            [
              22,
              -7,
              -6
            ],
            "Residents move into warmer rooms."
          ],
          [
            "Install portable heaters",
            [
              17,
              -8,
              -8
            ],
            "Portable heaters maintain temperature."
          ]
        ]
      ],
      [
        "Ice breaks the satellite antenna.",
        "A backup link uses battery power; repair crews need shelter.",
        [
          [
            "Deploy the backup antenna",
            [
              7,
              19,
              -8
            ],
            "A portable antenna reconnects the settlement."
          ],
          [
            "Shelter the repair team and restore the mast",
            [
              15,
              12,
              -10
            ],
            "A protected crew restores the mast."
          ],
          [
            "Conserve power until wind eases",
            [
              12,
              -9,
              9
            ],
            "Reserves remain available while the link is down."
          ]
        ]
      ],
      [
        "Medical stocks drop as cold injuries increase.",
        "A treatment station costs equipment; reserves can be moved.",
        [
          [
            "Open a heated triage room",
            [
              20,
              5,
              -9
            ],
            "A second treatment room opens."
          ],
          [
            "Move medical reserves from the lab",
            [
              11,
              -5,
              18
            ],
            "Lab reserves replenish the clinic."
          ],
          [
            "Organize supervised rest shifts",
            [
              14,
              5,
              -4
            ],
            "Residents recover in warm spaces."
          ]
        ]
      ],
      [
        "The meltwater plant freezes.",
        "Restoring water requires heat and functioning equipment.",
        [
          [
            "Thaw the treatment plant",
            [
              12,
              17,
              -12
            ],
            "Clean water production resumes."
          ],
          [
            "Deliver stored drinking water",
            [
              14,
              -4,
              15
            ],
            "Insulated tanks supply residents."
          ],
          [
            "Move the plant to a heated module",
            [
              17,
              6,
              -9
            ],
            "The system is protected indoors."
          ]
        ]
      ],
      [
        "Weather briefly permits a rescue flight.",
        "A clear runway, landing signals and ground rescue are alternatives.",
        [
          [
            "Clear and mark the runway",
            [
              13,
              18,
              -12
            ],
            "The landing strip becomes usable."
          ],
          [
            "Light the emergency approach",
            [
              12,
              13,
              -7
            ],
            "Lights guide aircraft."
          ],
          [
            "Stage a ground rescue convoy",
            [
              20,
              -8,
              -9
            ],
            "A convoy prepares to move residents."
          ]
        ]
      ],
      [
        "Temperatures fall again before rescue arrives.",
        "Sustain residents until departure.",
        [
          [
            "Consolidate everyone in the refuge",
            [
              22,
              -5,
              -10
            ],
            "Residents occupy heated rooms."
          ],
          [
            "Restore redundant heating",
            [
              15,
              18,
              -10
            ],
            "Backup heating protects against failure."
          ],
          [
            "Distribute remaining food and fuel",
            [
              13,
              4,
              19
            ],
            "Reserves reach residents."
          ]
        ]
      ]
    ],
    "hazards": [
      {
        "threshold": [
          60,
          55,
          50
        ],
        "cause": "early cold exposure",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          65,
          65,
          50
        ],
        "cause": "generator failure",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          65,
          60,
          48
        ],
        "cause": "ice crossing exposure",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          60,
          62,
          62
        ],
        "cause": "supply interruption",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          72,
          62,
          55
        ],
        "cause": "indoor heating loss",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          62,
          70,
          52
        ],
        "cause": "communications failure",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          72,
          58,
          62
        ],
        "cause": "untreated cold injuries",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          66,
          65,
          65
        ],
        "cause": "water and heat shortage",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          74,
          66,
          57
        ],
        "cause": "delayed rescue",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          74,
          66,
          65
        ],
        "cause": "final cold exposure",
        "exposure": [
          0,
          0,
          0
        ]
      }
    ],
    "branchRules": [
      {
        "step": 4,
        "after": 1,
        "choice": 1,
        "question": "The consolidated habitat loses one heat pipe.",
        "clue": "Fewer occupied modules make a focused repair effective.",
        "option": 0,
        "replacement": [
          "Repair the occupied heat loop",
          [
            21,
            17,
            -7
          ],
          "The consolidated heat loop returns to service."
        ]
      }
    ]
  },
  {
    "day": "2026-12-17",
    "id": "aquifer",
    "theme": "aquifer",
    "title": "The Dying Aquifer",
    "intro": "A desert city discovers its underground water supply is failing during a long heat wave. Protect the population without exhausting essential systems.",
    "population": 2400,
    "initial": [
      65,
      70,
      68
    ],
    "stats": [
      "Protection",
      "Water network",
      "Supplies"
    ],
    "rulesVersion": 3,
    "steps": [
      [
        "The city's largest well falls below normal output.",
        "Conservation preserves reserves; deeper pumping strains equipment.",
        [
          [
            "Introduce household conservation",
            [
              18,
              -6,
              10
            ],
            "Water demand falls across homes."
          ],
          [
            "Repair and deepen the intake",
            [
              7,
              18,
              -12
            ],
            "The well delivers more at higher cost."
          ],
          [
            "Purchase reserve water shipments",
            [
              10,
              -5,
              18
            ],
            "Tankers deliver reserve water."
          ]
        ]
      ],
      [
        "Temperatures rise above the emergency threshold.",
        "Shade is fast; active cooling requires power.",
        [
          [
            "Build shaded public refuges",
            [
              22,
              4,
              -10
            ],
            "Shade structures open."
          ],
          [
            "Power public cooling stations",
            [
              19,
              12,
              -13
            ],
            "Cooling stations operate during peak heat."
          ],
          [
            "Reschedule outdoor activity",
            [
              15,
              -5,
              7
            ],
            "Residents avoid the hottest hours."
          ]
        ]
      ],
      [
        "A canal leak drains irrigation reserves.",
        "Lining saves water; closing protects households but threatens food.",
        [
          [
            "Line the leaking canal",
            [
              9,
              20,
              -11
            ],
            "Channels carry water with less loss."
          ],
          [
            "Redirect water to households",
            [
              19,
              -8,
              -7
            ],
            "Household reserves recover."
          ],
          [
            "Install efficient field irrigation",
            [
              12,
              10,
              -8
            ],
            "Drip irrigation reduces demand."
          ]
        ]
      ],
      [
        "Food prices rise as farms lose production.",
        "Distribution maintains access but consumes reserves.",
        [
          [
            "Open emergency ration depots",
            [
              19,
              -4,
              13
            ],
            "Food reaches vulnerable families."
          ],
          [
            "Subsidize local growers",
            [
              8,
              12,
              -10
            ],
            "Growers maintain harvests."
          ],
          [
            "Coordinate external food deliveries",
            [
              11,
              -6,
              20
            ],
            "Deliveries replenish stores."
          ]
        ]
      ],
      [
        "The hospital cooling system fails.",
        "Prioritize patients, repair the system, or bring independent cooling.",
        [
          [
            "Install emergency cooling units",
            [
              22,
              5,
              -12
            ],
            "Independent cooling protects patients."
          ],
          [
            "Repair the cooling loop",
            [
              13,
              20,
              -10
            ],
            "Hospital cooling returns."
          ],
          [
            "Transfer patients to protected refuges",
            [
              21,
              -8,
              -8
            ],
            "Patients move to cooler rooms."
          ]
        ]
      ],
      [
        "Dust reduces solar output during peak heat.",
        "Cleaning requires water; batteries can bridge the gap.",
        [
          [
            "Clean only essential solar strings",
            [
              11,
              18,
              -6
            ],
            "Essential circuits recover."
          ],
          [
            "Dispatch reserve batteries",
            [
              18,
              -6,
              -10
            ],
            "Batteries power cooling and pumps."
          ],
          [
            "Shift nonessential electricity demand",
            [
              13,
              8,
              5
            ],
            "Demand shifts away from peak heat."
          ]
        ]
      ],
      [
        "Outer homes lose water pressure completely.",
        "Tankers reach homes quickly; network repair provides longer relief.",
        [
          [
            "Distribute water by tanker",
            [
              20,
              -3,
              10
            ],
            "Tankers reach disconnected homes."
          ],
          [
            "Replace the failed pressure line",
            [
              12,
              22,
              -12
            ],
            "The line is restored."
          ],
          [
            "Move vulnerable households to refuges",
            [
              23,
              -7,
              -8
            ],
            "Households relocate to protected areas."
          ]
        ]
      ],
      [
        "The reserve reservoir begins running low.",
        "Limit withdrawal, connect storage or obtain deliveries.",
        [
          [
            "Reserve water for essential needs",
            [
              19,
              -5,
              10
            ],
            "Essential uses receive priority."
          ],
          [
            "Connect a backup storage basin",
            [
              12,
              19,
              -10
            ],
            "An auxiliary basin joins the network."
          ],
          [
            "Arrange a regional supply convoy",
            [
              13,
              -7,
              22
            ],
            "A convoy delivers drinking water."
          ]
        ]
      ],
      [
        "A dust storm closes the delivery road.",
        "An alternate route costs fuel; protected staging saves exposure.",
        [
          [
            "Open the sheltered canyon detour",
            [
              13,
              15,
              -8
            ],
            "Deliveries travel on a protected route."
          ],
          [
            "Stage cargo in covered depots",
            [
              17,
              4,
              11
            ],
            "Supplies remain protected."
          ],
          [
            "Escort vulnerable passengers inland",
            [
              22,
              -8,
              -8
            ],
            "A convoy moves exposed residents."
          ]
        ]
      ],
      [
        "The heat breaks, but the aquifer has not recovered.",
        "Balance essential services and household water.",
        [
          [
            "Protect essential household allocations",
            [
              20,
              -5,
              12
            ],
            "Each district receives safe water."
          ],
          [
            "Restore the most reliable infrastructure",
            [
              13,
              21,
              -10
            ],
            "Reliable water infrastructure returns."
          ],
          [
            "Maintain regional supply contracts",
            [
              10,
              3,
              21
            ],
            "Supply arrangements stabilize reserves."
          ]
        ]
      ]
    ],
    "hazards": [
      {
        "threshold": [
          60,
          60,
          55
        ],
        "cause": "early shortages",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          72,
          60,
          50
        ],
        "cause": "heat exposure",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          62,
          68,
          60
        ],
        "cause": "irrigation loss",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          65,
          62,
          66
        ],
        "cause": "food insecurity",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          76,
          66,
          60
        ],
        "cause": "hospital heat emergencies",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          68,
          70,
          56
        ],
        "cause": "power interruptions",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          74,
          66,
          66
        ],
        "cause": "dehydration",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          70,
          70,
          70
        ],
        "cause": "critical water depletion",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          72,
          66,
          65
        ],
        "cause": "supply interruption",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          72,
          66,
          65
        ],
        "cause": "recovery water scarcity",
        "exposure": [
          0,
          0,
          0
        ]
      }
    ],
    "branchRules": [
      {
        "step": 6,
        "after": 0,
        "choice": 0,
        "question": "Conservation has preserved water for disconnected households.",
        "clue": "Earlier conservation makes tanker deliveries more effective.",
        "option": 0,
        "replacement": [
          "Deliver the conserved water to neighborhoods",
          [
            24,
            -2,
            14
          ],
          "Conserved water reaches disconnected homes."
        ]
      }
    ]
  },
  {
    "day": "2026-12-18",
    "id": "alpine",
    "theme": "alpine",
    "title": "Above the Treeline",
    "intro": "An alpine valley faces unstable snow, severed mountain roads and stranded villages. Protect its population through the winter emergency.",
    "population": 920,
    "initial": [
      67,
      68,
      70
    ],
    "stats": [
      "Shelter",
      "Access",
      "Supplies"
    ],
    "rulesVersion": 3,
    "steps": [
      [
        "Snow monitors detect a dangerous slab.",
        "Close exposed routes early or strengthen response.",
        [
          [
            "Close the exposed ski routes",
            [
              20,
              -9,
              4
            ],
            "Exposed trails close."
          ],
          [
            "Deploy snow monitoring teams",
            [
              11,
              16,
              -8
            ],
            "Monitoring improves route decisions."
          ],
          [
            "Stock lower-valley refuges",
            [
              13,
              -4,
              16
            ],
            "Refuges receive winter supplies."
          ]
        ]
      ],
      [
        "The cable lift stops during a gust.",
        "A repair restores access; rescue teams can move people sooner.",
        [
          [
            "Evacuate stranded passengers",
            [
              22,
              -6,
              -10
            ],
            "Rescuers bring passengers downhill."
          ],
          [
            "Repair the lift control system",
            [
              12,
              20,
              -9
            ],
            "Limited lift service resumes."
          ],
          [
            "Establish a warming station",
            [
              17,
              3,
              -9
            ],
            "Passengers receive a protected refuge."
          ]
        ]
      ],
      [
        "Snow blocks the only supply pass.",
        "A short route is more exposed than the valley detour.",
        [
          [
            "Clear the protected detour",
            [
              12,
              19,
              -10
            ],
            "The protected detour opens."
          ],
          [
            "Stage supplies before the blockage",
            [
              10,
              -5,
              20
            ],
            "Essential supplies accumulate."
          ],
          [
            "Attempt a rapid pass reopening",
            [
              -9,
              20,
              -5
            ],
            "An exposed road reopens before stabilization."
          ]
        ]
      ],
      [
        "Snow reaches the edge of the village.",
        "Relocate residents or shelter in reinforced buildings.",
        [
          [
            "Move residents to the valley center",
            [
              24,
              -8,
              -10
            ],
            "Families leave the runout zone."
          ],
          [
            "Reinforce protected village buildings",
            [
              18,
              10,
              -12
            ],
            "Buildings become refuges."
          ],
          [
            "Clear access for response crews",
            [
              12,
              18,
              -7
            ],
            "Crews gain a reliable approach."
          ]
        ]
      ],
      [
        "The medical post loses heating.",
        "Portable heat is quick; repairs restore reliability.",
        [
          [
            "Install portable medical heating",
            [
              21,
              4,
              -10
            ],
            "Medical rooms receive heat."
          ],
          [
            "Replace the failed heat loop",
            [
              14,
              20,
              -12
            ],
            "Heating returns."
          ],
          [
            "Transfer patients to the central refuge",
            [
              22,
              -7,
              -7
            ],
            "Patients reach protected rooms."
          ]
        ]
      ],
      [
        "Ice jams the hydropower intake.",
        "Backup power buys time; clearing requires crews.",
        [
          [
            "Clear and repair the intake",
            [
              11,
              21,
              -10
            ],
            "Hydropower returns."
          ],
          [
            "Install backup generators",
            [
              17,
              8,
              -12
            ],
            "Independent generation supports refuges."
          ],
          [
            "Consolidate electrical demand",
            [
              18,
              -5,
              8
            ],
            "Essential powered sites serve residents."
          ]
        ]
      ],
      [
        "Village food stores are running low.",
        "Deliver safely, distribute reserves or move people near supplies.",
        [
          [
            "Open protected supply lanes",
            [
              12,
              19,
              -9
            ],
            "Supplies move on marked lanes."
          ],
          [
            "Distribute depot reserves",
            [
              15,
              -4,
              17
            ],
            "Reserve provisions reach villagers."
          ],
          [
            "Move isolated families near the depot",
            [
              23,
              -8,
              -8
            ],
            "Families reach reliable provisions."
          ]
        ]
      ],
      [
        "A second slab threatens the lower road.",
        "Closure reduces exposure but delays deliveries.",
        [
          [
            "Close the threatened access road",
            [
              20,
              -8,
              -3
            ],
            "Travel stops beneath the unstable slope."
          ],
          [
            "Reinforce snow-retention structures",
            [
              13,
              16,
              -12
            ],
            "Retention structures protect the approach."
          ],
          [
            "Mark a route through protected forest",
            [
              17,
              8,
              -9
            ],
            "A protected foot route opens."
          ]
        ]
      ],
      [
        "Rescue teams cannot reach the upper slopes.",
        "Reliable communications and protected staging are essential.",
        [
          [
            "Restore the radio relay",
            [
              11,
              22,
              -8
            ],
            "Teams receive coordinates."
          ],
          [
            "Set up protected rescue staging",
            [
              20,
              5,
              -11
            ],
            "Crews stage near the safe route."
          ],
          [
            "Deliver emergency packs to trapped teams",
            [
              18,
              -4,
              15
            ],
            "Packs reach isolated people."
          ]
        ]
      ],
      [
        "The storm eases, but another cold night is coming.",
        "Keep residents safe and reopen essential routes.",
        [
          [
            "Shelter everyone through the night",
            [
              23,
              -5,
              -9
            ],
            "Residents remain protected."
          ],
          [
            "Repair the last essential access route",
            [
              14,
              20,
              -10
            ],
            "Emergency access becomes reliable."
          ],
          [
            "Distribute remaining winter reserves",
            [
              17,
              3,
              18
            ],
            "Supplies reach every shelter."
          ]
        ]
      ]
    ],
    "hazards": [
      {
        "threshold": [
          65,
          58,
          50
        ],
        "cause": "early avalanche exposure",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          70,
          65,
          50
        ],
        "cause": "stranded passengers",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          65,
          69,
          58
        ],
        "cause": "blocked access",
        "exposure": [
          0,
          0,
          1
        ]
      },
      {
        "threshold": [
          75,
          65,
          55
        ],
        "cause": "snow near homes",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          75,
          64,
          60
        ],
        "cause": "cold injuries",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          68,
          70,
          60
        ],
        "cause": "electricity loss",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          70,
          66,
          67
        ],
        "cause": "winter shortages",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          72,
          69,
          58
        ],
        "cause": "second avalanche",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          74,
          67,
          65
        ],
        "cause": "rescue delays",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          75,
          67,
          65
        ],
        "cause": "final cold exposure",
        "exposure": [
          0,
          0,
          0
        ]
      }
    ],
    "branchRules": [
      {
        "step": 3,
        "after": 0,
        "choice": 0,
        "question": "Early closures have cleared the village approach.",
        "clue": "An orderly evacuation now costs less.",
        "option": 0,
        "replacement": [
          "Evacuate on the cleared valley route",
          [
            27,
            -5,
            -6
          ],
          "An orderly evacuation moves the village out of danger."
        ]
      }
    ]
  },
  {
    "day": "2026-12-19",
    "id": "tide",
    "theme": "tide",
    "title": "The Last Tide",
    "intro": "A chain of coastal islands faces a cyclone. Protect residents from storm surge, isolation and failing lifelines.",
    "population": 1500,
    "initial": [
      70,
      72,
      72
    ],
    "stats": [
      "Protection",
      "Infrastructure",
      "Reserves"
    ],
    "rulesVersion": 3,
    "steps": [
      [
        "The cyclone turns toward the islands.",
        "Early warnings and refuge staging compete for resources.",
        [
          [
            "Activate coastal warning sirens",
            [
              21,
              -3,
              -6
            ],
            "Sirens alert the islands."
          ],
          [
            "Stock inland storm refuges",
            [
              13,
              -4,
              17
            ],
            "Refuges receive emergency stores."
          ],
          [
            "Reinforce communications links",
            [
              9,
              20,
              -9
            ],
            "Island warning links become reliable."
          ]
        ]
      ],
      [
        "Ferry crossings become rough.",
        "Evacuate now or improve ferry reliability.",
        [
          [
            "Move vulnerable residents inland",
            [
              23,
              -8,
              -8
            ],
            "Ferries transfer residents early."
          ],
          [
            "Secure boats and dock equipment",
            [
              13,
              16,
              -8
            ],
            "Dock equipment is reinforced."
          ],
          [
            "Load island emergency cargo",
            [
              9,
              -6,
              20
            ],
            "Cargo reaches isolated communities."
          ]
        ]
      ],
      [
        "The first waves damage the barrier dune.",
        "A natural buffer spreads water; barriers protect narrow areas.",
        [
          [
            "Reinforce the dune buffer",
            [
              19,
              10,
              -11
            ],
            "Sand and vegetation reinforce the dune."
          ],
          [
            "Move homes behind the dune to safety",
            [
              23,
              -7,
              -9
            ],
            "Residents leave exposed shores."
          ],
          [
            "Install temporary drainage pumps",
            [
              13,
              17,
              -11
            ],
            "Pumps clear trapped water."
          ]
        ]
      ],
      [
        "Waves wash across the causeway.",
        "Closing it protects travelers but interrupts deliveries.",
        [
          [
            "Close the causeway and organize safe crossings",
            [
              21,
              -8,
              -5
            ],
            "The dangerous crossing closes."
          ],
          [
            "Reinforce the protected section",
            [
              13,
              20,
              -12
            ],
            "Engineering crews protect the causeway."
          ],
          [
            "Establish a sheltered ferry alternative",
            [
              17,
              8,
              -10
            ],
            "A water route replaces the road."
          ]
        ]
      ],
      [
        "The hospital water pump fails.",
        "Restore the pump or move patients before the storm peak.",
        [
          [
            "Install independent medical water tanks",
            [
              22,
              5,
              -11
            ],
            "Safe water reaches medical rooms."
          ],
          [
            "Repair the hospital pump",
            [
              13,
              22,
              -11
            ],
            "The pump resumes operation."
          ],
          [
            "Transfer vulnerable patients inland",
            [
              24,
              -9,
              -8
            ],
            "Patients move to protected facilities."
          ]
        ]
      ],
      [
        "Wind damages the island power network.",
        "Protect critical circuits instead of risking damaged lines.",
        [
          [
            "Isolate damaged power lines",
            [
              18,
              17,
              -7
            ],
            "Critical circuits remain powered."
          ],
          [
            "Deploy generators to refuges",
            [
              22,
              -5,
              -10
            ],
            "Refuges receive independent power."
          ],
          [
            "Restore all lines immediately",
            [
              -8,
              22,
              -7
            ],
            "Exposed damaged lines are energized."
          ]
        ]
      ],
      [
        "Tide floods the outer village streets.",
        "Move residents to high ground or defend shelter access.",
        [
          [
            "Evacuate to the elevated refuge",
            [
              25,
              -7,
              -10
            ],
            "Residents leave inundated streets."
          ],
          [
            "Open protected access corridors",
            [
              18,
              13,
              -10
            ],
            "Emergency teams gain access."
          ],
          [
            "Reinforce elevated storm shelters",
            [
              21,
              7,
              -11
            ],
            "Elevated shelters become safer."
          ]
        ]
      ],
      [
        "Storm surge contaminates freshwater pipes.",
        "Protect clean tanks and restore independent treatment.",
        [
          [
            "Isolate contaminated pipes",
            [
              21,
              3,
              -8
            ],
            "Contaminated sections are isolated."
          ],
          [
            "Restore independent desalination",
            [
              15,
              20,
              -12
            ],
            "Treatment restores drinking water."
          ],
          [
            "Distribute bottled water from reserves",
            [
              17,
              -6,
              17
            ],
            "Stored water reaches homes."
          ]
        ]
      ],
      [
        "The storm moves offshore but supplies are blocked.",
        "Use safe routes instead of reopening damaged crossings.",
        [
          [
            "Dispatch protected relief ferries",
            [
              19,
              6,
              11
            ],
            "Ferries reach isolated communities."
          ],
          [
            "Repair the safest road section",
            [
              14,
              21,
              -10
            ],
            "A protected road section opens."
          ],
          [
            "Open local relief distribution sites",
            [
              20,
              -4,
              16
            ],
            "Neighborhood sites distribute reserves."
          ]
        ]
      ],
      [
        "A final surge approaches during recovery.",
        "Maintain safe shelter until the sea recedes.",
        [
          [
            "Keep residents on high ground",
            [
              24,
              -6,
              -8
            ],
            "Residents remain above the surge."
          ],
          [
            "Restore refuge power and water",
            [
              16,
              19,
              -10
            ],
            "Refuge lifelines become reliable."
          ],
          [
            "Deliver protected food and water",
            [
              19,
              3,
              16
            ],
            "Supplies reach sheltered residents."
          ]
        ]
      ]
    ],
    "hazards": [
      {
        "threshold": [
          62,
          57,
          50
        ],
        "cause": "early storm exposure",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          69,
          60,
          50
        ],
        "cause": "dangerous crossings",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          70,
          65,
          55
        ],
        "cause": "early surge",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          72,
          68,
          54
        ],
        "cause": "causeway exposure",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          74,
          65,
          58
        ],
        "cause": "hospital failure",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          70,
          67,
          58
        ],
        "cause": "emergency power loss",
        "exposure": [
          0,
          0,
          1
        ]
      },
      {
        "threshold": [
          76,
          62,
          56
        ],
        "cause": "peak surge",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          70,
          64,
          65
        ],
        "cause": "unsafe drinking water",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          70,
          65,
          62
        ],
        "cause": "island isolation",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          74,
          64,
          60
        ],
        "cause": "final surge",
        "exposure": [
          0,
          0,
          0
        ]
      }
    ],
    "branchRules": [
      {
        "step": 6,
        "after": 0,
        "choice": 0,
        "question": "Early sirens brought families to assembly points.",
        "clue": "Prepared groups make the evacuation safer.",
        "option": 0,
        "replacement": [
          "Move assembled families to elevated refuges",
          [
            29,
            -5,
            -6
          ],
          "Prepared families reach high ground before the surge."
        ]
      }
    ]
  },
  {
    "day": "2026-12-20",
    "id": "divide",
    "theme": "divide",
    "title": "The Burning Divide",
    "intro": "A forest settlement faces a spreading wildfire and changing winds. Protect residents as evacuation routes, utilities and refuges come under pressure.",
    "population": 2100,
    "initial": [
      65,
      70,
      67
    ],
    "stats": [
      "Protection",
      "Access",
      "Reserves"
    ],
    "rulesVersion": 3,
    "steps": [
      [
        "A distant smoke column becomes visible.",
        "Early warnings and resource staging reduce later exposure.",
        [
          [
            "Issue an evacuation readiness warning",
            [
              20,
              -4,
              -7
            ],
            "Warnings reach surrounding homes."
          ],
          [
            "Stage crews at protected road junctions",
            [
              12,
              15,
              -9
            ],
            "Response teams prepare at safe sites."
          ],
          [
            "Stock clean-air shelters",
            [
              15,
              -5,
              17
            ],
            "Shelters receive masks and supplies."
          ]
        ]
      ],
      [
        "Winds shift toward western homes.",
        "Residents can relocate while teams protect access.",
        [
          [
            "Relocate exposed households",
            [
              23,
              -8,
              -9
            ],
            "Residents move away from the threatened edge."
          ],
          [
            "Open protected emergency lanes",
            [
              14,
              18,
              -10
            ],
            "Responders gain access."
          ],
          [
            "Expand the clean-air refuge",
            [
              19,
              4,
              -10
            ],
            "More people can shelter in clean air."
          ]
        ]
      ],
      [
        "Smoke reduces visibility on the ridge road.",
        "Close unsafe routes or mark a protected alternative.",
        [
          [
            "Close the ridge and direct traffic away",
            [
              22,
              -8,
              -4
            ],
            "Exposed traffic is redirected."
          ],
          [
            "Mark a safer valley route",
            [
              18,
              17,
              -10
            ],
            "Residents use a protected road."
          ],
          [
            "Send additional supplies before closure",
            [
              9,
              -6,
              20
            ],
            "Supplies arrive before closure."
          ]
        ]
      ],
      [
        "The forest edge becomes unsafe.",
        "Prioritize evacuation, refuge space or emergency access.",
        [
          [
            "Evacuate the neighborhood early",
            [
              25,
              -7,
              -10
            ],
            "Families move to a safer district."
          ],
          [
            "Establish a protected refuge nearby",
            [
              21,
              6,
              -11
            ],
            "A refuge accepts residents."
          ],
          [
            "Open a guarded emergency access lane",
            [
              15,
              18,
              -9
            ],
            "Crews reach homes safely."
          ]
        ]
      ],
      [
        "Power loss interrupts reservoir pumping.",
        "Independent power or stored water can sustain services.",
        [
          [
            "Install reserve pump power",
            [
              13,
              20,
              -12
            ],
            "Pumping resumes on backup power."
          ],
          [
            "Distribute stored water",
            [
              20,
              -5,
              15
            ],
            "Stored water reaches refuges."
          ],
          [
            "Repair the damaged pump supply",
            [
              12,
              22,
              -10
            ],
            "The pump supply returns."
          ]
        ]
      ],
      [
        "Clinic filtration is overloaded.",
        "Additional filtration and patient transfers reduce exposure.",
        [
          [
            "Install independent air filtration",
            [
              23,
              7,
              -12
            ],
            "Independent filtration protects medical rooms."
          ],
          [
            "Transfer vulnerable patients",
            [
              25,
              -8,
              -8
            ],
            "Patients move to cleaner air."
          ],
          [
            "Distribute respiratory supplies",
            [
              20,
              -3,
              14
            ],
            "Supplies reach affected residents."
          ]
        ]
      ],
      [
        "Damaged utility lines threaten electricity.",
        "Isolate damaged circuits and protect shelters.",
        [
          [
            "Isolate damaged lines",
            [
              20,
              17,
              -7
            ],
            "Only safe circuits remain powered."
          ],
          [
            "Stage mobile generators at shelters",
            [
              23,
              -5,
              -10
            ],
            "Refuges receive independent generation."
          ],
          [
            "Reduce nonessential electricity use",
            [
              15,
              8,
              7
            ],
            "Power is conserved for essential sites."
          ]
        ]
      ],
      [
        "A blocked road isolates the relief depot.",
        "Alternate access or local distribution can keep people supplied.",
        [
          [
            "Open the protected depot approach",
            [
              15,
              20,
              -9
            ],
            "The depot reconnects to safe roads."
          ],
          [
            "Move reserve cargo to local shelters",
            [
              20,
              -5,
              16
            ],
            "Supplies move closer to residents."
          ],
          [
            "Relocate isolated people to the depot refuge",
            [
              24,
              -8,
              -8
            ],
            "Residents reach reliable provisions."
          ]
        ]
      ],
      [
        "A final wind shift threatens exposed homes.",
        "Coordinate evacuation and protect vulnerable residents.",
        [
          [
            "Complete the protected evacuation",
            [
              26,
              -7,
              -10
            ],
            "Remaining residents reach safety."
          ],
          [
            "Expand the assembly refuge",
            [
              22,
              7,
              -10
            ],
            "Sheltered assembly space opens."
          ],
          [
            "Coordinate safe emergency transport",
            [
              21,
              12,
              -11
            ],
            "Transport reaches stranded residents."
          ]
        ]
      ],
      [
        "The wildfire moves away, but utilities remain damaged.",
        "Do not expose survivors during recovery.",
        [
          [
            "Keep damaged districts closed",
            [
              21,
              -5,
              5
            ],
            "Unsafe streets remain closed for assessments."
          ],
          [
            "Restore essential utility services",
            [
              15,
              22,
              -10
            ],
            "Protected repairs restore lifelines."
          ],
          [
            "Establish a long-term relief supply base",
            [
              19,
              3,
              19
            ],
            "A supply base supports survivors."
          ]
        ]
      ]
    ],
    "hazards": [
      {
        "threshold": [
          60,
          58,
          52
        ],
        "cause": "early smoke exposure",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          70,
          63,
          52
        ],
        "cause": "wind-driven exposure",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          72,
          67,
          56
        ],
        "cause": "unsafe road conditions",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          78,
          67,
          57
        ],
        "cause": "fire near homes",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          68,
          70,
          65
        ],
        "cause": "water interruption",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          76,
          63,
          62
        ],
        "cause": "smoke-related emergencies",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          70,
          70,
          56
        ],
        "cause": "refuge electricity failure",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          70,
          65,
          65
        ],
        "cause": "relief supply interruption",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          76,
          65,
          61
        ],
        "cause": "final exposure",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          72,
          65,
          62
        ],
        "cause": "unsafe recovery",
        "exposure": [
          0,
          0,
          0
        ]
      }
    ],
    "branchRules": [
      {
        "step": 3,
        "after": 0,
        "choice": 0,
        "question": "The warned neighborhood is already preparing to leave.",
        "clue": "Earlier warnings make transport faster and cheaper.",
        "option": 0,
        "replacement": [
          "Complete the prepared neighborhood evacuation",
          [
            29,
            -5,
            -6
          ],
          "Prepared families leave before conditions worsen."
        ]
      }
    ]
  },
  {
    "day": "2026-12-21",
    "id": "below",
    "theme": "below",
    "title": "Beneath the Surface",
    "intro": "A subterranean city is shaken by an earthquake. Preserve its population through failing ventilation, power, water and access tunnels.",
    "population": 760,
    "initial": [
      70,
      72,
      72
    ],
    "stats": [
      "Shelter",
      "Lifelines",
      "Supplies"
    ],
    "rulesVersion": 3,
    "steps": [
      [
        "A strong tremor shakes the lower chambers.",
        "Warnings and structural inspections protect residents in different ways.",
        [
          [
            "Recall residents from unstable chambers",
            [
              23,
              -7,
              -7
            ],
            "Residents return to protected chambers."
          ],
          [
            "Inspect primary supports",
            [
              13,
              20,
              -8
            ],
            "Inspectors identify weakened supports."
          ],
          [
            "Stock protected emergency caches",
            [
              15,
              -4,
              17
            ],
            "Emergency caches are stocked."
          ]
        ]
      ],
      [
        "A ventilation fan fails.",
        "Backup fans consume power; consolidation reduces demand.",
        [
          [
            "Install reserve ventilation fans",
            [
              21,
              11,
              -11
            ],
            "Backup fans restore circulation."
          ],
          [
            "Move residents to ventilated chambers",
            [
              25,
              -8,
              -8
            ],
            "Residents gather in safe air zones."
          ],
          [
            "Repair the damaged fan assembly",
            [
              14,
              20,
              -10
            ],
            "The primary fan returns."
          ]
        ]
      ],
      [
        "Rockfall blocks the transport tunnel.",
        "A protected bypass is slower than an unstable clearance.",
        [
          [
            "Open the protected bypass",
            [
              18,
              18,
              -10
            ],
            "The bypass reconnects chambers."
          ],
          [
            "Shelter isolated residents locally",
            [
              23,
              -6,
              -10
            ],
            "Local shelters support isolated residents."
          ],
          [
            "Rush a clearance through unstable debris",
            [
              -10,
              22,
              -8
            ],
            "The tunnel opens before support is complete."
          ]
        ]
      ],
      [
        "The plant loses a distribution bus.",
        "Protect critical circuits before restoring the full grid.",
        [
          [
            "Isolate the failed bus",
            [
              19,
              19,
              -8
            ],
            "Critical circuits stay protected."
          ],
          [
            "Supply independent generators",
            [
              23,
              -5,
              -11
            ],
            "Modules gain independent power."
          ],
          [
            "Consolidate demand into safe chambers",
            [
              20,
              5,
              -7
            ],
            "Nonessential loads disconnect."
          ]
        ]
      ],
      [
        "The clinic's backup supplies run low.",
        "Triage and resupply depend on safe access.",
        [
          [
            "Open a protected triage area",
            [
              25,
              4,
              -12
            ],
            "A protected treatment area opens."
          ],
          [
            "Move supplies from the central cache",
            [
              18,
              -5,
              18
            ],
            "Caches replenish treatment rooms."
          ],
          [
            "Transfer critical patients to the upper chamber",
            [
              26,
              -8,
              -9
            ],
            "Patients reach equipped chambers."
          ]
        ]
      ],
      [
        "A cracked pipe threatens the clean-water cistern.",
        "Isolate contamination or restore independent water.",
        [
          [
            "Isolate the damaged pipe",
            [
              21,
              7,
              -6
            ],
            "The clean cistern remains protected."
          ],
          [
            "Repair and test the water network",
            [
              16,
              21,
              -12
            ],
            "The tested network returns."
          ],
          [
            "Distribute sealed water reserves",
            [
              20,
              -5,
              17
            ],
            "Sealed water reaches residents."
          ]
        ]
      ],
      [
        "Aftershocks weaken residential supports.",
        "Relocate residents or stabilize the chamber.",
        [
          [
            "Relocate everyone to protected chambers",
            [
              27,
              -8,
              -11
            ],
            "Residents leave weakened rooms."
          ],
          [
            "Install additional structural supports",
            [
              20,
              18,
              -12
            ],
            "The chamber gains support."
          ],
          [
            "Set up protected temporary shelters",
            [
              24,
              4,
              -11
            ],
            "Shelters accommodate families."
          ]
        ]
      ],
      [
        "The surface rescue link loses signal.",
        "Restore communications or prepare a protected exit.",
        [
          [
            "Deploy a replacement relay",
            [
              13,
              23,
              -8
            ],
            "The surface link reconnects."
          ],
          [
            "Mark the protected exit route",
            [
              20,
              15,
              -10
            ],
            "Exit routes guide rescuers."
          ],
          [
            "Stage supplies near the escape shaft",
            [
              18,
              -4,
              18
            ],
            "Supplies reach the rescue approach."
          ]
        ]
      ],
      [
        "A rescue lift arrives at the escape shaft.",
        "Move vulnerable groups or improve lift capacity.",
        [
          [
            "Evacuate vulnerable groups first",
            [
              28,
              -7,
              -10
            ],
            "Vulnerable residents reach the surface."
          ],
          [
            "Stabilize the lift machinery",
            [
              17,
              23,
              -11
            ],
            "Lift capacity improves."
          ],
          [
            "Expand protected waiting shelters",
            [
              24,
              6,
              -10
            ],
            "Waiting residents receive shelter."
          ]
        ]
      ],
      [
        "Aftershocks diminish while residents await rescue.",
        "Keep critical services stable until everyone is safe.",
        [
          [
            "Complete the controlled evacuation",
            [
              28,
              -7,
              -9
            ],
            "Remaining residents leave through the shaft."
          ],
          [
            "Restore redundant ventilation and power",
            [
              17,
              23,
              -11
            ],
            "Redundant lifelines sustain the refuge."
          ],
          [
            "Distribute protected reserves to all chambers",
            [
              21,
              4,
              18
            ],
            "Supplies reach protected residents."
          ]
        ]
      ]
    ],
    "hazards": [
      {
        "threshold": [
          62,
          60,
          52
        ],
        "cause": "structural damage",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          71,
          68,
          55
        ],
        "cause": "poor air circulation",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          72,
          68,
          54
        ],
        "cause": "blocked access",
        "exposure": [
          0,
          0,
          1
        ]
      },
      {
        "threshold": [
          72,
          70,
          58
        ],
        "cause": "ventilation and power loss",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          74,
          63,
          62
        ],
        "cause": "medical shortages",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          70,
          65,
          65
        ],
        "cause": "water shortage",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          76,
          65,
          58
        ],
        "cause": "aftershock exposure",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          70,
          68,
          56
        ],
        "cause": "rescue coordination failure",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          75,
          68,
          61
        ],
        "cause": "rescue delays",
        "exposure": [
          0,
          0,
          0
        ]
      },
      {
        "threshold": [
          72,
          67,
          62
        ],
        "cause": "final recovery",
        "exposure": [
          0,
          0,
          0
        ]
      }
    ],
    "branchRules": [
      {
        "step": 6,
        "after": 0,
        "choice": 0,
        "question": "Recalled residents are already outside the weakened chamber.",
        "clue": "Early recall reduces the cost of final relocation.",
        "option": 0,
        "replacement": [
          "Relocate the last residents from the chamber",
          [
            31,
            -4,
            -6
          ],
          "Remaining residents reach the protected central chamber."
        ]
      }
    ]
  }
];
