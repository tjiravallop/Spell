// water_axe silhouette and motifs from its exact reference.
(() => {
  const geometry={
  "kind": "water",
  "handle": 33,
  "landing": 0.55,
  "blade": "M3 -7 Q11 -8 17 -20 C24 -18 28 -10 28 -2 C28 8 20 17 11 19 C18 14 20 8 16 3 Q11 -1 3 5Z",
  "face": "M4 -5 Q14 -7 19 -15 C23 -12 25 -6 23 1 Q22 10 16 14 Q21 4 14 0 Q9 -1 4 4Z",
  "edge": "M17 -20 C26 -17 29 -9 28 -1 C28 8 20 17 11 19 C20 14 25 6 25 0 C26 -8 21 -14 17 -20Z",
  "trim": "M18 -19 C27 -14 29 -4 26 4 Q22 13 15 17",
  "details": [
    [
      [
        7,
        -5
      ],
      [
        14,
        -6
      ],
      [
        19,
        -10
      ],
      [
        22,
        -8
      ]
    ],
    [
      [
        9,
        2
      ],
      [
        15,
        1
      ],
      [
        19,
        4
      ],
      [
        20,
        8
      ]
    ]
  ],
  "pommel": [
    [
      -2,
      26
    ],
    [
      0,
      32
    ],
    [
      2,
      26
    ],
    [
      0,
      24
    ]
  ]
};
  const material={"dark":"#163748","ink":"#1b587c","mid":"#318eb9","hot":"#5ecbed","rim":"#b3eeff","detail":"#8be5ff","core":"#e5fdff"};
  const casting=(g,p)=>ReferenceAxe.casting(g,p);
  const projectile=(g,p)=>ReferenceAxe.projectile(g,p);
  const impact=(g,p)=>ReferenceAxe.impact(g,p);
  registerVfxOverride('water_axe',{geometry,material,casting,projectile,impact});
})();
