/**
 * NI Roads — Curated Northern Ireland Road Network, Landmarks, Achievements & Demo Routes.
 * All coordinates use real WGS84 [lat, lng] waypoints across all 6 counties.
 */

export const NI_CENTER = [54.65, -6.55];
export const NI_BOUNDS = [
  [53.95, -8.35],
  [55.40, -5.30]
];

export const COUNTIES = [
  'Antrim',
  'Armagh',
  'Down',
  'Fermanagh',
  'Londonderry',
  'Tyrone'
];

export const ROAD_CATEGORIES = {
  motorway: { label: 'Motorway', xp: 200, weight: 5 },
  trunk: { label: 'A-Road', xp: 150, weight: 4 },
  scenic: { label: 'Scenic', xp: 250, weight: 4.5 },
  city: { label: 'City', xp: 100, weight: 3.5 }
};

export const NI_ROADS = [
  // ── MOTORWAYS ──────────────────────────────────────────────────────────────
  {
    id: 'm1-belfast-dungannon',
    code: 'M1',
    name: 'M1 Motorway (Belfast – Dungannon)',
    county: 'Armagh',
    counties: ['Antrim', 'Down', 'Armagh', 'Tyrone'],
    category: 'motorway',
    lengthKm: 61.2,
    coords: [
      [54.5945, -5.9398], [54.5812, -5.9690], [54.5600, -6.0030],
      [54.5250, -6.0460], [54.4995, -6.0990], [54.4820, -6.1780],
      [54.4680, -6.2710], [54.4580, -6.3450], [54.4550, -6.4320],
      [54.4760, -6.5350], [54.4960, -6.6250], [54.5040, -6.7120]
    ]
  },
  {
    id: 'm2-belfast-ballymena',
    code: 'M2',
    name: 'M2 Motorway (Belfast – Antrim)',
    county: 'Antrim',
    counties: ['Antrim'],
    category: 'motorway',
    lengthKm: 36.8,
    coords: [
      [54.6095, -5.9255], [54.6350, -5.9150], [54.6640, -5.9300],
      [54.6820, -5.9680], [54.6940, -6.0210], [54.7020, -6.0980],
      [54.7180, -6.1780], [54.7250, -6.2240], [54.7650, -6.2450],
      [54.8230, -6.2480], [54.8620, -6.2450]
    ]
  },
  {
    id: 'm3-lagan-bridge',
    code: 'M3',
    name: 'M3 Lagan Bridge',
    county: 'Down',
    counties: ['Antrim', 'Down'],
    category: 'motorway',
    lengthKm: 2.1,
    coords: [
      [54.6095, -5.9255], [54.6062, -5.9165], [54.6038, -5.9040], [54.6020, -5.8895]
    ]
  },
  {
    id: 'm5-carrickfergus',
    code: 'M5',
    name: 'M5 Shore Road Approach',
    county: 'Antrim',
    counties: ['Antrim'],
    category: 'motorway',
    lengthKm: 2.8,
    coords: [
      [54.6640, -5.9300], [54.6710, -5.9100], [54.6790, -5.8930], [54.6870, -5.8790]
    ]
  },
  {
    id: 'm12-portadown',
    code: 'M12',
    name: 'M12 Portadown Spur',
    county: 'Armagh',
    counties: ['Armagh'],
    category: 'motorway',
    lengthKm: 2.4,
    coords: [
      [54.4580, -6.3450], [54.4480, -6.3820], [54.4390, -6.4180], [54.4260, -6.4470]
    ]
  },
  {
    id: 'm22-randalstown',
    code: 'M22',
    name: 'M22 (Antrim – Randalstown)',
    county: 'Antrim',
    counties: ['Antrim'],
    category: 'motorway',
    lengthKm: 9.2,
    coords: [
      [54.7250, -6.2240], [54.7370, -6.2640], [54.7490, -6.3100], [54.7540, -6.3520]
    ]
  },
  {
    id: 'a12-westlink',
    code: 'A12',
    name: 'Belfast Westlink',
    county: 'Antrim',
    counties: ['Antrim'],
    category: 'city',
    lengthKm: 4.5,
    coords: [
      [54.5812, -5.9690], [54.5910, -5.9480], [54.5985, -5.9410],
      [54.6050, -5.9335], [54.6095, -5.9255]
    ]
  },

  // ── COUNTY ANTRIM (SCENIC & TRUNK) ─────────────────────────────────────────
  {
    id: 'a2-causeway-coastal',
    code: 'A2',
    name: 'Causeway Coastal Route (Larne – Portrush)',
    county: 'Antrim',
    counties: ['Antrim'],
    category: 'scenic',
    lengthKm: 82.0,
    coords: [
      [54.8505, -5.8165], [54.9180, -5.8620], [54.9960, -5.9860],
      [55.0680, -6.0480], [55.1450, -6.0710], [55.2030, -6.1850],
      [55.2040, -6.2410], [55.2350, -6.3220], [55.2340, -6.4180],
      [55.2360, -6.5120], [55.2110, -6.5780], [55.2055, -6.6525]
    ]
  },
  {
    id: 'a2-belfast-larne',
    code: 'A2',
    name: 'Antrim Coast Road (Whiteabbey – Larne)',
    county: 'Antrim',
    counties: ['Antrim'],
    category: 'scenic',
    lengthKm: 31.4,
    coords: [
      [54.6870, -5.8790], [54.7155, -5.8050], [54.7295, -5.7300],
      [54.7730, -5.7240], [54.8120, -5.7710], [54.8505, -5.8165]
    ]
  },
  {
    id: 'a8-belfast-larne',
    code: 'A8',
    name: 'A8 Larne Harbour Road',
    county: 'Antrim',
    counties: ['Antrim'],
    category: 'trunk',
    lengthKm: 28.0,
    coords: [
      [54.7020, -6.0200], [54.7490, -5.9820], [54.7890, -5.9250],
      [54.8250, -5.8650], [54.8505, -5.8165]
    ]
  },
  {
    id: 'a26-ballymena-coleraine',
    code: 'A26',
    name: 'A26 (Ballymena – Coleraine)',
    county: 'Antrim',
    counties: ['Antrim', 'Londonderry'],
    category: 'trunk',
    lengthKm: 44.5,
    coords: [
      [54.8620, -6.2450], [54.9220, -6.3100], [54.9850, -6.4100],
      [55.0480, -6.5120], [55.0980, -6.5980], [55.1320, -6.6660]
    ]
  },
  {
    id: 'a43-glenarriff',
    code: 'A43',
    name: 'Glenarriff Scenic Drive',
    county: 'Antrim',
    counties: ['Antrim'],
    category: 'scenic',
    lengthKm: 23.0,
    coords: [
      [54.8630, -6.2760], [54.9210, -6.1920], [54.9810, -6.1400],
      [55.0390, -6.0850], [55.0680, -6.0480]
    ]
  },
  {
    id: 'a42-ballymena-carnlough',
    code: 'A42',
    name: 'A42 Slemish Road',
    county: 'Antrim',
    counties: ['Antrim'],
    category: 'scenic',
    lengthKm: 24.8,
    coords: [
      [54.8635, -6.2700], [54.8780, -6.1680], [54.9180, -6.0900],
      [54.9620, -6.0280], [54.9960, -5.9860]
    ]
  },
  {
    id: 'dark-hedges-road',
    code: 'BREG',
    name: 'Bregagh Road (The Dark Hedges)',
    county: 'Antrim',
    counties: ['Antrim'],
    category: 'scenic',
    lengthKm: 4.2,
    coords: [
      [55.1250, -6.3650], [55.1348, -6.3806], [55.1460, -6.3950]
    ]
  },

  // ── BELFAST CITY ROADS ─────────────────────────────────────────────────────
  {
    id: 'belfast-lisburn-rd',
    code: 'A1',
    name: 'Lisburn Road',
    county: 'Antrim',
    counties: ['Antrim'],
    category: 'city',
    lengthKm: 4.1,
    coords: [
      [54.5912, -5.9325], [54.5815, -5.9445], [54.5712, -5.9558], [54.5618, -5.9672]
    ]
  },
  {
    id: 'belfast-malone-rd',
    code: 'B103',
    name: 'Malone Road',
    county: 'Antrim',
    counties: ['Antrim'],
    category: 'city',
    lengthKm: 4.6,
    coords: [
      [54.5835, -5.9355], [54.5740, -5.9430], [54.5625, -5.9502], [54.5520, -5.9555]
    ]
  },
  {
    id: 'belfast-ormeau-rd',
    code: 'A24',
    name: 'Ormeau Road',
    county: 'Down',
    counties: ['Antrim', 'Down'],
    category: 'city',
    lengthKm: 3.4,
    coords: [
      [54.5930, -5.9245], [54.5830, -5.9210], [54.5735, -5.9185], [54.5638, -5.9140]
    ]
  },
  {
    id: 'belfast-newtownards-rd',
    code: 'A20',
    name: 'Newtownards Road',
    county: 'Down',
    counties: ['Down'],
    category: 'city',
    lengthKm: 5.2,
    coords: [
      [54.5980, -5.9165], [54.5975, -5.8990], [54.5960, -5.8760], [54.5920, -5.8520]
    ]
  },
  {
    id: 'belfast-antrim-rd',
    code: 'A6',
    name: 'Antrim Road',
    county: 'Antrim',
    counties: ['Antrim'],
    category: 'city',
    lengthKm: 5.8,
    coords: [
      [54.6065, -5.9325], [54.6190, -5.9410], [54.6330, -5.9485], [54.6480, -5.9565]
    ]
  },

  // ── COUNTY DOWN ────────────────────────────────────────────────────────────
  {
    id: 'a1-lisburn-newry',
    code: 'A1',
    name: 'A1 Corridor (Lisburn – Newry)',
    county: 'Down',
    counties: ['Antrim', 'Down', 'Armagh'],
    category: 'trunk',
    lengthKm: 51.0,
    coords: [
      [54.5130, -6.0480], [54.4580, -6.0780], [54.4120, -6.1210],
      [54.3490, -6.2010], [54.2890, -6.2650], [54.2250, -6.3080],
      [54.1755, -6.3385], [54.1310, -6.3520]
    ]
  },
  {
    id: 'a2-ards-peninsula',
    code: 'A2',
    name: 'Ards Peninsula Loop',
    county: 'Down',
    counties: ['Down'],
    category: 'scenic',
    lengthKm: 48.5,
    coords: [
      [54.6595, -5.6685], [54.6455, -5.5410], [54.5850, -5.4920],
      [54.5020, -5.4680], [54.4210, -5.5120], [54.3820, -5.5540],
      [54.4420, -5.6200], [54.5120, -5.6620], [54.5910, -5.6950]
    ]
  },
  {
    id: 'a2-mourne-coast',
    code: 'A2',
    name: 'Mourne Coastal Road (Newcastle – Warrenpoint)',
    county: 'Down',
    counties: ['Down'],
    category: 'scenic',
    lengthKm: 36.2,
    coords: [
      [54.2130, -5.8900], [54.1650, -5.8980], [54.1120, -5.9480],
      [54.0630, -6.0060], [54.0750, -6.1120], [54.0980, -6.1850],
      [54.1010, -6.2520]
    ]
  },
  {
    id: 'a24-belfast-newcastle',
    code: 'A24',
    name: 'A24 (Belfast – Newcastle)',
    county: 'Down',
    counties: ['Down'],
    category: 'trunk',
    lengthKm: 45.0,
    coords: [
      [54.5638, -5.9140], [54.5120, -5.8920], [54.4620, -5.8750],
      [54.3950, -5.8820], [54.3310, -5.9120], [54.2680, -5.9160],
      [54.2130, -5.8900]
    ]
  },
  {
    id: 'a25-downpatrick-newry',
    code: 'A25',
    name: 'A25 (Downpatrick – Newry)',
    county: 'Down',
    counties: ['Down'],
    category: 'trunk',
    lengthKm: 44.2,
    coords: [
      [54.3280, -5.7160], [54.2890, -5.8020], [54.2420, -5.8620],
      [54.2250, -5.9580], [54.2110, -6.0620], [54.1980, -6.1820],
      [54.1755, -6.3385]
    ]
  },
  {
    id: 'a20-belfast-newtownards',
    code: 'A20',
    name: 'A20 (Dundonald – Newtownards)',
    county: 'Down',
    counties: ['Down'],
    category: 'trunk',
    lengthKm: 13.5,
    coords: [
      [54.5920, -5.8520], [54.5900, -5.7980], [54.5880, -5.7450], [54.5910, -5.6950]
    ]
  },
  {
    id: 'b27-spelfa-pass',
    code: 'B27',
    name: 'Spelga Pass (Mourne Mountains)',
    county: 'Down',
    counties: ['Down'],
    category: 'scenic',
    lengthKm: 22.0,
    coords: [
      [54.0630, -6.0060], [54.1150, -6.0180], [54.1650, -6.0580],
      [54.2050, -6.0820], [54.2180, -6.1220]
    ]
  },
  {
    id: 'a2-belfast-bangor',
    code: 'A2',
    name: 'A2 Belfast – Bangor Bypass',
    county: 'Down',
    counties: ['Down'],
    category: 'trunk',
    lengthKm: 19.6,
    coords: [
      [54.6020, -5.8895], [54.6210, -5.8520], [54.6410, -5.8180],
      [54.6520, -5.7680], [54.6595, -5.6685]
    ]
  },

  // ── COUNTY ARMAGH ──────────────────────────────────────────────────────────
  {
    id: 'a3-armagh-portadown',
    code: 'A3',
    name: 'A3 (Portadown – Armagh)',
    county: 'Armagh',
    counties: ['Armagh'],
    category: 'trunk',
    lengthKm: 17.5,
    coords: [
      [54.4260, -6.4470], [54.4040, -6.5120], [54.3790, -6.5820], [54.3503, -6.6528]
    ]
  },
  {
    id: 'a28-armagh-newry',
    code: 'A28',
    name: 'A28 (Armagh – Newry)',
    county: 'Armagh',
    counties: ['Armagh'],
    category: 'trunk',
    lengthKm: 31.8,
    coords: [
      [54.3503, -6.6528], [54.2980, -6.5920], [54.2620, -6.5120],
      [54.2210, -6.4180], [54.1755, -6.3385]
    ]
  },
  {
    id: 'a29-armagh-dungannon',
    code: 'A29',
    name: 'A29 (Armagh – Dungannon)',
    county: 'Armagh',
    counties: ['Armagh', 'Tyrone'],
    category: 'trunk',
    lengthKm: 22.4,
    coords: [
      [54.3503, -6.6528], [54.3980, -6.6820], [54.4510, -6.7180], [54.5040, -6.7680]
    ]
  },
  {
    id: 'b113-slieve-gullion',
    code: 'B113',
    name: 'Ring of Gullion Scenic Route',
    county: 'Armagh',
    counties: ['Armagh'],
    category: 'scenic',
    lengthKm: 26.0,
    coords: [
      [54.1310, -6.3520], [54.1220, -6.4180], [54.1180, -6.4820],
      [54.1480, -6.5280], [54.1850, -6.4950], [54.1755, -6.3980]
    ]
  },

  // ── COUNTY LONDONDERRY / DERRY ─────────────────────────────────────────────
  {
    id: 'a6-glenshane-pass',
    code: 'A6',
    name: 'A6 Glenshane Pass (Toome – Derry)',
    county: 'Londonderry',
    counties: ['Antrim', 'Londonderry'],
    category: 'scenic',
    lengthKm: 62.5,
    coords: [
      [54.7540, -6.3520], [54.7620, -6.4580], [54.7980, -6.5920],
      [54.8350, -6.6780], [54.8720, -6.7520], [54.9180, -6.8280],
      [54.9620, -6.9680], [54.9850, -7.1250], [54.9966, -7.3086]
    ]
  },
  {
    id: 'a2-coleraine-derry',
    code: 'A2',
    name: 'A2 Causeway West (Coleraine – Derry)',
    county: 'Londonderry',
    counties: ['Londonderry'],
    category: 'scenic',
    lengthKm: 52.0,
    coords: [
      [55.1320, -6.6660], [55.1620, -6.7680], [55.1670, -6.8120],
      [55.1020, -6.8680], [55.0520, -6.9520], [55.0480, -7.0820],
      [55.0320, -7.2120], [54.9966, -7.3086]
    ]
  },
  {
    id: 'a29-cookstown-coleraine',
    code: 'A29',
    name: 'A29 Mid-Ulster North (Cookstown – Coleraine)',
    county: 'Londonderry',
    counties: ['Tyrone', 'Londonderry'],
    category: 'trunk',
    lengthKm: 53.0,
    coords: [
      [54.6460, -6.7450], [54.7180, -6.7120], [54.7950, -6.6980],
      [54.8680, -6.6780], [54.9620, -6.6520], [55.0520, -6.6580],
      [55.1320, -6.6660]
    ]
  },
  {
    id: 'a37-coleraine-limavady',
    code: 'A37',
    name: 'A37 Mountain Road',
    county: 'Londonderry',
    counties: ['Londonderry'],
    category: 'trunk',
    lengthKm: 21.4,
    coords: [
      [55.1320, -6.6660], [55.1080, -6.7480], [55.0760, -6.8480], [55.0520, -6.9520]
    ]
  },

  // ── COUNTY TYRONE ──────────────────────────────────────────────────────────
  {
    id: 'a4-dungannon-enniskillen',
    code: 'A4',
    name: 'A4 (Dungannon – Fermanagh Border)',
    county: 'Tyrone',
    counties: ['Tyrone', 'Fermanagh'],
    category: 'trunk',
    lengthKm: 64.0,
    coords: [
      [54.5040, -6.7680], [54.4820, -6.8720], [54.4580, -6.9850],
      [54.4320, -7.1120], [54.4120, -7.2350], [54.3880, -7.3680],
      [54.3650, -7.5020], [54.3450, -7.6380]
    ]
  },
  {
    id: 'a5-omagh-derry',
    code: 'A5',
    name: 'A5 (Omagh – Strabane – Derry)',
    county: 'Tyrone',
    counties: ['Tyrone', 'Londonderry'],
    category: 'trunk',
    lengthKm: 55.0,
    coords: [
      [54.5990, -7.3020], [54.6820, -7.3450], [54.7650, -7.4020],
      [54.8280, -7.4680], [54.9020, -7.4120], [54.9620, -7.3520],
      [54.9966, -7.3086]
    ]
  },
  {
    id: 'a505-omagh-cookstown',
    code: 'A505',
    name: 'A505 Sperrins Crossing',
    county: 'Tyrone',
    counties: ['Tyrone'],
    category: 'scenic',
    lengthKm: 42.0,
    coords: [
      [54.5990, -7.3020], [54.6120, -7.1720], [54.6280, -7.0280],
      [54.6350, -6.8850], [54.6460, -6.7450]
    ]
  },
  {
    id: 'a29-dungannon-cookstown',
    code: 'A29',
    name: 'A29 (Dungannon – Cookstown)',
    county: 'Tyrone',
    counties: ['Tyrone'],
    category: 'trunk',
    lengthKm: 18.0,
    coords: [
      [54.5040, -6.7680], [54.5520, -6.7580], [54.5980, -6.7500], [54.6460, -6.7450]
    ]
  },

  // ── COUNTY FERMANAGH ───────────────────────────────────────────────────────
  {
    id: 'a32-enniskillen-omagh',
    code: 'A32',
    name: 'A32 (Enniskillen – Omagh)',
    county: 'Fermanagh',
    counties: ['Fermanagh', 'Tyrone'],
    category: 'trunk',
    lengthKm: 44.0,
    coords: [
      [54.3450, -7.6380], [54.4020, -7.5620], [54.4580, -7.4750],
      [54.5180, -7.3920], [54.5680, -7.3380], [54.5990, -7.3020]
    ]
  },
  {
    id: 'a46-lough-erne-south',
    code: 'A46',
    name: 'A46 Lough Erne Shore (Enniskillen – Belleek)',
    county: 'Fermanagh',
    counties: ['Fermanagh'],
    category: 'scenic',
    lengthKm: 39.5,
    coords: [
      [54.3450, -7.6380], [54.3880, -7.7280], [54.4380, -7.8120],
      [54.4620, -7.9120], [54.4780, -8.0250], [54.4820, -8.0880]
    ]
  },
  {
    id: 'a47-lough-erne-north',
    code: 'A47',
    name: 'A47 Lower Lough Erne Drive',
    county: 'Fermanagh',
    counties: ['Fermanagh'],
    category: 'scenic',
    lengthKm: 41.0,
    coords: [
      [54.4820, -8.0880], [54.5280, -7.9920], [54.5380, -7.8680],
      [54.5120, -7.7420], [54.4680, -7.6680], [54.4120, -7.6280]
    ]
  },
  {
    id: 'a4-belcoo-cuilcagh',
    code: 'A4',
    name: 'A4 Cuilcagh & Marble Arch Road',
    county: 'Fermanagh',
    counties: ['Fermanagh'],
    category: 'scenic',
    lengthKm: 20.5,
    coords: [
      [54.3450, -7.6380], [54.3020, -7.7020], [54.2580, -7.7820], [54.2910, -7.8580]
    ]
  }
];

