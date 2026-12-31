// Beta-only 30-story local news bank drawn from the main non-beta campaign (6 rotating options per story).
import type {Shift} from './groups.ts'

export type BetaNewsFx =
 | {kept:number,broken:number,standing?:number}
 | {win:number,lose:number,supportWin?:number,calmWin?:number,unityLose?:number}
 | {pts:number,pp?:number,unity?:number,support?:number,calm?:number,ppCost?:number}

export type BetaStoryAlt = {
 odds:number,
 opts:[string,string,string],
 stories:[string,string,string],
 fx:[BetaNewsFx,BetaNewsFx,BetaNewsFx],
 groups:[Shift,Shift,Shift,Shift]
}

export type BetaStory = {
 id:string,title:string,question:string,
 photo:{src:string,alt:string,pos:string,credit:string},
 intro:string,rival:string,odds:number,
 opts:[string,string,string],
 stories:[string,string,string],
 fx:[BetaNewsFx,BetaNewsFx,BetaNewsFx],
 groups:[Shift,Shift,Shift,Shift],
 alt:BetaStoryAlt
}

export const betaStories:readonly BetaStory[] = [
 {
  "id": "CAMP_ECON_01",
  "title": "RBA Statement on Monetary Policy",
  "question": "The Reserve Bank warns inflation is still too high. Mortgage holders are hurting.",
  "photo": {
   "src": "assets/img/qcards/camp_b3_13.webp",
   "alt": "A daytime outdoor view of the Campbell shops in Australia, showing local businesses, parking spaces, and modern low-rise apartment buildings in the background.",
   "pos": "50% 40%",
   "credit": "Photo: Nick-D · Wikimedia Commons · CC BY-SA 4.0"
  },
  "intro": "Mortgage holders in the electorate are bracing for another rate squeeze.",
  "rival": "Your rival is blaming government spending on every doorstep.",
  "odds": 65,
  "opts": [
   "Host a household budget forum",
   "Challenge the RBA squeeze on local radio",
   "Fund targeted small-business relief (−10 PP)"
  ],
  "stories": [
   "Families would bring their mortgage statements and put questions directly.",
   "Backing rate-hit households wins empathy, but economists will test your numbers.",
   "Quietly backing local mortgage-belt relief keeps the focus on practical help."
  ],
  "fx": [
   {
    "kept": 12,
    "broken": -26,
    "standing": 1
   },
   {
    "win": 26,
    "lose": -20,
    "supportWin": 5
   },
   {
    "pts": 18,
    "ppCost": 10,
    "support": 5
   }
  ],
  "groups": [
   {
    "families": 1
   },
   {
    "families": 1,
    "tradies": 1
   },
   {
    "families": -1
   },
   {
    "tradies": 1
   }
  ],
  "alt": {
   "odds": 55,
   "opts": [
    "Hold a small-business costings forum",
    "Back targeted mortgage relief on TV",
    "Quietly brief local bank & broker reps"
   ],
   "stories": [
    "Shopkeepers and tradies will bring their overdraft statements.",
    "Pitching targeted relief on TV is bold, though economists will grill you.",
    "A quiet briefing with local brokers avoids a rate-policy stoush."
   ],
   "fx": [
    {
     "kept": 14,
     "broken": -28
    },
    {
     "win": 30,
     "lose": -22,
     "calmWin": 4
    },
    {
     "pts": 2,
     "unity": 7,
     "pp": 5
    }
   ],
   "groups": [
    {
     "tradies": 1
    },
    {
     "families": 1
    },
    {
     "families": -1,
     "retirees": -1
    },
    {
     "tradies": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_ECON_03",
  "title": "Negative Gearing and Super Tax Scare",
  "question": "A scare campaign claims you will come for property investors and super balances.",
  "photo": {
   "src": "assets/img/qcards/camp_b2_21.webp",
   "alt": "The front exterior view of Australian Parliament House in Canberra with a prominent flagpole under a partly cloudy sky.",
   "pos": "50% 90%",
   "credit": "Photo: Dietmar Rabich · Wikimedia Commons · CC BY-SA 4.0"
  },
  "intro": "Property investors and retirees are anxious about talk of tax changes.",
  "rival": "Your rival is warning retirees their super and nest eggs are next.",
  "odds": 55,
  "opts": [
   "Hold a seniors & savers Q&A",
   "Take on the scare campaign on air",
   "Rally branch volunteers to rebut flyers"
  ],
  "stories": [
   "Retirees want a clear guarantee face to face.",
   "Calling out the scare on live radio can flip the frame or backfire hard.",
   "Branch volunteers hit letterboxes with fact-sheets while you stay above the fray."
  ],
  "fx": [
   {
    "kept": 11,
    "broken": -25
   },
   {
    "win": 28,
    "lose": -22,
    "calmWin": 4
   },
   {
    "pts": -4,
    "unity": 8,
    "pp": 4
   }
  ],
  "groups": [
   {
    "retirees": 1
   },
   {
    "renters": 1
   },
   {
    "retirees": -1
   },
   {
    "retirees": 1
   }
  ],
  "alt": {
   "odds": 65,
   "opts": [
    "Host a renters & first-home buyers forum",
    "Defend super & housing fairness on TV",
    "Spend 8 PP on a retirees fact-sheet drop"
   ],
   "stories": [
    "Younger voters want to see you stand up to property lobbies.",
    "High-stakes TV clash: win renters if you keep the numbers crisp.",
    "A targeted letterbox drop reassures retirees their super is safe."
   ],
   "fx": [
    {
     "kept": 13,
     "broken": -26,
     "standing": 1
    },
    {
     "win": 24,
     "lose": -18,
     "supportWin": 5
    },
    {
     "pts": 15,
     "ppCost": 8,
     "support": 4
    }
   ],
   "groups": [
    {
     "renters": 1
    },
    {
     "renters": 1,
     "families": 1
    },
    {
     "retirees": -1
    },
    {
     "retirees": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_ENER_01",
  "title": "Heatwave and Grid Alert",
  "question": "An unseasonal heatwave has the market operator warning of blackouts.",
  "photo": {
   "src": "assets/img/qcards/camp_b2_25.webp",
   "alt": "A metal high-voltage electricity transmission tower stands in a dry field under a partly cloudy blue sky in Western Australia.",
   "pos": "50% 50%",
   "credit": "Photo: Calistemon · Wikimedia Commons · CC BY-SA 4.0"
  },
  "intro": "Air-conditioners are straining the grid and power bills are top of mind.",
  "rival": "Your rival is touring a local business blaming renewables for blackouts.",
  "odds": 60,
  "opts": [
   "Promise a community energy forum",
   "Back battery & grid upgrades on TV",
   "Hold a quiet briefing with local employers"
  ],
  "stories": [
   "Households want to hear how bills will come down next summer.",
   "A confident media pitch wins families; a stumble looks out of touch.",
   "Reassuring local shops and tradies privately shores up support without media risk."
  ],
  "fx": [
   {
    "kept": 12,
    "broken": -25,
    "standing": 1
   },
   {
    "win": 24,
    "lose": -19,
    "supportWin": 4
   },
   {
    "pts": 4,
    "pp": 6,
    "unity": 4
   }
  ],
  "groups": [
   {
    "families": 1
   },
   {
    "families": 1,
    "renters": 1
   },
   {
    "tradies": -1
   },
   {
    "tradies": 1
   }
  ],
  "alt": {
   "odds": 50,
   "opts": [
    "Convene a summer reliability listening session",
    "Attack power-company profits on drive radio",
    "Spend 8 PP on a home-battery rebate flyer"
   ],
   "stories": [
    "Locals want a clear plan before the next heatwave hits.",
    "Going after power retailers on drive radio plays big or backfires.",
    "Putting funds behind a battery-rebate flyer lands well in the suburbs."
   ],
   "fx": [
    {
     "kept": 11,
     "broken": -24
    },
    {
     "win": 28,
     "lose": -22,
     "calmWin": 4
    },
    {
     "pts": 16,
     "ppCost": 8,
     "support": 5
    }
   ],
   "groups": [
    {
     "families": 1,
     "retirees": 1
    },
    {
     "families": 1
    },
    {
     "tradies": -1
    },
    {
     "families": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_CRIS_02",
  "title": "Candidate Social-Media Scandal",
  "question": "Old posts by one of your candidates surface on the front pages.",
  "photo": {
   "src": "assets/img/qcards/camp_cris_02.webp",
   "alt": "Close-up of hands holding a smartphone displaying a social media folder with app icons like Facebook, Instagram, and TikTok.",
   "pos": "50% 10%",
   "credit": "Photo: ABC News (see source) · ABC News · Editorial / Check rights"
  },
  "intro": "An old social-media post from the campaign trail is doing the rounds.",
  "rival": "Your rival’s media team is clipping the post for tonight’s bulletin.",
  "odds": 45,
  "opts": [
   "Face residents at a listening session",
   "Go on drive-time radio to front it",
   "Spend 8 PP on rapid rebuttal & clean-up"
  ],
  "stories": [
   "Owning up in person takes courage and calms local branches.",
   "A high-wire interview: nail the apology and you win respect; fluff it and it snowballs.",
   "Rapid digital rebuttal and branch outreach contain the damage before tonight."
  ],
  "fx": [
   {
    "kept": 10,
    "broken": -30
   },
   {
    "win": 30,
    "lose": -24,
    "unityLose": 6
   },
   {
    "pts": 6,
    "ppCost": 8,
    "calm": 4
   }
  ],
  "groups": [
   {
    "families": 1
   },
   {
    "renters": 1,
    "families": 1
   },
   {
    "families": -1,
    "retirees": -1
   },
   {
    "multicultural": 1
   }
  ],
  "alt": {
   "odds": 60,
   "opts": [
    "Host an open branch & community Q&A",
    "Issue a brisk apology & pivot on morning TV",
    "Rally local volunteers for a clean-slate walk"
   ],
   "stories": [
    "Facing branch members and locals together shows accountability.",
    "Morning TV gives better odds if you pivot straight back to local jobs.",
    "Getting volunteers back on the streets shifts the focus overnight."
   ],
   "fx": [
    {
     "kept": 12,
     "broken": -28,
     "standing": 1
    },
    {
     "win": 22,
     "lose": -18,
     "supportWin": 4
    },
    {
     "pts": 0,
     "unity": 9,
     "pp": 4
    }
   ],
   "groups": [
    {
     "multicultural": 1
    },
    {
     "families": 1
    },
    {
     "families": -1
    },
    {
     "tradies": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B2_05",
  "title": "Western Sydney Tolls and Airport Rail",
  "question": "Western Sydney commuters are paying hundreds a week in tolls, and the new airport still has no train.",
  "photo": {
   "src": "assets/img/qcards/camp_b2_05.webp",
   "alt": "An overhead toll gantry spanning a multi-lane highway in Sydney with a green sign reading 'To A44 TOLL Concord Strathfield'.",
   "pos": "50% 40%",
   "credit": "Photo: dailytelegraph.com.au (see source) · dailytelegraph.com.au · Editorial / Check rights"
  },
  "intro": "Drivers are paying steep daily tolls just to get to work.",
  "rival": "Your rival is standing beside a toll gantry promising instant relief.",
  "odds": 65,
  "opts": [
   "Convene a commuters’ toll forum",
   "Attack toll-road contracts on air",
   "Circulate a local transport petition"
  ],
  "stories": [
   "Commuters will pack the hall if you promise to hear them out.",
   "Going hard on toll operators plays well on breakfast radio.",
   "Gathering signatures builds your local war chest and branch morale."
  ],
  "fx": [
   {
    "kept": 14,
    "broken": -26,
    "standing": 1
   },
   {
    "win": 24,
    "lose": -18,
    "supportWin": 4
   },
   {
    "pts": 0,
    "pp": 7,
    "unity": 5
   }
  ],
  "groups": [
   {
    "families": 1,
    "tradies": 1
   },
   {
    "families": 1
   },
   {
    "tradies": -1
   },
   {
    "families": 1
   }
  ],
  "alt": {
   "odds": 55,
   "opts": [
    "Hold a freight & tradie toll listening session",
    "Promise a toll-cap review on evening TV",
    "Spend 10 PP on a commuter toll-relief blitz"
   ],
   "stories": [
    "Truckies and tradies will turn up if you listen on their terms.",
    "Evening TV amplifies a toll-cap pledge, but costings will be tested.",
    "Funding an immediate commuter blitz locks in mortgage-belt goodwill."
   ],
   "fx": [
    {
     "kept": 13,
     "broken": -25
    },
    {
     "win": 27,
     "lose": -20,
     "calmWin": 4
    },
    {
     "pts": 18,
     "ppCost": 10,
     "support": 5
    }
   ],
   "groups": [
    {
     "tradies": 1
    },
    {
     "families": 1,
     "tradies": 1
    },
    {
     "families": -1
    },
    {
     "families": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B2_07",
  "title": "The Suburban Rail Loop or Outer-Suburban Roads",
  "question": "Melbourne’s Suburban Rail Loop is costing billions while the outer suburbs ask for roads and police.",
  "photo": {
   "src": "assets/img/qcards/camp_b2_07.webp",
   "alt": "A wide aerial panorama of the Melbourne city skyline, Yarra River, and surrounding railway lines and buildings under a blue sky.",
   "pos": "50% 50%",
   "credit": "Photo: Diliff · Wikimedia Commons · CC BY-SA 3.0"
  },
  "intro": "Outer-suburban roads are gridlocked while rail projects soak up budgets.",
  "rival": "Your rival is promising highway upgrades at the expense of rail.",
  "odds": 60,
  "opts": [
   "Promise a transport listening session",
   "Pitch rail + road balance on evening news",
   "Brief local council & traders privately"
  ],
  "stories": [
   "Commuters want real timelines, not glossy brochures.",
   "A sharp contrast on evening news can win undecided outer-suburban voters.",
   "Keeping council and traders onside avoids a public funding stoush."
  ],
  "fx": [
   {
    "kept": 12,
    "broken": -25,
    "standing": 1
   },
   {
    "win": 22,
    "lose": -18,
    "calmWin": 3
   },
   {
    "pts": 2,
    "pp": 5,
    "unity": 4
   }
  ],
  "groups": [
   {
    "families": 1
   },
   {
    "renters": 1,
    "families": 1
   },
   {
    "rural": -1
   },
   {
    "tradies": 1
   }
  ],
  "alt": {
   "odds": 70,
   "opts": [
    "Promise a level-crossing & road safety forum",
    "Champion faster outer-suburban buses on air",
    "Organise a local commuters’ postcard campaign"
   ],
   "stories": [
    "Locals know every bottleneck and want a clear delivery schedule.",
    "Good odds on morning radio when you focus on practical bus links.",
    "Postcards from commuters build your war chest and branch energy."
   ],
   "fx": [
    {
     "kept": 13,
     "broken": -24
    },
    {
     "win": 20,
     "lose": -15,
     "supportWin": 4
    },
    {
     "pts": 3,
     "pp": 6,
     "unity": 5
    }
   ],
   "groups": [
    {
     "families": 1,
     "rural": 1
    },
    {
     "renters": 1
    },
    {
     "families": -1
    },
    {
     "families": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B2_20",
  "title": "Small-Business Insolvencies",
  "question": "Small businesses are folding at the fastest rate in a decade.",
  "photo": {
   "src": "assets/img/qcards/camp_b2_16.webp",
   "alt": "An upward-looking view of tall commercial skyscrapers in the Melbourne central business district under a cloudy sky.",
   "pos": "50% 100%",
   "credit": "Photo: Marek Ślusarczyk (Tupungato) Photo gallery · Wikimedia Commons · CC BY 3.0"
  },
  "intro": "Empty shopfronts on the main strip have local traders worried.",
  "rival": "Your rival is blaming red tape and power costs outside a closed café.",
  "odds": 60,
  "opts": [
   "Meet main-street traders at a forum",
   "Launch a small-business tax pitch on air",
   "Fund a local shop-local blitz (−8 PP)"
  ],
  "stories": [
   "Shopkeepers want practical rent and energy relief.",
   "If your numbers stack up on air, tradies and owners will back you.",
   "Putting campaign funds behind a high-street blitz buys immediate goodwill."
  ],
  "fx": [
   {
    "kept": 13,
    "broken": -25
   },
   {
    "win": 24,
    "lose": -20,
    "supportWin": 5
   },
   {
    "pts": 16,
    "ppCost": 8,
    "support": 4
   }
  ],
  "groups": [
   {
    "tradies": 1
   },
   {
    "tradies": 1
   },
   {
    "tradies": -1
   },
   {
    "tradies": 1,
    "multicultural": 1
   }
  ],
  "alt": {
   "odds": 50,
   "opts": [
    "Host a retail & hospitality listening session",
    "Take on big landlords & banks on TV",
    "Back a weekend street-market promotion"
   ],
   "stories": [
    "Local café and shop owners want a fair go on commercial leases.",
    "Going after commercial landlords on TV is bold and high-variance.",
    "Showing up at weekend markets builds steady grassroots morale."
   ],
   "fx": [
    {
     "kept": 12,
     "broken": -24,
     "standing": 1
    },
    {
     "win": 28,
     "lose": -22,
     "calmWin": 4
    },
    {
     "pts": 2,
     "pp": 6,
     "unity": 6
    }
   ],
   "groups": [
    {
     "tradies": 1,
     "multicultural": 1
    },
    {
     "tradies": 1
    },
    {
     "tradies": -1
    },
    {
     "multicultural": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B2_22",
  "title": "Childcare Subsidies or Family Tax Splitting",
  "question": "Childcare is the second mortgage for young families, and single-income families feel left out.",
  "photo": {
   "src": "assets/img/qcards/camp_b2_22.webp",
   "alt": "The glowing entrance sign of a Coles supermarket in Australia with shopping trolleys lined up outside.",
   "pos": "50% 35%",
   "credit": "Photo: Orderinchaos · Wikimedia Commons · CC BY-SA 4.0"
  },
  "intro": "Young parents are juggling waitlists and rising out-of-pocket fees.",
  "rival": "Your rival is pitching tax-splitting at a local kindergarten.",
  "odds": 70,
  "opts": [
   "Host a parents’ & carers’ forum",
   "Back fee-cap expansion on morning radio",
   "Mobilise family volunteers for a street stall"
  ],
  "stories": [
   "Parents will turn out if you listen to their childcare bills.",
   "Strong odds on breakfast radio when you champion working families.",
   "Quietly turning out branch volunteers boosts unity and your war chest."
  ],
  "fx": [
   {
    "kept": 14,
    "broken": -24,
    "standing": 1
   },
   {
    "win": 20,
    "lose": -16,
    "supportWin": 4
   },
   {
    "pts": 2,
    "unity": 8,
    "pp": 4
   }
  ],
  "groups": [
   {
    "families": 1
   },
   {
    "families": 1,
    "renters": 1
   },
   {
    "retirees": -1
   },
   {
    "families": 1
   }
  ],
  "alt": {
   "odds": 60,
   "opts": [
    "Hold an early-educators listening session",
    "Challenge your rival’s tax-split plan on TV",
    "Spend 8 PP on a family-budget leaflet run"
   ],
   "stories": [
    "Educators and parents will pack the room if you back staff ratios.",
    "Challenging the rival’s plan on TV wins families if your figures hold.",
    "A targeted family-budget leaflet run lands cleanly on doorsteps."
   ],
   "fx": [
    {
     "kept": 13,
     "broken": -25
    },
    {
     "win": 24,
     "lose": -19,
     "calmWin": 3
    },
    {
     "pts": 15,
     "ppCost": 8,
     "support": 4
    }
   ],
   "groups": [
    {
     "families": 1
    },
    {
     "families": 1
    },
    {
     "families": -1
    },
    {
     "families": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B2_24",
  "title": "Rezoning Around Train Stations",
  "question": "State planners want apartments around suburban train stations, and the locals are not happy.",
  "photo": {
   "src": "assets/img/qcards/camp_b2_24.webp",
   "alt": "An elevated view showing apartment buildings under construction near traditional suburban houses with green trees in Redcliffe, Queensland.",
   "pos": "50% 60%",
   "credit": "Photo: Kgbo · Wikimedia Commons · CC BY-SA 4.0"
  },
  "intro": "Plans for apartments near the station have split renters and homeowners.",
  "rival": "Your rival is campaigning against high-rise towers in quiet streets.",
  "odds": 50,
  "opts": [
   "Hold a neighbourhood planning forum",
   "Back higher density near rail on TV",
   "Keep the focus on infrastructure first"
  ],
  "stories": [
   "Both renters and long-time locals want a say on local height limits.",
   "Backing density on TV thrills renters but risks upsetting homeowners.",
   "A cautious line avoids a split while building party-room unity."
  ],
  "fx": [
   {
    "kept": 12,
    "broken": -26
   },
   {
    "win": 26,
    "lose": -22,
    "supportWin": 6
   },
   {
    "pts": -2,
    "unity": 9,
    "pp": 5
   }
  ],
  "groups": [
   {
    "renters": 1
   },
   {
    "renters": 1
   },
   {
    "retirees": -1,
    "families": -1
   },
   {
    "retirees": 1
   }
  ],
  "alt": {
   "odds": 65,
   "opts": [
    "Convene a heritage & green-space forum",
    "Pitch gentle mid-rise infill on morning radio",
    "Spend 8 PP on a local-infrastructure mailer"
   ],
   "stories": [
    "Long-term residents want parks and street trees protected alongside growth.",
    "Mid-rise infill near shops plays better on radio than high-rise towers.",
    "Reassuring homeowners that pipes and schools come first calms backlash."
   ],
   "fx": [
    {
     "kept": 13,
     "broken": -25,
     "standing": 1
    },
    {
     "win": 22,
     "lose": -17,
     "supportWin": 4
    },
    {
     "pts": 15,
     "ppCost": 8,
     "support": 4
    }
   ],
   "groups": [
    {
     "retirees": 1,
     "families": 1
    },
    {
     "renters": 1,
     "families": 1
    },
    {
     "retirees": -1
    },
    {
     "retirees": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B2_26",
  "title": "Vehicle Standards and the “Ute Tax” Scare",
  "question": "Vehicle-efficiency rules have tradies and farmers worried about the price of a ute.",
  "photo": {
   "src": "assets/img/qcards/camp_b2_26.webp",
   "alt": "A large yard filled with rows of new vehicles and stacked shipping containers.",
   "pos": "50% 90%",
   "credit": "Photo: ABC News (see source) · ABC News · Editorial / Check rights"
  },
  "intro": "Tradies are hearing claims that emissions rules will hike ute prices.",
  "rival": "Your rival is posing beside a dual-cab ute at a hardware store.",
  "odds": 55,
  "opts": [
   "Promise a tradies’ roundtable",
   "Debunk the ute-tax scare on talkback",
   "Hand out fact-sheets at hardware stores"
  ],
  "stories": [
   "Apprentices and tradies will test whether you know their real costs.",
   "Taking on talkback hosts is risky, but a clean win silences the scare.",
   "Quietly working the Saturday hardware crowd keeps your base steady."
  ],
  "fx": [
   {
    "kept": 12,
    "broken": -25
   },
   {
    "win": 25,
    "lose": -20,
    "calmWin": 4
   },
   {
    "pts": 0,
    "pp": 6,
    "unity": 5
   }
  ],
  "groups": [
   {
    "tradies": 1
   },
   {
    "tradies": 1
   },
   {
    "tradies": -1
   },
   {
    "tradies": 1
   }
  ],
  "alt": {
   "odds": 65,
   "opts": [
    "Host a regional motorists & farmers forum",
    "Promise EV & hybrid choice on local radio",
    "Meet local car-yard owners privately"
   ],
   "stories": [
    "Rural and outer-suburban drivers want straight answers on running costs.",
    "Framing it around choice and fuel savings plays well on local radio.",
    "Quietly checking in with local dealers keeps business groups calm."
   ],
   "fx": [
    {
     "kept": 13,
     "broken": -25,
     "standing": 1
    },
    {
     "win": 22,
     "lose": -17,
     "supportWin": 4
    },
    {
     "pts": 2,
     "pp": 5,
     "unity": 5
    }
   ],
   "groups": [
    {
     "rural": 1,
     "tradies": 1
    },
    {
     "tradies": 1
    },
    {
     "rural": -1
    },
    {
     "tradies": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B2_28",
  "title": "Regional Aged Care Closures",
  "question": "Country aged-care homes are closing because they cannot find nurses.",
  "photo": {
   "src": "assets/img/qcards/camp_b2_28.webp",
   "alt": "An Australian aged care facility sign and photos of elderly residents and families.",
   "pos": "50% 70%",
   "credit": "Photo: nine.com.au (see source) · nine.com.au · Editorial / Check rights"
  },
  "intro": "Local aged-care beds are closing and families are travelling hours to visit.",
  "rival": "Your rival is visiting a regional nursing home with local media.",
  "odds": 65,
  "opts": [
   "Convene a seniors’ care forum",
   "Demand urgent aged-care funding on air",
   "Organise a local care-workers petition"
  ],
  "stories": [
   "Retirees and carers want firm commitments on local beds.",
   "Calling for immediate funding plays well if you avoid budget traps.",
   "Building a local petition strengthens ties with health workers and seniors."
  ],
  "fx": [
   {
    "kept": 13,
    "broken": -26,
    "standing": 1
   },
   {
    "win": 22,
    "lose": -18,
    "supportWin": 4
   },
   {
    "pts": 3,
    "unity": 6,
    "pp": 5
   }
  ],
  "groups": [
   {
    "retirees": 1
   },
   {
    "retirees": 1,
    "families": 1
   },
   {
    "retirees": -1
   },
   {
    "retirees": 1
   }
  ],
  "alt": {
   "odds": 55,
   "opts": [
    "Hold a home-care & nurses listening session",
    "Challenge private operators on evening TV",
    "Spend 8 PP on a seniors-care pledge card"
   ],
   "stories": [
    "Nurses and families want staffing ratios enforced locally.",
    "Challenging profit-driven operators on TV can rally seniors or misfire.",
    "Putting funds behind a clear seniors-care pledge lands with retirees."
   ],
   "fx": [
    {
     "kept": 12,
     "broken": -25
    },
    {
     "win": 26,
     "lose": -21,
     "calmWin": 4
    },
    {
     "pts": 16,
     "ppCost": 8,
     "support": 5
    }
   ],
   "groups": [
    {
     "retirees": 1
    },
    {
     "retirees": 1
    },
    {
     "retirees": -1
    },
    {
     "retirees": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B3_03",
  "title": "The First-Home Buyers’ Town Hall",
  "question": "Midway through the campaign, young voters and first-home buyers pack a town hall demanding answers on housing.",
  "photo": {
   "src": "assets/img/qcards/camp_b3_03.webp",
   "alt": "An aerial view looking straight down onto a typical Australian suburban street lined with modern houses and solar-paneled roofs.",
   "pos": "50% 60%",
   "credit": "Photo: Benlisquare · Wikimedia Commons · CC BY-SA 4.0"
  },
  "intro": "Young buyers are locked out of auctions across the electorate.",
  "rival": "Your rival is promising super-for-housing outside an open home.",
  "odds": 65,
  "opts": [
   "Host a first-home buyers’ forum",
   "Pitch deposit & supply reform on air",
   "Back local renters & buyers quietly"
  ],
  "stories": [
   "Renters saving for a deposit will fill the room.",
   "Making the case on air wins renters if you keep the numbers tight.",
   "Steady door-to-door work builds support without giving rivals a target."
  ],
  "fx": [
   {
    "kept": 14,
    "broken": -25,
    "standing": 1
   },
   {
    "win": 23,
    "lose": -18,
    "supportWin": 5
   },
   {
    "pts": 4,
    "pp": 6,
    "unity": 3
   }
  ],
  "groups": [
   {
    "renters": 1
   },
   {
    "renters": 1,
    "families": 1
   },
   {
    "retirees": -1
   },
   {
    "renters": 1
   }
  ],
  "alt": {
   "odds": 55,
   "opts": [
    "Convene a renters-to-owners listening session",
    "Debate housing supply on evening TV",
    "Spend 10 PP on a first-home buyers guide"
   ],
   "stories": [
    "Young renters will turn out to hear how deposits can be bridged.",
    "Going head-to-head on housing supply is a 55% gamble with high upside.",
    "Sending a practical first-home guide across the seat lifts Support."
   ],
   "fx": [
    {
     "kept": 13,
     "broken": -26
    },
    {
     "win": 27,
     "lose": -21,
     "supportWin": 6
    },
    {
     "pts": 17,
     "ppCost": 10,
     "support": 5
    }
   ],
   "groups": [
    {
     "renters": 1
    },
    {
     "renters": 1
    },
    {
     "retirees": -1
    },
    {
     "renters": 1,
     "families": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B3_08",
  "title": "Student Debt and Free TAFE",
  "question": "Graduates are drowning in student debt and tradies want more TAFE places.",
  "photo": {
   "src": "assets/img/qcards/camp_b3_08.webp",
   "alt": "Group of Australian students in school uniforms holding protest signs outdoors.",
   "pos": "50% 50%",
   "credit": "Photo: ABC News (see source) · ABC News · Editorial / Check rights"
  },
  "intro": "Apprentices and uni students are asking for HECS relief and free TAFE.",
  "rival": "Your rival says free TAFE is blowing out without enough completions.",
  "odds": 70,
  "opts": [
   "Hold a TAFE & campus listening session",
   "Champion debt relief on youth radio",
   "Sign up young volunteers on campus"
  ],
  "stories": [
   "Apprentices and students want to see real backing for skills.",
   "High odds of a warm reception if you keep the pitch focused on jobs.",
   "Campus sign-ups give your crew fresh energy and PP."
  ],
  "fx": [
   {
    "kept": 12,
    "broken": -24
   },
   {
    "win": 20,
    "lose": -15,
    "supportWin": 4
   },
   {
    "pts": 2,
    "pp": 6,
    "unity": 6
   }
  ],
  "groups": [
   {
    "renters": 1,
    "tradies": 1
   },
   {
    "renters": 1
   },
   {
    "tradies": -1
   },
   {
    "renters": 1
   }
  ],
  "alt": {
   "odds": 60,
   "opts": [
    "Host an apprentices & tradies forum",
    "Pitch tool-allowance boosts on talkback",
    "Back a local skills-centre open day"
   ],
   "stories": [
    "Apprentices want help with tool costs as much as tuition.",
    "Talking practical apprentice support wins tradies on talkback.",
    "Supporting a local skills open day builds Unity and PP."
   ],
   "fx": [
    {
     "kept": 13,
     "broken": -25,
     "standing": 1
    },
    {
     "win": 23,
     "lose": -18,
     "calmWin": 3
    },
    {
     "pts": 3,
     "unity": 7,
     "pp": 5
    }
   ],
   "groups": [
    {
     "tradies": 1
    },
    {
     "tradies": 1,
     "renters": 1
    },
    {
     "tradies": -1
    },
    {
     "tradies": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B3_09",
  "title": "Public School Funding",
  "question": "Teachers are leaving and classroom behaviour is the talk of the staffroom.",
  "photo": {
   "src": "assets/img/qcards/camp_b3_09.webp",
   "alt": "Australian Prime Minister Anthony Albanese speaking at a press conference regarding school funding, flanked by colleagues.",
   "pos": "50% 65%",
   "credit": "Photo: aspa.asn.au (see source) · aspa.asn.au · Editorial / Check rights"
  },
  "intro": "Local public schools are still waiting on full funding and new classrooms.",
  "rival": "Your rival is warning against cutting independent school support.",
  "odds": 65,
  "opts": [
   "Promise a parents & teachers forum",
   "Push full public funding on TV",
   "Spend 8 PP on a schools mail-out"
  ],
  "stories": [
   "Parents and teachers will turn out in force for a public-school forum.",
   "Taking the funding fight to TV wins families if you dodge private-school traps.",
   "A targeted schools mail-out lands cleanly with local parents."
  ],
  "fx": [
   {
    "kept": 13,
    "broken": -25,
    "standing": 1
   },
   {
    "win": 23,
    "lose": -18,
    "supportWin": 4
   },
   {
    "pts": 15,
    "ppCost": 8,
    "support": 4
   }
  ],
  "groups": [
   {
    "families": 1
   },
   {
    "families": 1,
    "multicultural": 1
   },
   {
    "families": -1
   },
   {
    "families": 1
   }
  ],
  "alt": {
   "odds": 55,
   "opts": [
    "Hold a school-facilities listening session",
    "Challenge your rival’s school cuts on radio",
    "Rally P&C volunteers for a weekend stall"
   ],
   "stories": [
    "Parents tired of demountables will show up in force.",
    "Pressing your rival on school capital works can flip undecided parents.",
    "Working alongside P&C volunteers boosts branch morale and PP."
   ],
   "fx": [
    {
     "kept": 12,
     "broken": -24
    },
    {
     "win": 26,
     "lose": -20,
     "calmWin": 4
    },
    {
     "pts": 2,
     "pp": 6,
     "unity": 6
    }
   ],
   "groups": [
    {
     "families": 1
    },
    {
     "families": 1
    },
    {
     "families": -1
    },
    {
     "families": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B3_11",
  "title": "Youth Crime and Bail Laws",
  "question": "Youth crime and bail laws dominate talkback.",
  "photo": {
   "src": "assets/img/qcards/camp_b3_11.webp",
   "alt": "Protesters marching on an Australian street carrying banners and signs demanding zero tolerance on youth crime and calling to be a voice for victims.",
   "pos": "50% 60%",
   "credit": "Photo: kyfreepress.com.au (see source) · kyfreepress.com.au · Editorial / Check rights"
  },
  "intro": "Shopfronts and neighbours are rattled by a spate of late-night break-ins.",
  "rival": "Your rival is demanding tougher bail laws outside the local police station.",
  "odds": 50,
  "opts": [
   "Hold a community safety forum",
   "Back tougher bail & lighting on air",
   "Work with local clubs & youth groups"
  ],
  "stories": [
   "Residents want to feel heard on street lighting and policing.",
   "Sounding tough on air can win anxious suburbs or look purely reactive.",
   "Backing community clubs keeps local leaders onside and calms Unity."
  ],
  "fx": [
   {
    "kept": 12,
    "broken": -26
   },
   {
    "win": 26,
    "lose": -22,
    "calmWin": 4
   },
   {
    "pts": 0,
    "unity": 8,
    "pp": 5
   }
  ],
  "groups": [
   {
    "families": 1,
    "retirees": 1
   },
   {
    "retirees": 1,
    "tradies": 1
   },
   {
    "renters": -1
   },
   {
    "multicultural": 1
   }
  ],
  "alt": {
   "odds": 60,
   "opts": [
    "Convene a neighbourhood watch & youth forum",
    "Pitch 24/7 police-station hours on radio",
    "Spend 8 PP on a local street-lighting push"
   ],
   "stories": [
    "Locals want practical street lighting and youth diversion, not slogans.",
    "Pledging visible local policing hours plays well on morning radio.",
    "Backing a concrete street-lighting pledge calms anxious streets."
   ],
   "fx": [
    {
     "kept": 13,
     "broken": -25,
     "standing": 1
    },
    {
     "win": 23,
     "lose": -18,
     "supportWin": 4
    },
    {
     "pts": 15,
     "ppCost": 8,
     "support": 4
    }
   ],
   "groups": [
    {
     "retirees": 1,
     "families": 1
    },
    {
     "retirees": 1,
     "families": 1
    },
    {
     "renters": -1
    },
    {
     "families": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B3_14",
  "title": "ABC Funding and Regional Newspapers",
  "question": "The ABC wants secure funding, and regional newspapers keep closing.",
  "photo": {
   "src": "assets/img/qcards/camp_b3_14.webp",
   "alt": "A sunlit regional Australian main street lined with historic two-story buildings, verandas, and parked cars under a clear blue sky.",
   "pos": "50% 60%",
   "credit": "Photo: denisbin from Adelaide, Australia · Wikimedia Commons · CC BY-SA 2.0"
  },
  "intro": "Local radio and the town paper are cutting shifts just as the campaign heats up.",
  "rival": "Your rival is accusing the public broadcaster of city bias.",
  "odds": 65,
  "opts": [
   "Meet local journalists at a forum",
   "Defend local & regional media on air",
   "Buy local-paper ad space (−8 PP)"
  ],
  "stories": [
   "Locals rely on the town paper and ABC for emergency and council news.",
   "Backing local journalism plays well on air outside the capital cities.",
   "Supporting the local masthead directly earns goodwill and reach."
  ],
  "fx": [
   {
    "kept": 11,
    "broken": -22
   },
   {
    "win": 20,
    "lose": -16,
    "supportWin": 4
   },
   {
    "pts": 16,
    "ppCost": 8,
    "support": 3
   }
  ],
  "groups": [
   {
    "rural": 1
   },
   {
    "rural": 1,
    "retirees": 1
   },
   {
    "rural": -1
   },
   {
    "rural": 1
   }
  ],
  "alt": {
   "odds": 55,
   "opts": [
    "Host a local-voices listening session",
    "Call out city-centric media cuts on TV",
    "Meet community-radio volunteers quietly"
   ],
   "stories": [
    "Community radio and local reporters want secure regional funding.",
    "Taking the fight to evening TV raises your profile across the district.",
    "Backing community radio volunteers builds warm local goodwill."
   ],
   "fx": [
    {
     "kept": 12,
     "broken": -23,
     "standing": 1
    },
    {
     "win": 24,
     "lose": -19,
     "calmWin": 3
    },
    {
     "pts": 3,
     "unity": 7,
     "pp": 4
    }
   ],
   "groups": [
    {
     "rural": 1,
     "multicultural": 1
    },
    {
     "rural": 1
    },
    {
     "rural": -1
    },
    {
     "multicultural": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B3_24",
  "title": "Regional Bank Branch Closures",
  "question": "Another country town has lost its last bank branch.",
  "photo": {
   "src": "assets/img/qcards/camp_b3_24.webp",
   "alt": "A close-up of a closed Bankwest branch door showing a closure notice sign pasted to the glass.",
   "pos": "50% 15%",
   "credit": "Photo: ABC News (see source) · ABC News · Editorial / Check rights"
  },
  "intro": "Another high-street bank branch has announced it is shutting its doors.",
  "rival": "Your rival is demanding a royal commission into branch closures.",
  "odds": 70,
  "opts": [
   "Host a town-hall bank protest",
   "Blast big bank closures on talkback",
   "Back local post-office banking quietly"
  ],
  "stories": [
   "Older residents and small shops are furious about losing face-to-face banking.",
   "Bank-bashing on talkback is popular and low-risk if you keep it crisp.",
   "Working with local post offices and traders builds steady support."
  ],
  "fx": [
   {
    "kept": 14,
    "broken": -24,
    "standing": 1
   },
   {
    "win": 21,
    "lose": -15,
    "supportWin": 4
   },
   {
    "pts": 4,
    "pp": 6,
    "unity": 4
   }
  ],
  "groups": [
   {
    "retirees": 1,
    "rural": 1
   },
   {
    "retirees": 1,
    "tradies": 1
   },
   {
    "tradies": -1
   },
   {
    "retirees": 1
   }
  ],
  "alt": {
   "odds": 60,
   "opts": [
    "Hold a small-business banking forum",
    "Demand regional-branch guarantees on TV",
    "Spend 8 PP on a Save Our Branch petition"
   ],
   "stories": [
    "Local traders and seniors want cash and face-to-face service kept.",
    "Demanding minimum branch-service laws on TV wins strong applause.",
    "Funding a local petition drive rallies retirees and traders behind you."
   ],
   "fx": [
    {
     "kept": 13,
     "broken": -25
    },
    {
     "win": 24,
     "lose": -18,
     "calmWin": 4
    },
    {
     "pts": 16,
     "ppCost": 8,
     "support": 5
    }
   ],
   "groups": [
    {
     "tradies": 1,
     "retirees": 1
    },
    {
     "retirees": 1,
     "rural": 1
    },
    {
     "tradies": -1
    },
    {
     "retirees": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B3_26",
  "title": "Food or Energy: Solar on Farmland",
  "question": "Solar and wind farms are going up on prime cropping land.",
  "photo": {
   "src": "assets/img/qcards/camp_b3_26.webp",
   "alt": "Rows of solar panels installed in an open rural Australian landscape under a blue sky with scattered clouds.",
   "pos": "50% 100%",
   "credit": "Photo: MrMosely · Wikimedia Commons · CC0"
  },
  "intro": "A proposed solar farm on prime grazing land has divided the district.",
  "rival": "Your rival is backing farmers against large-scale transmission lines.",
  "odds": 55,
  "opts": [
   "Hold a landholders’ listening session",
   "Pitch co-existence & rebates on air",
   "Meet local farmers privately first"
  ],
  "stories": [
   "Farmers and townsfolk want to be consulted before pegs go in the ground.",
   "Going on air risks pleasing neither side unless your pitch is sharp.",
   "Quietly listening to farm groups prevents an ugly local backlash."
  ],
  "fx": [
   {
    "kept": 13,
    "broken": -26,
    "standing": 1
   },
   {
    "win": 24,
    "lose": -21,
    "calmWin": 3
   },
   {
    "pts": 2,
    "unity": 7,
    "pp": 5
   }
  ],
  "groups": [
   {
    "rural": 1
   },
   {
    "rural": 1
   },
   {
    "rural": -1
   },
   {
    "rural": 1
   }
  ],
  "alt": {
   "odds": 65,
   "opts": [
    "Convene a rural-grids & droughts forum",
    "Back rooftop solar over prime farmland on air",
    "Spend 8 PP on a farm-transition fact sheet"
   ],
   "stories": [
    "Landholders want clear compensation and fire-access rules.",
    "Backing rooftop solar and brownfield sites plays cleanly on local radio.",
    "Sending clear transition facts to rural letterboxes calms anxiety."
   ],
   "fx": [
    {
     "kept": 12,
     "broken": -24
    },
    {
     "win": 21,
     "lose": -16,
     "supportWin": 4
    },
    {
     "pts": 15,
     "ppCost": 8,
     "support": 4
    }
   ],
   "groups": [
    {
     "rural": 1
    },
    {
     "rural": 1,
     "families": 1
    },
    {
     "rural": -1
    },
    {
     "rural": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B3_27",
  "title": "Regional Doctor Shortages",
  "question": "Country towns cannot find a GP who bulk-bills.",
  "photo": {
   "src": "assets/img/qcards/camp_b3_27.webp",
   "alt": "Three people talking outside a regional Australian health clinic discussing doctor shortages.",
   "pos": "50% 100%",
   "credit": "Photo: bendigoadvertiser.com.au (see source) · bendigoadvertiser.com.au · Editorial / Check rights"
  },
  "intro": "Residents are waiting three weeks for a GP and bulk-billing has vanished.",
  "rival": "Your rival is outside the local clinic blaming Medicare freeze decisions.",
  "odds": 70,
  "opts": [
   "Promise a local health forum",
   "Launch a bulk-billing blitz on air",
   "Spend 10 PP on a GP clinic pledge flyer"
  ],
  "stories": [
   "Every family and retiree in the seat feels the GP shortage.",
   "Health is fertile ground on air if you have clear clinic numbers.",
   "Putting funds behind a clear local health pledge lands strongly."
  ],
  "fx": [
   {
    "kept": 15,
    "broken": -26,
    "standing": 1
   },
   {
    "win": 22,
    "lose": -16,
    "supportWin": 5
   },
   {
    "pts": 18,
    "ppCost": 10,
    "support": 5
   }
  ],
  "groups": [
   {
    "families": 1,
    "retirees": 1
   },
   {
    "families": 1,
    "retirees": 1
   },
   {
    "families": -1
   },
   {
    "retirees": 1
   }
  ],
  "alt": {
   "odds": 55,
   "opts": [
    "Host an urgent-care clinic listening session",
    "Challenge the health minister live on TV",
    "Organise a local nurses & doctors roundtable"
   ],
   "stories": [
    "Families want an after-hours clinic so they aren’t stuck in ED.",
    "Going head-to-head on TV carries higher risk for a bigger local swing.",
    "Listening to local GPs and nurses builds credibility and Unity."
   ],
   "fx": [
    {
     "kept": 13,
     "broken": -25
    },
    {
     "win": 27,
     "lose": -21,
     "calmWin": 4
    },
    {
     "pts": 3,
     "unity": 8,
     "pp": 5
    }
   ],
   "groups": [
    {
     "families": 1
    },
    {
     "families": 1,
     "retirees": 1
    },
    {
     "retirees": -1
    },
    {
     "families": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B3_40",
  "title": "A Hot-Mic Gaffe at a Bakery",
  "question": "A hot microphone caught your unguarded comment at a suburban bakery.",
  "photo": {
   "src": "assets/img/qcards/camp_b3_40.webp",
   "alt": "An Australian radio broadcaster speaking into studio microphones while wearing headphones.",
   "pos": "50% 100%",
   "credit": "Photo: ABC News (see source) · ABC News · Editorial / Check rights"
  },
  "intro": "A boom mic caught a sharp remark outside a local bakery this morning.",
  "rival": "Your rival’s team has already turned the clip into an ad.",
  "odds": 45,
  "opts": [
   "Front locals at a street listening session",
   "Laugh it off and pivot on evening news",
   "Spend 8 PP to swamp the feed with policy"
  ],
  "stories": [
   "Showing up in person takes the sting out of a clipped soundbite.",
   "Pivoting on evening news is a 45% gamble: nail it or wear it all week.",
   "Flooding local feeds with positive clips buries the gaffe fast."
  ],
  "fx": [
   {
    "kept": 10,
    "broken": -28
   },
   {
    "win": 28,
    "lose": -24,
    "unityLose": 5
   },
   {
    "pts": 4,
    "ppCost": 8,
    "calm": 4
   }
  ],
  "groups": [
   {
    "tradies": 1
   },
   {
    "families": 1
   },
   {
    "families": -1,
    "tradies": -1
   },
   {
    "tradies": 1
   }
  ],
  "alt": {
   "odds": 60,
   "opts": [
    "Host a coffee-and-chats morning at the bakery",
    "Own the slip-up on morning talkback",
    "Rally branch helpers for a positive door-knock"
   ],
   "stories": [
    "Going back to the same bakery disarms the story face to face.",
    "Morning talkback gives fairer odds if you’re self-deprecating.",
    "Putting boots on the ground shifts the conversation back to costs."
   ],
   "fx": [
    {
     "kept": 12,
     "broken": -27,
     "standing": 1
    },
    {
     "win": 22,
     "lose": -18,
     "supportWin": 4
    },
    {
     "pts": 0,
     "unity": 8,
     "pp": 5
    }
   ],
   "groups": [
    {
     "tradies": 1,
     "families": 1
    },
    {
     "tradies": 1
    },
    {
     "families": -1
    },
    {
     "families": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B3_43",
  "title": "The Marginal-Seat Grants Row",
  "question": "Your marginal-seat grants are being called a rort.",
  "photo": {
   "src": "assets/img/qcards/camp_b3_43.webp",
   "alt": "Senator Bridget McKenzie clenched fists in excitement during a parliamentary committee hearing.",
   "pos": "50% 15%",
   "credit": "Photo: ABC News (see source) · ABC News · Editorial / Check rights"
  },
  "intro": "Critics say sporting-club grants are flowing only to marginal seats.",
  "rival": "Your rival is accusing the government of pork-barrelling at a footy oval.",
  "odds": 55,
  "opts": [
   "Hold an open community-grants forum",
   "Defend local club upgrades on radio",
   "Meet club presidents privately"
  ],
  "stories": [
   "Local clubs want fair, transparent rules for oval and netball upgrades.",
   "Defending club upgrades on air works if you don’t sound defensive.",
   "A quiet word with club presidents keeps volunteers onside."
  ],
  "fx": [
   {
    "kept": 12,
    "broken": -24
   },
   {
    "win": 24,
    "lose": -20,
    "supportWin": 4
   },
   {
    "pts": 0,
    "unity": 7,
    "pp": 6
   }
  ],
  "groups": [
   {
    "families": 1,
    "tradies": 1
   },
   {
    "families": 1
   },
   {
    "retirees": -1
   },
   {
    "tradies": 1
   }
  ],
  "alt": {
   "odds": 65,
   "opts": [
    "Convene a transparent-grants listening session",
    "Back independent audit rules on morning radio",
    "Spend 8 PP on a local-projects scorecard"
   ],
   "stories": [
    "Volunteers and coaches want merit-based funding for every club.",
    "Backing independent grant rules plays cleanly on morning radio.",
    "Publishing a clear local-projects scorecard puts rivals on the back foot."
   ],
   "fx": [
    {
     "kept": 13,
     "broken": -24,
     "standing": 1
    },
    {
     "win": 21,
     "lose": -16,
     "calmWin": 3
    },
    {
     "pts": 15,
     "ppCost": 8,
     "support": 4
    }
   ],
   "groups": [
    {
     "families": 1,
     "rural": 1
    },
    {
     "families": 1,
     "tradies": 1
    },
    {
     "tradies": -1
    },
    {
     "families": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B4_02",
  "title": "The Insurance Affordability Crisis",
  "question": "Home and strata insurance bills have doubled in flood- and fire-prone suburbs.",
  "photo": {
   "src": "assets/img/qcards/camp_b4_02.webp",
   "alt": "A shopper selecting fresh vegetables in the produce aisle of an Australian supermarket.",
   "pos": "50% 50%",
   "credit": "Photo: ABC News (see source) · ABC News · Editorial / Check rights"
  },
  "intro": "Home and contents premiums have doubled for streets near the creek.",
  "rival": "Your rival is calling for a federal reinsurance pool.",
  "odds": 65,
  "opts": [
   "Convene a flood-insurance forum",
   "Back premium relief on evening news",
   "Circulate a local insurance survey"
  ],
  "stories": [
   "Affected homeowners will pack the room with renewal notices in hand.",
   "Calling out insurers on evening news plays strongly across the suburbs.",
   "Collecting local renewal data builds your war chest and community ties."
  ],
  "fx": [
   {
    "kept": 14,
    "broken": -25,
    "standing": 1
   },
   {
    "win": 22,
    "lose": -17,
    "supportWin": 4
   },
   {
    "pts": 3,
    "pp": 7,
    "unity": 3
   }
  ],
  "groups": [
   {
    "families": 1,
    "rural": 1
   },
   {
    "families": 1
   },
   {
    "rural": -1
   },
   {
    "families": 1
   }
  ],
  "alt": {
   "odds": 55,
   "opts": [
    "Host a flood-mitigation listening session",
    "Demand insurer price caps on talkback",
    "Spend 10 PP on a flood-levy & insurance brief"
   ],
   "stories": [
    "Streets near the creek want drainage upgrades alongside cheaper cover.",
    "Taking on insurance giants on talkback can land a big suburban swing.",
    "Funding a local mitigation brief shows you’ve done the homework."
   ],
   "fx": [
    {
     "kept": 13,
     "broken": -25
    },
    {
     "win": 26,
     "lose": -20,
     "calmWin": 4
    },
    {
     "pts": 18,
     "ppCost": 10,
     "support": 5
    }
   ],
   "groups": [
    {
     "families": 1
    },
    {
     "families": 1,
     "rural": 1
    },
    {
     "families": -1
    },
    {
     "rural": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B4_03",
  "title": "The Minimum Wage",
  "question": "The minimum wage decision is due, and small businesses are nervous.",
  "photo": {
   "src": "assets/img/qcards/camp_b4_03.webp",
   "alt": "Australian workers holding union placards at a rally calling for a pay rise",
   "pos": "50% 100%",
   "credit": "Photo: heraldsun.com.au (see source) · heraldsun.com.au · Editorial / Check rights"
  },
  "intro": "Retail and hospitality staff are watching the minimum-wage debate closely.",
  "rival": "Your rival warns big wage rises could cost casual shifts at small cafés.",
  "odds": 60,
  "opts": [
   "Host a workers & cafés roundtable",
   "Back a real-terms wage rise on air",
   "Rally union & branch volunteers"
  ],
  "stories": [
   "Both staff and café owners want a fair hearing.",
   "Backing a wage rise wins workers on air, though small-biz owners watch closely.",
   "Turning out branch and union helpers builds Unity and PP."
  ],
  "fx": [
   {
    "kept": 12,
    "broken": -25
   },
   {
    "win": 23,
    "lose": -19,
    "supportWin": 5
   },
   {
    "pts": 0,
    "unity": 9,
    "pp": 5
   }
  ],
  "groups": [
   {
    "renters": 1,
    "tradies": 1
   },
   {
    "renters": 1
   },
   {
    "tradies": -1
   },
   {
    "multicultural": 1
   }
  ],
  "alt": {
   "odds": 50,
   "opts": [
    "Hold a casual-workers listening session",
    "Debate penalty rates on evening TV",
    "Spend 8 PP on a local-jobs & pay flyer"
   ],
   "stories": [
    "Shift workers want secure hours as well as fair hourly rates.",
    "Debating penalty rates on TV is polarising: big win or small-biz pushback.",
    "A balanced flyer on local jobs and fair pay lands well in retail strips."
   ],
   "fx": [
    {
     "kept": 13,
     "broken": -25,
     "standing": 1
    },
    {
     "win": 27,
     "lose": -22,
     "calmWin": 4
    },
    {
     "pts": 15,
     "ppCost": 8,
     "support": 4
    }
   ],
   "groups": [
    {
     "renters": 1,
     "multicultural": 1
    },
    {
     "renters": 1
    },
    {
     "tradies": -1
    },
    {
     "renters": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B4_04",
  "title": "Rules for the Gig Economy",
  "question": "Rideshare and delivery riders want minimum pay and insurance.",
  "photo": {
   "src": "assets/img/qcards/camp_b4_04.webp",
   "alt": "A gig economy delivery worker wearing a helmet and high-vis yellow jacket sitting on a bench next to their delivery bicycle on a city street.",
   "pos": "50% 0%",
   "credit": "Photo: ABC News (see source) · ABC News · Editorial / Check rights"
  },
  "intro": "Delivery riders and casuals are demanding minimum standards on app work.",
  "rival": "Your rival says new rules will push up takeaway fees for families.",
  "odds": 60,
  "opts": [
   "Meet gig riders at a listening session",
   "Pitch minimum rider standards on TV",
   "Brief local restaurants privately"
  ],
  "stories": [
   "Riders and multicultural workers want basic safety and pay floors.",
   "Winning the fairness argument on TV boosts Support; losing looks costly.",
   "Reassuring local eateries keeps small-business owners calm."
  ],
  "fx": [
   {
    "kept": 12,
    "broken": -24
   },
   {
    "win": 22,
    "lose": -18,
    "supportWin": 4
   },
   {
    "pts": 2,
    "pp": 6,
    "unity": 4
   }
  ],
  "groups": [
   {
    "multicultural": 1,
    "renters": 1
   },
   {
    "multicultural": 1
   },
   {
    "families": -1
   },
   {
    "tradies": 1
   }
  ],
  "alt": {
   "odds": 70,
   "opts": [
    "Convene a small-café & app-delivery forum",
    "Back fair delivery fees on local radio",
    "Meet multicultural rider groups quietly"
   ],
   "stories": [
    "Bringing riders and local cafés together shows practical leadership.",
    "Talking fair fees on local radio gets a warm, low-risk hearing.",
    "Listening quietly to rider associations builds strong community trust."
   ],
   "fx": [
    {
     "kept": 13,
     "broken": -24,
     "standing": 1
    },
    {
     "win": 20,
     "lose": -15,
     "supportWin": 4
    },
    {
     "pts": 3,
     "unity": 7,
     "pp": 5
    }
   ],
   "groups": [
    {
     "multicultural": 1,
     "tradies": 1
    },
    {
     "multicultural": 1
    },
    {
     "tradies": -1
    },
    {
     "multicultural": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B4_08",
  "title": "Builder Collapses",
  "question": "Builders are collapsing and leaving families with half-built homes.",
  "photo": {
   "src": "assets/img/qcards/camp_b4_08.webp",
   "alt": "A full green skip bin filled with construction waste sits in the foreground with unfinished modern homes in the background under an overcast sky.",
   "pos": "50% 55%",
   "credit": "Photo: ABC News (see source) · ABC News · Editorial / Check rights"
  },
  "intro": "Half-built frames sit idle after another regional builder went under.",
  "rival": "Your rival is standing outside a stalled estate blaming construction costs.",
  "odds": 65,
  "opts": [
   "Hold a homebuyers & subbies forum",
   "Demand warranty-fund reform on air",
   "Spend 8 PP on subbie & buyer outreach"
  ],
  "stories": [
   "Subcontractors and buyers left in limbo want practical answers.",
   "A sharp media pitch on warranty reform hits home.",
   "Direct outreach to affected estates builds solid local standing."
  ],
  "fx": [
   {
    "kept": 13,
    "broken": -25,
    "standing": 1
   },
   {
    "win": 23,
    "lose": -18,
    "calmWin": 3
   },
   {
    "pts": 15,
    "ppCost": 8,
    "support": 4
   }
  ],
  "groups": [
   {
    "tradies": 1,
    "families": 1
   },
   {
    "tradies": 1
   },
   {
    "families": -1
   },
   {
    "tradies": 1
   }
  ],
  "alt": {
   "odds": 55,
   "opts": [
    "Hold a tradies & homebuyers listening session",
    "Call for builder-insolvency protections on TV",
    "Mobilise local tradie volunteers"
   ],
   "stories": [
    "Families and subbies want deposits protected when builders fold.",
    "Taking the fight to evening TV wins big if you name clear safeguards.",
    "Checking in with local subbies keeps branch morale and PP ticking up."
   ],
   "fx": [
    {
     "kept": 12,
     "broken": -24
    },
    {
     "win": 26,
     "lose": -20,
     "supportWin": 5
    },
    {
     "pts": 2,
     "unity": 7,
     "pp": 5
    }
   ],
   "groups": [
    {
     "tradies": 1
    },
    {
     "families": 1,
     "tradies": 1
    },
    {
     "tradies": -1
    },
    {
     "families": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B4_09",
  "title": "The “Pub Tax”",
  "question": "The twice-yearly beer and spirits excise rise has pubs up in arms.",
  "photo": {
   "src": "assets/img/qcards/camp_b4_09.webp",
   "alt": "A friendly young woman working behind the bar of an Australian pub covered in stickers.",
   "pos": "50% 50%",
   "credit": "Photo: ABC News (see source) · ABC News · Editorial / Check rights"
  },
  "intro": "Publicans and regulars are grumbling about the twice-yearly beer excise.",
  "rival": "Your rival is pulling a schooner at the front bar promising a freeze.",
  "odds": 70,
  "opts": [
   "Drop into a front-bar listening session",
   "Back a pub-tax freeze on local radio",
   "Meet local hospitality owners"
  ],
  "stories": [
   "A relaxed front-bar session wins regulars without overpromising.",
   "High odds on local radio—everyone hates an automatic beer-tax hike.",
   "Checking in with local venues builds war-chest support."
  ],
  "fx": [
   {
    "kept": 11,
    "broken": -22
   },
   {
    "win": 20,
    "lose": -15,
    "supportWin": 4
   },
   {
    "pts": 2,
    "pp": 7,
    "unity": 4
   }
  ],
  "groups": [
   {
    "tradies": 1
   },
   {
    "tradies": 1,
    "rural": 1
   },
   {
    "tradies": -1
   },
   {
    "tradies": 1
   }
  ],
  "alt": {
   "odds": 60,
   "opts": [
    "Host a hospitality & clubs forum",
    "Pitch craft-brewer excise relief on TV",
    "Shout the branch volunteers a quiet debrief"
   ],
   "stories": [
    "Local publicans and club managers will pack the room.",
    "Backing local brewers on TV plays well across outer suburbs and regions.",
    "Keeping branch volunteers energised adds Unity and war-chest PP."
   ],
   "fx": [
    {
     "kept": 13,
     "broken": -24,
     "standing": 1
    },
    {
     "win": 23,
     "lose": -18,
     "calmWin": 3
    },
    {
     "pts": 0,
     "unity": 8,
     "pp": 5
    }
   ],
   "groups": [
    {
     "tradies": 1,
     "rural": 1
    },
    {
     "tradies": 1
    },
    {
     "retirees": -1
    },
    {
     "tradies": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B4_11",
  "title": "Childcare Safety and Fee Caps",
  "question": "A childcare safety scandal has parents demanding audits and fee caps.",
  "photo": {
   "src": "assets/img/qcards/camp_b3_13.webp",
   "alt": "A suburban Australian shopping strip with parked cars and local businesses under a clear blue sky.",
   "pos": "50% 40%",
   "credit": "Photo: Nick-D · Wikimedia Commons · CC BY-SA 4.0"
  },
  "intro": "Parents are shaken by safety reports and rising daily childcare fees.",
  "rival": "Your rival is demanding tougher centre inspections and fee transparency.",
  "odds": 65,
  "opts": [
   "Convene a local parents’ forum",
   "Pitch national safety & fee caps on air",
   "Send a quiet brief to local centres"
  ],
  "stories": [
   "Families want clear answers on both safety standards and fees.",
   "Strong media pitch if you lead with child safety and educator pay.",
   "Keeping local centres briefed avoids alarm while building Unity."
  ],
  "fx": [
   {
    "kept": 13,
    "broken": -25,
    "standing": 1
   },
   {
    "win": 23,
    "lose": -18,
    "supportWin": 5
   },
   {
    "pts": 3,
    "unity": 7,
    "pp": 4
   }
  ],
  "groups": [
   {
    "families": 1
   },
   {
    "families": 1,
    "multicultural": 1
   },
   {
    "families": -1
   },
   {
    "families": 1
   }
  ],
  "alt": {
   "odds": 55,
   "opts": [
    "Hold a family-daycare listening session",
    "Demand national childcare-safety audits on TV",
    "Spend 8 PP on a local-centres safety brief"
   ],
   "stories": [
    "Parents and home-based carers want practical, local oversight.",
    "Demanding tougher national audits on TV raises the stakes.",
    "Sending a clear safety & fee brief to local families builds trust."
   ],
   "fx": [
    {
     "kept": 12,
     "broken": -24
    },
    {
     "win": 26,
     "lose": -20,
     "calmWin": 4
    },
    {
     "pts": 15,
     "ppCost": 8,
     "support": 4
    }
   ],
   "groups": [
    {
     "families": 1
    },
    {
     "families": 1
    },
    {
     "families": -1
    },
    {
     "multicultural": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B4_14",
  "title": "Dental Care in Medicare",
  "question": "Dental care is the one big gap in Medicare.",
  "photo": {
   "src": "assets/img/qcards/camp_b4_14.webp",
   "alt": "An aerial view of the large Royal Melbourne Hospital complex surrounded by city streets and buildings.",
   "pos": "50% 35%",
   "credit": "Photo: WalkingMelbourne (talk) · Wikimedia Commons · CC BY 3.0"
  },
  "intro": "Retirees and families are putting off dental visits because of gap fees.",
  "rival": "Your rival asks how a dental expansion will be paid for.",
  "odds": 70,
  "opts": [
   "Hold a seniors’ dental listening session",
   "Champion dental in Medicare on TV",
   "Distribute dental-cost leaflets quietly"
  ],
  "stories": [
   "Seniors and low-income families see dental care as overdue.",
   "Popular on TV if you handle the costing question cleanly.",
   "Quiet leafleting builds steady support and branch morale."
  ],
  "fx": [
   {
    "kept": 14,
    "broken": -24,
    "standing": 1
   },
   {
    "win": 22,
    "lose": -16,
    "supportWin": 5
   },
   {
    "pts": 3,
    "pp": 6,
    "unity": 4
   }
  ],
  "groups": [
   {
    "retirees": 1,
    "families": 1
   },
   {
    "retirees": 1,
    "renters": 1
   },
   {
    "retirees": -1
   },
   {
    "retirees": 1
   }
  ],
  "alt": {
   "odds": 60,
   "opts": [
    "Convene a community-health & dental forum",
    "Back kids & pensioners dental first on radio",
    "Spend 10 PP on a Medicare-dental mailer"
   ],
   "stories": [
    "Targeting kids and pensioners first makes the promise feel achievable.",
    "Phasing dental in for seniors and kids plays cleanly on morning radio.",
    "A crisp Medicare-dental mailer lands well with retirees and parents."
   ],
   "fx": [
    {
     "kept": 13,
     "broken": -24
    },
    {
     "win": 24,
     "lose": -18,
     "calmWin": 3
    },
    {
     "pts": 17,
     "ppCost": 10,
     "support": 5
    }
   ],
   "groups": [
    {
     "retirees": 1
    },
    {
     "retirees": 1,
     "families": 1
    },
    {
     "families": -1
    },
    {
     "retirees": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B4_15",
  "title": "Power Bill Rebates or Tariff Reform",
  "question": "Power-bill relief is ending, and network charges are the real problem.",
  "photo": {
   "src": "assets/img/qcards/camp_b4_15.webp",
   "alt": "A wind farm with numerous large wind turbines set across rolling green and golden hills under a clear blue sky, with a winding country road in the foreground.",
   "pos": "50% 100%",
   "credit": "Photo: Nick-D · Wikimedia Commons · CC BY-SA 4.0"
  },
  "intro": "Quarterly power bills have landed and households are comparing rebate offers.",
  "rival": "Your rival says temporary rebates just mask structural price rises.",
  "odds": 65,
  "opts": [
   "Promise a household-bills forum",
   "Pitch targeted bill relief on air",
   "Spend 10 PP on a bill-relief mail-out"
  ],
  "stories": [
   "Retirees and families want to know when relief hits their next bill.",
   "A clear pitch on bill relief wins breakfast listeners.",
   "A targeted mail-out lands directly on kitchen tables."
  ],
  "fx": [
   {
    "kept": 13,
    "broken": -25
   },
   {
    "win": 22,
    "lose": -17,
    "supportWin": 4
   },
   {
    "pts": 17,
    "ppCost": 10,
    "support": 5
   }
  ],
  "groups": [
   {
    "families": 1,
    "retirees": 1
   },
   {
    "families": 1
   },
   {
    "retirees": -1
   },
   {
    "families": 1
   }
  ],
  "alt": {
   "odds": 55,
   "opts": [
    "Hold a pensioners & renters energy forum",
    "Challenge power-tariff hikes on evening TV",
    "Distribute energy-rebate check-sheets"
   ],
   "stories": [
    "Retirees and renters want help navigating confusing time-of-use tariffs.",
    "Taking on tariff hikes on evening TV can win big or invite costings scrutiny.",
    "Handing out rebate check-sheets builds goodwill and war-chest PP."
   ],
   "fx": [
    {
     "kept": 14,
     "broken": -25,
     "standing": 1
    },
    {
     "win": 26,
     "lose": -21,
     "supportWin": 5
    },
    {
     "pts": 3,
     "pp": 6,
     "unity": 4
    }
   ],
   "groups": [
    {
     "retirees": 1,
     "renters": 1
    },
    {
     "families": 1,
     "retirees": 1
    },
    {
     "retirees": -1
    },
    {
     "retirees": 1
    }
   ]
  }
 },
 {
  "id": "CAMP_B4_21",
  "title": "Buses, Ferries and Commuter Car Parks",
  "question": "Outer suburbs want buses, ferries and car parks at the station.",
  "photo": {
   "src": "assets/img/qcards/camp_b4_21.webp",
   "alt": "A view of the Kellyville commuter car park underneath a concrete transport overpass with parked cars in Australia.",
   "pos": "50% 100%",
   "credit": "Photo: MDRX · Wikimedia Commons · CC BY-SA 4.0"
  },
  "intro": "Overflowing station car parks and late buses are frustrating daily commuters.",
  "rival": "Your rival is handing out flyers at the bus interchange.",
  "odds": 65,
  "opts": [
   "Hold a commuter car-park forum",
   "Pitch more buses & rail parking on air",
   "Survey commuters at the morning stop"
  ],
  "stories": [
   "Commuters will show up if you commit to fixing the morning bottleneck.",
   "Good odds on air when you talk practical local bus and parking fixes.",
   "Surveying morning commuters builds your war chest and Unity."
  ],
  "fx": [
   {
    "kept": 13,
    "broken": -24,
    "standing": 1
   },
   {
    "win": 22,
    "lose": -16,
    "calmWin": 3
   },
   {
    "pts": 3,
    "pp": 6,
    "unity": 5
   }
  ],
  "groups": [
   {
    "families": 1,
    "renters": 1
   },
   {
    "families": 1,
    "multicultural": 1
   },
   {
    "families": -1
   },
   {
    "renters": 1
   }
  ],
  "alt": {
   "odds": 55,
   "opts": [
    "Host a late-night commuters listening session",
    "Back express-bus lanes on evening TV",
    "Spend 8 PP on a local-transit petition"
   ],
   "stories": [
    "Shift workers and students rely on safe, frequent late buses.",
    "Making the case for express buses on TV wins renters and commuters.",
    "Funding a local transit petition builds clear momentum in growth corridors."
   ],
   "fx": [
    {
     "kept": 12,
     "broken": -24
    },
    {
     "win": 25,
     "lose": -19,
     "supportWin": 5
    },
    {
     "pts": 16,
     "ppCost": 8,
     "support": 4
    }
   ],
   "groups": [
    {
     "renters": 1,
     "multicultural": 1
    },
    {
     "renters": 1,
     "families": 1
    },
    {
     "tradies": -1
    },
    {
     "families": 1
    }
   ]
  }
 }
];
export const betaStoryById:Record<string,BetaStory> = Object.fromEntries(betaStories.map(s=>[s.id,s]));
