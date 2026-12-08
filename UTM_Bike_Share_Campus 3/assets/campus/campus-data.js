(() => {
  const home = 'https://www.utm.utoronto.ca';
  const facilities = home + '/facilities/buildings/';
  const housing = home + '/housing/';
  const housingPhotos = housing + 'sites/files/housing/documents/2025-09/2024-2025%20SHRL%20Annual%20Report.pdf#page=3';
  const jury = 'https://www.mississauga.ca/file/COM/UDA_2007_Jury_Report.pdf';
  const build = (id, code, name, kind, xy, colors, mass, description, source, official, options = {}) =>
    ({ id, code, name, kind, xy, colors, mass, description, source, official, ...options });

  // Positions trace the supplied north-up view and the 2026 UTM campus illustration.
  // Each mass is [east offset, south offset, width, depth, height, rotation, style].
  const buildings = [
    build('ib', 'IB', 'Instructional Centre', 'academic', [423, 113],
      ['#54847e', '#b9b9ad', '#344d50'],
      [[0, 0, 103, 43, 37, 19, 'copper'], [-29, -11, 31, 30, 43, 19, 'copper'], [18, -5, 29, 34, 44, 19, 'copper'], [39, 9, 27, 31, 40, 19, 'copper'], [0, 21, 90, 10, 18, 19, 'glass']],
      'Weathered blue-green copper wraps the lecture halls. Cool glazing and gray granite sit below the folded copper panels.',
      ['Zahner · exterior and material', 'https://azahner.com/projects/instructional-centre/'],
      facilities + 'instructional-centre', { lead: true, materials: ['Patinated copper', 'Granite', 'Cool glass'] }),

    build('mn', 'MN', 'Maanjiwe nendamowinan', 'academic', [221, 185],
      ['#654943', '#6b8590', '#b7b6a1'],
      [[-22, -8, 52, 39, 50, 22, 'terracotta'], [21, 13, 62, 41, 48, 22, 'terracotta'], [4, 4, 32, 33, 44, 22, 'glass'], [21, -15, 43, 19, 21, 22, 'green']],
      'Earthy, bronze-toned terracotta frames a tall glazed centre. The roof terraces are planted in places.',
      ['UTM · completed building photograph', home + '/main-news/utms-maanjiwe-nendamowinan-recognized-excellence-design'],
      facilities + 'maanjiwe-nendamowinan', { lead: true, materials: ['Glazed terracotta', 'Slate glass', 'Pale concrete'] }),

    build('dh', 'DH', 'Deerfield Hall', 'academic', [192, 235],
      ['#b56746', '#cfa06e', '#4b6977'],
      [[-4, -3, 66, 43, 32, 21, 'terraFins'], [25, 18, 30, 25, 29, 21, 'terraFins'], [-14, 15, 42, 21, 19, 21, 'glass']],
      'Ochre, clay-orange and rust terracotta fins rise above gray-blue glass. Green roof patches cut into the pale roof.',
      ['Eastern Construction · exterior photographs', 'https://www.easternconstruction.com/projects/university-of-toronto-mississauga-deerfield-hall'],
      facilities + 'deerfield-hall', { lead: true, materials: ['Orange terracotta', 'Ochre accents', 'Slate glass'] }),

    build('dw', 'DW', 'Erindale Studio Theatre', 'academic', [164, 286],
      ['#8a594c', '#a58a73', '#4a514f'],
      [[0, 0, 51, 33, 17, 21, 'brick'], [-16, 10, 23, 18, 12, 21, 'brick']],
      'A low red-brown brick theatre with charcoal trim and a broad, flat roof.',
      ['UTM Facilities · exterior reference', facilities + 'erindale-studio-theatre'],
      facilities + 'erindale-studio-theatre', { search: 'C5 drama black box theatre theater' }),

    build('hm', 'HM', 'Hazel McCallion Academic Learning Centre', 'campus', [503, 231],
      ['#9b5947', '#607780', '#c2aea0'],
      [[0, -2, 66, 55, 38, 17, 'wood'], [-10, 14, 60, 23, 25, 17, 'glass'], [20, -18, 27, 31, 32, 17, 'wood']],
      'Red-brown wood veneer, smoky blue-gray glass and dark frames give the library its warm-and-cool exterior.',
      ['Mississauga urban design jury · p. 6', jury + '#page=6'],
      'https://updc.utoronto.ca/project/hazel-mccallion-academic-learning-centre/',
      { lead: true, short: 'Hazel McCallion Library', search: 'library HMALC library learning centre', materials: ['Red-brown veneer', 'Smoky glass', 'Pale trim'] }),

    build('bg', 'BG', 'Research Greenhouse', 'academic', [592, 278],
      ['#b0c5b5', '#d9dbcd', '#6e8b7c'],
      [[-22, 0, 11, 32, 12, 15, 'greenhouse'], [-11, 3, 11, 32, 12, 15, 'greenhouse'], [0, 6, 11, 32, 12, 15, 'greenhouse'], [11, 9, 11, 32, 12, 15, 'greenhouse'], [22, 12, 11, 32, 12, 15, 'greenhouse']],
      'Five light glasshouse bays with translucent glazing and slender pale metal frames.',
      ['UTM Growth Facilities · greenhouse', home + '/growth-facilities/research-greenhouse'],
      facilities + 'research-greenhouse', { search: 'C11 glasshouse' }),

    build('cc', 'CC', 'Communication, Culture, and Technology Building', 'academic', [494, 359],
      ['#c2c7c3', '#637b88', '#e0ddcc'],
      [[-14, 0, 38, 72, 38, 12, 'silver'], [18, 15, 67, 31, 31, 12, 'ribbon'], [6, -29, 62, 22, 29, 12, 'silver'], [23, 30, 42, 20, 14, 12, 'glass']],
      'Pale cantilevered boxes sit over glazed lower levels, with long ribbons of reflective blue-gray glass.',
      ['Mississauga urban design jury · p. 4', jury + '#page=4'],
      facilities + 'communication-culture-and-technology-building', { lead: true, short: 'CCT Building', search: 'CCT CC blackwood gallery IMS' }),

    build('hb', 'HB', 'Terrence Donnelly Health Sciences Complex', 'academic', [587, 390],
      ['#b9c6c4', '#6b8591', '#e1dfd1'],
      [[-24, -14, 36, 41, 39, 13, 'silver'], [9, -9, 36, 42, 46, 13, 'silver'], [26, 15, 35, 35, 38, 13, 'silver'], [-9, 18, 40, 34, 36, 13, 'glass']],
      'Four staggered volumes pair folded stainless-steel fins with smoky blue-gray glazing.',
      ['Kongats Architects · exterior gallery', 'https://www.kongatsarchitects.com/tdhsc'],
      facilities + 'terrence-donnelly-health-sciences-complex', { lead: true, short: 'Health Sciences' }),

    build('c12', 'XR', 'Student Centre', 'campus', [408, 478],
      ['#a0a39a', '#779397', '#534f42'],
      [[-8, 3, 43, 37, 19, -16, 'glass'], [4, -5, 59, 43, 22, -16, 'oculus']],
      'A wide gray canopy with a round opening hovers over the glass-fronted student gathering space.',
      ['Studio KSA · exterior and canopy', 'https://www.studioksa.ca/portfolio-2/student-centre'],
      facilities + 'student-centre', { search: 'C12 SC Blind Duck student union', lead: false }),

    build('dv', 'DV', 'William G. Davis Building', 'academic', [538, 516],
      ['#b8ad93', '#546367', '#dcd6be'],
      [[-14, -37, 82, 42, 31, 10, 'ribbon'], [-40, -2, 42, 78, 35, 10, 'ribbon'], [11, 15, 99, 35, 32, 10, 'ribbon'], [16, -21, 48, 43, 22, 10, 'concrete'], [-4, 40, 28, 15, 16, 10, 'concrete']],
      'Warm gray-beige concrete and dark ribbon windows make up the broad Davis complex. The Student Services Hub is inside.',
      ['UTM · Davis Building reference', facilities + 'william-g-davis-building'],
      facilities + 'william-g-davis-building', { lead: true, short: 'Davis Building', search: 'SSH Student Services Hub food court' }),

    build('sb', 'SB', 'New Science Building', 'academic', [635, 484],
      ['#6e8998', '#aab8b7', '#46545d'],
      [[-10, -9, 79, 44, 40, 13, 'ribbon'], [22, 5, 53, 48, 47, 13, 'solar'], [12, 27, 70, 26, 25, 13, 'green'], [-34, 14, 25, 36, 25, 13, 'glass']],
      'The building opened in 2024. Its slate-blue glazing, pale caps, planted roofs and solar panels inform the paper model.',
      ['KieranTimberlake · completed building gallery', 'https://kierantimberlake.com/work/utm-new-science-building/'],
      facilities + 'new-science-building', { lead: true, search: 'NSB science chemistry' }),

    build('kn', 'KN', 'Kaneff Centre', 'academic', [465, 551],
      ['#b3a38b', '#566260', '#d7c8ae'],
      [[-8, 0, 52, 32, 22, -9, 'ribbon'], [13, -11, 24, 20, 19, -9, 'concrete']],
      'The older Kaneff wing is low, with beige tones against broad, dark windows.',
      ['UTM Facilities · Kaneff Centre', facilities + 'kaneff-centre'],
      facilities + 'kaneff-centre', { search: 'Blackwood Hall' }),

    build('ic', 'KN', 'Innovation Complex', 'academic', [484, 583],
      ['#dad9cb', '#52696a', '#b9c1b5'],
      [[0, 0, 67, 35, 29, -8, 'silver'], [24, 7, 22, 31, 36, -8, 'silver']],
      'Rhythmic white aluminum fins rise above reflective ground-level glazing on the newer wing beside Kaneff.',
      ['Moriyama Teshima · exterior gallery', 'https://www.mtarch.com/projects/utm-innovation-complex'],
      facilities + 'innovation-complex', { search: 'Kaneff KN innovation institute' }),

    build('ra', 'RA', 'Recreation, Athletics & Wellness Centre', 'campus', [611, 574],
      ['#a3ada9', '#56737e', '#b8bdac'],
      [[-8, -3, 70, 43, 26, 13, 'concrete'], [27, 12, 44, 42, 35, 13, 'glass'], [0, 24, 64, 27, 16, 13, 'green']],
      'Gray architectural block and pewter-toned metal frame a tall glazed corner and patches of green roof.',
      ['Mississauga urban design jury · p. 5', jury + '#page=5'],
      facilities + 'recreation-athletics-and-wellness-centre-rawc', { lead: true, short: 'Athletics & Wellness', search: 'RAWC C10 sports gym athletics' }),

    build('c6', 'C6', 'Forensic Crime Scene House', 'academic', [334, -26],
      ['#e1ded0', '#565c55', '#a87963'],
      [[0, 0, 33, 25, 16, -16, 'gable'], [-8, 10, 16, 11, 11, -16, 'gable']],
      'White clapboard, steep shingles and a brick chimney distinguish this small teaching house on Principal’s Road.',
      ['UTM Forensic Science · historic exterior photo', home + '/forensic/history-forensic-crime-scene-house'],
      facilities + 'forensic-crime-scene-house', { search: '3245 principals road forensics' }),

    build('c9', 'C9', 'Paleomagnetism Lab', 'academic', [301, -65],
      ['#b8b1a0', '#616359', '#d9cdb4'],
      [[0, 0, 41, 19, 11, -18, 'gable']],
      'The former lab is a low concrete-block building with a shingled roof. Its model colors are approximate.',
      ['UTM Facilities · former laboratory', facilities + 'paleomagnetism-lab'],
      facilities + 'paleomagnetism-lab', { approximate: true, search: '3275 principals road workshop' }),

    build('grounds', 'C7', 'Grounds Building', 'campus', [360, -54],
      ['#a99d83', '#827c6b', '#c9bea7'],
      [[0, 0, 34, 22, 11, -20, 'gable']],
      'A small campus operations building on Principal’s Road. Its paper colors are approximate.',
      ['UTM Facilities · building reference', facilities + 'grounds-building'],
      facilities + 'grounds-building', { approximate: true }),

    build('cul', 'C3', 'Central Utilities Plant', 'campus', [598, 168],
      ['#a9aa91', '#6e7770', '#d6cab0'],
      [[0, 0, 37, 24, 14, 15, 'concrete'], [6, -5, 6, 6, 26, 15, 'concrete']],
      'The campus utility plant sits north of the library. Paper colors are approximate.',
      ['UTM Facilities · building list', home + '/facilities/notices/by-building'],
      home + '/facilities/notices/by-building', { approximate: true }),

    build('annex', 'AX', 'Academic Annex', 'campus', [359, 532],
      ['#ae9d83', '#6b7770', '#d5c6ac'],
      [[0, 0, 35, 19, 13, 18, 'ribbon']],
      'The small academic annex sits by Inner Circle. Paper colors are approximate.',
      ['UTM Facilities · building list', home + '/facilities/notices/by-building'],
      home + '/facilities/notices/by-building', { approximate: true, search: 'C1' }),

    build('r8', 'R8/9', 'Schreiberwood Residence', 'residence', [95, 399],
      ['#a3755e', '#d8ccb0', '#625c49'],
      [[-22, -17, 25, 17, 12, 31, 'town'], [2, -21, 27, 17, 12, 31, 'town'], [19, 4, 28, 15, 12, 31, 'town'], [-11, 15, 28, 16, 12, 31, 'town'], [-28, 24, 20, 15, 12, 31, 'town']],
      'Low townhouse clusters use red-brown brick and light upper siding.',
      ['UTM Housing · residence photographs', housingPhotos], home + '/future-students/residence' , { search: 'SW R8 R9' }),

    build('r10', 'R10', 'New Residence', 'residence', [148, 387],
      ['#a66e52', '#674d40', '#c2a481'],
      [[-11, -8, 52, 24, 36, -22, 'copper'], [19, 1, 48, 25, 40, 17, 'copper'], [2, 15, 70, 19, 14, 7, 'ribbon']],
      'Copper-toned aluminum fins rise above a wood-clad base beside Oscar Peterson Hall. The new residence opened in fall 2026.',
      ['Montgomery Sisam · materials and exterior', 'https://www.montgomerysisam.com/project/university-of-toronto-mississauga-student-residence/'],
      home + '/future-students/residence', { search: 'NR residence 3387' }),

    build('r1', 'EH', 'Erindale Hall', 'residence', [260, 391],
      ['#a66955', '#608088', '#d6c7b2'],
      [[-9, 5, 51, 28, 24, 33, 'brick'], [13, -9, 21, 30, 27, 33, 'glass']],
      'Red brick is interrupted by a tall glazed bay on this residence.',
      ['UTM Housing · residence photographs', housingPhotos], home + '/future-students/residence', { search: 'R1 residence' }),

    build('r5', 'OPH', 'Oscar Peterson Hall', 'residence', [228, 456],
      ['#9c644f', '#729091', '#cab598'],
      [[-7, -9, 58, 25, 29, 32, 'brick'], [16, 7, 31, 27, 29, 32, 'glass'], [-15, 10, 34, 19, 15, 32, 'brick']],
      'Red-brown brick meets a broad glass front at the residence and dining hall.',
      ['UTM Housing · residence photographs', housingPhotos], home + '/future-students/residence', { search: 'R5 Colman Commons' }),

    build('r7', 'RH', 'Roy Ivor Hall', 'residence', [127, 487],
      ['#a7785c', '#d9d0bd', '#6a7772'],
      [[-10, 4, 39, 22, 19, 34, 'town'], [18, -9, 34, 23, 22, 34, 'town']],
      'Brick volumes are marked by projecting light window frames.',
      ['UTM Housing · residence photographs', housingPhotos], home + '/future-students/residence', { search: 'R7' }),

    build('r4', 'MC', 'McLuhan Court', 'residence', [209, 548],
      ['#a77a61', '#605953', '#baad95'],
      [[-16, -12, 27, 15, 12, 31, 'townDark'], [8, -3, 26, 15, 12, 31, 'townDark'], [23, 9, 24, 15, 12, 31, 'townDark'], [1, 19, 28, 15, 12, 31, 'townDark']],
      'Low brick townhouses have darker upper cladding.',
      ['UTM Housing · residence photographs', housingPhotos], home + '/future-students/residence', { search: 'R4' }),

    build('r6', 'PP', 'Putnam Place', 'residence', [326, 746],
      ['#a47559', '#665d51', '#c4b69a'],
      [[-22, -7, 31, 18, 12, 32, 'townDark'], [6, 2, 34, 18, 12, 32, 'townDark'], [14, 26, 34, 18, 12, -25, 'townDark']],
      'Warm brick and dark upper siding repeat across this townhouse cluster.',
      ['UTM Housing · residence photographs', housingPhotos], home + '/future-students/residence', { search: 'R6' }),

    build('r2', 'LL', 'Leacock Lane', 'residence', [389, 811],
      ['#a5755a', '#625950', '#c4b49b'],
      [[-20, -13, 33, 17, 11, 32, 'townDark'], [6, -3, 30, 17, 11, 32, 'townDark'], [23, 18, 32, 17, 11, 32, 'townDark']],
      'Brick townhouses have dark upper siding. The Early Learning Centre is in the Leacock Lane residence cluster.',
      ['UTM Housing · residence photographs', housingPhotos], 'https://elc.utoronto.ca/location-operating-hours/utm-location/', { search: 'R2 C4 childcare child care early learning' }),

    build('r3', 'MV', 'MaGrath Valley', 'residence', [469, 867],
      ['#a5775a', '#ded2b5', '#695b50'],
      [[-18, -7, 32, 16, 12, 31, 'town'], [11, 5, 35, 16, 12, 31, 'town'], [4, 24, 31, 16, 12, -29, 'town']],
      'Brick townhouses have pale upper siding around their entrances.',
      ['UTM Housing · residence photographs', housingPhotos], home + '/future-students/residence', { search: 'R3 McGrath Magrath' })
  ];

  const board = [[-44, 70], [105, -63], [264, -107], [553, -105], [757, -59], [918, 43],
    [997, 185], [1018, 421], [969, 620], [906, 827], [775, 955], [575, 992], [391, 964],
    [205, 865], [22, 714], [-58, 579], [-70, 332]];
  const roads = [
    { kind: 'arterial', points: [[-109, 419], [-48, 483], [50, 586], [152, 687], [265, 793], [389, 916], [521, 1034]] },
    { kind: 'loop', points: [[-76, 479], [0, 391], [72, 303], [150, 208], [224, 118], [279, 84],
      [324, 87], [390, 103], [461, 136], [550, 163], [619, 193], [655, 229], [692, 291],
      [718, 397], [716, 468], [702, 556], [684, 648], [664, 714], [628, 740], [573, 759],
      [523, 759], [485, 745], [450, 719], [389, 687], [349, 666], [302, 663], [262, 675], [218, 702], [172, 739]] },
    { kind: 'loop', points: [[281, 628], [335, 609], [409, 609], [492, 611], [530, 619], [552, 646], [545, 676], [523, 700], [485, 719], [449, 719]] },
    { kind: 'local', points: [[12, 388], [84, 429], [155, 467], [219, 514], [268, 560], [298, 606], [315, 661]] },
    { kind: 'local', points: [[300, 609], [264, 577], [226, 593], [219, 626], [249, 641], [278, 631], [300, 609]] },
    { kind: 'local', points: [[491, 747], [525, 780], [557, 817], [594, 856], [636, 901], [685, 988]] },
    { kind: 'local', points: [[547, 810], [510, 827], [487, 853], [515, 874], [540, 873], [568, 848], [557, 817]] },
    { kind: 'local', points: [[233, 115], [225, 77], [236, 14], [240, -33], [261, -64], [321, -83], [371, -83]] },
    { kind: 'local', points: [[465, 139], [450, 184], [445, 242], [443, 307], [435, 366], [423, 416], [416, 456], [409, 509], [400, 563], [400, 606]] },
    { kind: 'local', points: [[681, 523], [643, 517], [606, 510], [575, 502]] },
    { kind: 'local', points: [[714, 398], [760, 400], [806, 403]] }
  ];
  const paths = [
    [[277, 140], [321, 156], [367, 205], [414, 253], [442, 264]],
    [[223, 177], [265, 188], [282, 223], [271, 254], [301, 279], [327, 316], [353, 359], [358, 414]],
    [[339, 157], [306, 188], [278, 234], [269, 258]],
    [[188, 293], [226, 314], [249, 354], [275, 397], [321, 421], [356, 430], [408, 445], [451, 474]],
    [[167, 312], [203, 340], [181, 382], [153, 407]],
    [[218, 356], [244, 326], [269, 306], [307, 297]],
    [[287, 438], [308, 407], [340, 416], [363, 427], [408, 445]],
    [[406, 445], [446, 411], [482, 406], [522, 409], [556, 430], [587, 448], [643, 455]],
    [[447, 416], [461, 367], [479, 331], [502, 293], [506, 269]],
    [[443, 295], [475, 290], [515, 282], [558, 270], [602, 282]],
    [[416, 465], [437, 498], [463, 519], [498, 533], [549, 556]],
    [[410, 509], [384, 522], [355, 555], [373, 580], [402, 607]],
    [[470, 522], [481, 552], [496, 597], [536, 619]],
    [[555, 610], [581, 632], [619, 650], [678, 660]],
    [[558, 641], [573, 673], [555, 708], [513, 729]],
    [[74, 871], [113, 830], [142, 783], [161, 747]],
    [[716, 316], [752, 298], [793, 295], [816, 313], [852, 328], [868, 361], [886, 394], [916, 439], [931, 491]],
    [[733, 450], [772, 493], [802, 545], [811, 590], [848, 639], [849, 702], [810, 760]]
  ];
  const mainPond = [[369, 631], [387, 622], [422, 627], [452, 625], [477, 627], [505, 638],
    [520, 653], [516, 671], [490, 678], [463, 674], [437, 660], [413, 659], [388, 652], [373, 645]];
  const marsh = [[699, 760], [724, 770], [738, 785], [731, 801], [752, 815], [769, 825], [789, 856],
    [779, 873], [750, 866], [727, 849], [719, 826], [698, 801], [690, 780]];
  const stream = [[646, -104], [721, -71], [771, -19], [826, 18], [889, 61], [935, 108],
    [964, 151], [984, 207], [1021, 268], [1077, 314]];
  const streamSouth = [[1071, 700], [1030, 753], [996, 798], [952, 825], [922, 879], [877, 933], [842, 1001]];
  const field = [[319, 148], [443, 246], [388, 313], [264, 215]];
  const woods = [
    [[-65, 170], [11, 155], [91, 88], [155, 9], [167, -110], [-80, -110]],
    [[242, 34], [363, 53], [440, 82], [565, 132], [645, 167], [749, 240], [802, 302], [720, 383], [777, 486],
      [828, 612], [782, 745], [810, 834], [912, 921], [1030, 795], [1040, 271], [958, 103], [868, 13], [668, -89], [263, -114]],
    [[-90, 607], [29, 666], [136, 753], [194, 838], [361, 1007], [-130, 1060]],
    [[299, 288], [354, 304], [414, 336], [415, 405], [390, 429], [354, 405], [316, 384], [285, 331]],
    [[246, 467], [270, 439], [306, 456], [344, 472], [357, 511], [322, 547], [284, 525]],
    [[610, 727], [682, 701], [727, 722], [707, 754], [675, 777], [656, 812], [626, 804]],
    [[367, 805], [404, 795], [441, 824], [457, 845], [431, 888], [385, 860]],
    [[520, 867], [576, 900], [618, 930], [591, 989], [502, 957], [478, 936]]
  ];
  const lots = [[632, 323, 70, 40, 15], [780, 529, 67, 63, 9], [750, 625, 88, 57, 13], [713, 698, 72, 43, 8],
    [480, 79, 52, 26, 20], [434, 771, 62, 41, 33], [579, 829, 51, 24, 34]];
  const roadLabels = [
    [374, 97, 17, 'OUTER CIRCLE'], [710, 412, 91, 'OUTER CIRCLE'], [448, 605, 3, 'INNER CIRCLE'],
    [103, 630, 44, 'MISSISSAUGA ROAD'], [209, 512, 33, 'RESIDENCE ROAD'], [586, 846, 48, 'THE COLLEGEWAY'],
    [807, 253, 22, 'UTM NATURE TRAIL'], [884, 70, 34, 'CREDIT RIVER']
  ];
  const context = {
    campusMap: home + '/visitors/maps-and-directions',
    autumnMap: home + '/housing/new-residents/move-days/first-year-move',
    academic: facilities + 'academic',
    campusBuildings: facilities + 'campus-enrichment',
    style: 'https://github.com/xikhar/papercraft'
  };
  window.UTMCampus = { buildings, board, roads, paths, mainPond, marsh, stream, streamSouth, field, woods, lots, roadLabels, context };
})();