export const NI_LANDMARKS = [
  {
    id: 'giants-causeway',
    name: "Giant's Causeway",
    county: 'Antrim',
    lat: 55.2408,
    lng: -6.5116,
    xp: 200,
    fact: 'Around 40,000 interlocking basalt columns formed by an ancient volcanic fissure eruption.'
  },
  {
    id: 'dark-hedges',
    name: 'The Dark Hedges',
    county: 'Antrim',
    lat: 55.1348,
    lng: -6.3806,
    xp: 150,
    fact: 'An iconic avenue of beech trees planted by the Stuart family in the 18th century.'
  },
  {
    id: 'carrick-a-rede',
    name: 'Carrick-a-Rede Rope Bridge',
    county: 'Antrim',
    lat: 55.2392,
    lng: -6.3324,
    xp: 150,
    fact: 'Suspended 30 metres above the Atlantic Ocean, linking the mainland to Carrickarede Island.'
  },
  {
    id: 'dunluce-castle',
    name: 'Dunluce Castle',
    county: 'Antrim',
    lat: 55.2110,
    lng: -6.5780,
    xp: 150,
    fact: 'A dramatic medieval castle perched on sheer basalt cliffs along the North Antrim coast.'
  },
  {
    id: 'titanic-belfast',
    name: 'Titanic Belfast',
    county: 'Down',
    lat: 54.6080,
    lng: -5.9098,
    xp: 120,
    fact: 'Standing on the slipways where the RMS Titanic was built in the Harland & Wolff shipyard.'
  },
  {
    id: 'scrabo-tower',
    name: 'Scrabo Tower',
    county: 'Down',
    lat: 54.5812,
    lng: -5.7131,
    xp: 120,
    fact: 'Built in 1857 overlooking Strangford Lough and the northern Ards Peninsula.'
  },
  {
    id: 'slieve-donard',
    name: 'Slieve Donard & Mournes',
    county: 'Down',
    lat: 54.1802,
    lng: -5.9209,
    xp: 200,
    fact: 'The highest peak in Northern Ireland at 850 metres, sweeping right down to the sea.'
  },
  {
    id: 'mussenden-temple',
    name: 'Mussenden Temple',
    county: 'Londonderry',
    lat: 55.1670,
    lng: -6.8120,
    xp: 180,
    fact: 'Perched high on the cliff edge of Downhill Demesne with views across Benone Strand.'
  },
  {
    id: 'peace-bridge',
    name: 'Peace Bridge, Derry',
    county: 'Londonderry',
    lat: 54.9966,
    lng: -7.3186,
    xp: 150,
    fact: 'A graceful S-shaped cycle and footbridge spanning the River Foyle.'
  },
  {
    id: 'armagh-observatory',
    name: 'Armagh Observatory',
    county: 'Armagh',
    lat: 54.3531,
    lng: -6.6498,
    xp: 130,
    fact: 'Founded in 1790, keeping the longest continuous weather record in Northern Ireland.'
  },
  {
    id: 'enniskillen-castle',
    name: 'Enniskillen Castle',
    county: 'Fermanagh',
    lat: 54.3455,
    lng: -7.6416,
    xp: 160,
    fact: 'Guarding the strategic water crossing between Upper and Lower Lough Erne for nearly 600 years.'
  },
  {
    id: 'marble-arch-caves',
    name: 'Marble Arch Caves',
    county: 'Fermanagh',
    lat: 54.2580,
    lng: -7.7820,
    xp: 180,
    fact: 'Part of the Cuilcagh Lakelands UNESCO Global Geopark with subterranean rivers and caverns.'
  }
];

