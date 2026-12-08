// ice_axe silhouette and motifs from its exact reference.
(() => {
  const geometry={
  "kind": "ice",
  "handle": 31,
  "landing": 0.63,
  "blade": "M3 -8 10 -11 16 -20 Q26 -15 28 -3 L27 6 21 14 13 20 15 11 10 5 3 4Z",
  "face": "M4 -5 15 -12 22 -14 26 -4 20 7 13 13 16 4Z",
  "edge": "M16 -20 Q26 -15 28 -3 L27 6 21 14 13 20 19 11 23 5 24 -3 21 -10Z",
  "trim": "M16 -19 L22 -14 26 -6 27 1 24 9 19 15 14 19",
  "details": [
    [
      [
        8,
        -5
      ],
      [
        15,
        -8
      ],
      [
        18,
        -14
      ]
    ],
    [
      [
        14,
        -1
      ],
      [
        19,
        2
      ],
      [
        23,
        -3
      ]
    ],
    [
      [
        14,
        8
      ],
      [
        19,
        5
      ],
      [
        21,
        8
      ]
    ]
  ],
  "pommel": [
    [
      -3,
      26
    ],
    [
      0,
      33
    ],
    [
      3,
      26
    ],
    [
      0,
      25
    ]
  ]
};
  const material={"dark":"#172640","ink":"#234b71","mid":"#397ea7","hot":"#83cbe2","rim":"#c9eeff","detail":"#a3e4ff","core":"#f1fbff"};
  const casting=(g,p)=>ReferenceAxe.casting(g,p);
  const projectile=(g,p)=>ReferenceAxe.projectile(g,p);
  const impact=(g,p)=>ReferenceAxe.impact(g,p);
  registerVfxOverride('ice_axe',{geometry,material,casting,projectile,impact});
})();
