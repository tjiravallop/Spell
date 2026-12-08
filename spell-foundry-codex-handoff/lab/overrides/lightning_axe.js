// lightning_axe silhouette and motifs from its exact reference.
(() => {
  const geometry={
  "kind": "lightning",
  "handle": 34,
  "landing": 0.45,
  "blade": "M3 -8 9 -9 17 -18 24 -14 21 -10 27 -5 24 -2 28 2 23 7 24 11 13 18 15 9 8 5 3 4Z",
  "face": "M4 -7 11 -8 16 -12 22 -9 18 -4 23 1 15 9 17 4 8 2Z",
  "edge": "M17 -18 24 -14 21 -10 27 -5 24 -2 28 2 23 7 24 11 13 18 19 11 18 8 24 2 20 -3 22 -5 18 -10 20 -13Z",
  "trim": "M17 -17 23 -14 21 -10 26 -5 23 -2 27 2 22 7 23 11 15 16",
  "details": [
    [
      [
        7,
        -5
      ],
      [
        13,
        -7
      ],
      [
        12,
        -2
      ],
      [
        19,
        -3
      ]
    ],
    [
      [
        11,
        5
      ],
      [
        17,
        2
      ],
      [
        16,
        7
      ],
      [
        21,
        5
      ]
    ]
  ],
  "pommel": [
    [
      -4,
      24
    ],
    [
      2,
      23
    ],
    [
      0,
      28
    ],
    [
      4,
      28
    ],
    [
      -3,
      35
    ],
    [
      -1,
      29
    ],
    [
      -4,
      30
    ]
  ]
};
  const material={"dark":"#493a27","ink":"#725625","mid":"#bc8834","hot":"#ffd65a","rim":"#ffe986","detail":"#9ce5f5","core":"#fff9d9"};
  const casting=(g,p)=>ReferenceAxe.casting(g,p);
  const projectile=(g,p)=>ReferenceAxe.projectile(g,p);
  const impact=(g,p)=>ReferenceAxe.impact(g,p);
  registerVfxOverride('lightning_axe',{geometry,material,casting,projectile,impact});
})();