export const ACHIEVEMENTS = [
  {
    id: 'first-road',
    title: 'First Road Cleared',
    desc: 'Complete your very first Northern Ireland road.',
    target: 1,
    metric: 'roads',
    xp: 100
  },
  {
    id: 'five-roads',
    title: 'Finding Your Bearings',
    desc: 'Complete 5 different roads across Northern Ireland.',
    target: 5,
    metric: 'roads',
    xp: 200
  },
  {
    id: 'ten-roads',
    title: 'Road Warrior',
    desc: 'Complete 10 roads and lift the fog.',
    target: 10,
    metric: 'roads',
    xp: 350
  },
  {
    id: 'halfway',
    title: 'Halfway Across Ulster',
    desc: 'Complete 50% of all tracked NI roads.',
    target: Math.ceil(NI_ROADS.length / 2),
    metric: 'roads',
    xp: 750
  },
  {
    id: 'all-roads',
    title: 'Legend of Northern Ireland',
    desc: 'Travel every single tracked road in Northern Ireland.',
    target: NI_ROADS.length,
    metric: 'roads',
    xp: 2000
  },
  {
    id: 'six-counties',
    title: 'All Six Counties',
    desc: 'Complete at least one road in all 6 counties.',
    target: 6,
    metric: 'counties',
    xp: 500
  },
  {
    id: 'causeway-cruiser',
    title: 'Causeway Cruiser',
    desc: 'Drive the A2 Causeway Coastal Route.',
    target: 1,
    metric: 'specific',
    roadId: 'a2-causeway-coastal',
    xp: 300
  },
  {
    id: 'glenshane-navigator',
    title: 'Glenshane Navigator',
    desc: 'Cross the A6 Glenshane Pass.',
    target: 1,
    metric: 'specific',
    roadId: 'a6-glenshane-pass',
    xp: 250
  },
  {
    id: 'm1-commuter',
    title: 'M1 Express',
    desc: 'Complete the M1 Motorway from Belfast to Dungannon.',
    target: 1,
    metric: 'specific',
    roadId: 'm1-belfast-dungannon',
    xp: 250
  },
  {
    id: 'mourne-runner',
    title: 'Mourne Explorer',
    desc: 'Complete the Mourne Coastal Road or Spelga Pass.',
    target: 1,
    metric: 'anyRoad',
    roadIds: ['a2-mourne-coast', 'b27-spelfa-pass'],
    xp: 250
  },
  {
    id: 'lough-erne-drifter',
    title: 'Lough Erne Explorer',
    desc: 'Complete a scenic shore road around Lough Erne.',
    target: 1,
    metric: 'anyRoad',
    roadIds: ['a46-lough-erne-south', 'a47-lough-erne-north'],
    xp: 250
  },
  {
    id: 'distance-50',
    title: 'Fifty Kilometre Club',
    desc: 'Log 50 km of travelled road distance.',
    target: 50,
    metric: 'distanceKm',
    xp: 150
  },
  {
    id: 'distance-250',
    title: 'Grand Tourer',
    desc: 'Log 250 km of travelled road distance.',
    target: 250,
    metric: 'distanceKm',
    xp: 400
  },
  {
    id: 'landmark-3',
    title: 'Sightseer',
    desc: 'Reveal 3 iconic landmarks through the fog.',
    target: 3,
    metric: 'landmarks',
    xp: 200
  },
  {
    id: 'landmark-all',
    title: 'NI Historian',
    desc: 'Discover all 12 hidden Northern Ireland landmarks.',
    target: NI_LANDMARKS.length,
    metric: 'landmarks',
    xp: 1000
  },
  {
    id: 'rain-driver',
    title: 'True NI Weather',
    desc: 'Complete a road while rain is falling on screen.',
    target: 1,
    metric: 'rainRoad',
    xp: 200
  },
  {
    id: 'battery-saver',
    title: 'Long Haul Saver',
    desc: 'Try the upside-down OLED battery saver mode.',
    target: 1,
    metric: 'batterySaverUsed',
    xp: 50
  }
];

export const DEMO_ROUTES = [
  {
    id: 'belfast-quick',
    name: 'Belfast City Loop',
    desc: 'Short quick test around Westlink, M3, Ormeau & Malone',
    roadIds: ['a12-westlink', 'm3-lagan-bridge', 'belfast-lisburn-rd', 'belfast-ormeau-rd']
  },
  {
    id: 'causeway-coast',
    name: 'Causeway Coastal Tour',
    desc: 'Larne north past the Glens, Carrick-a-Rede & Giant\'s Causeway',
    roadIds: ['a2-causeway-coastal', 'dark-hedges-road']
  },
  {
    id: 'm1-west',
    name: 'M1 Westbound Run',
    desc: 'Belfast straight across to Dungannon',
    roadIds: ['m1-belfast-dungannon']
  },
  {
    id: 'mournes',
    name: 'Mourne Mountains Run',
    desc: 'Coastal road beneath Slieve Donard & over Spelga Pass',
    roadIds: ['a2-mourne-coast', 'b27-spelfa-pass']
  },
  {
    id: 'fermanagh-lakes',
    name: 'Lough Erne Escape',
    desc: 'Enniskillen Castle & the Marble Arch Caves road',
    roadIds: ['a4-belcoo-cuilcagh', 'a46-lough-erne-south']
  }
];

export const RANKS = [
  { name: 'Learner Driver', minXp: 0 },
  { name: 'Backroad Scout', minXp: 250 },
  { name: 'County Explorer', minXp: 700 },
  { name: 'Coastal Pathfinder', minXp: 1400 },
  { name: 'Ulster Navigator', minXp: 2400 },
  { name: 'NI Road Legend', minXp: 3800 }
];
