/* Extracted from supplied render.js, summon-palettes.js and words.js. Material directions are prototypes. */
const VFX_DATA = {
  "version": "0.4.0",
  "elements": {
    "fire": {
      "tier": 1,
      "family": "fire",
      "components": [
        "fire"
      ],
      "spell": {
        "core": "#fff7d6",
        "primary": "#ff7722",
        "secondary": "#e63917",
        "rim": "#ffad42"
      },
      "summon": {
        "core": "#fff7d6",
        "primary": "#ff7722",
        "secondary": "#e63917",
        "rim": "#ffad42"
      },
      "material": "flame"
    },
    "ice": {
      "tier": 1,
      "family": "ice",
      "components": [
        "ice"
      ],
      "spell": {
        "core": "#f2ffff",
        "primary": "#29d6ff",
        "summonTint": "#9ceeff",
        "secondary": "#0077c2",
        "rim": "#a6f4ff"
      },
      "summon": {
        "core": "#f2ffff",
        "primary": "#29d6ff",
        "summonTint": "#9ceeff",
        "secondary": "#0077c2",
        "rim": "#a6f4ff"
      },
      "material": "crystal"
    },
    "lightning": {
      "tier": 1,
      "family": "lightning",
      "components": [
        "lightning"
      ],
      "spell": {
        "core": "#ffffff",
        "primary": "#ffe53b",
        "secondary": "#9b5de5",
        "rim": "#fff699"
      },
      "summon": {
        "core": "#ffffff",
        "primary": "#ffe53b",
        "secondary": "#9b5de5",
        "rim": "#fff699"
      },
      "material": "electric"
    },
    "earth": {
      "tier": 1,
      "family": "earth",
      "components": [
        "earth"
      ],
      "spell": {
        "core": "#fff2cf",
        "primary": "#c9944c",
        "secondary": "#6b4725",
        "rim": "#e8c17d"
      },
      "summon": {
        "core": "#fff2cf",
        "primary": "#c9944c",
        "secondary": "#6b4725",
        "rim": "#e8c17d"
      },
      "material": "rock"
    },
    "water": {
      "tier": 1,
      "family": "water",
      "components": [
        "water"
      ],
      "spell": {
        "core": "#ebffff",
        "primary": "#3cb9f5",
        "summonTint": "#387dea",
        "secondary": "#175a94",
        "rim": "#8ee3ff"
      },
      "summon": {
        "core": "#ebffff",
        "primary": "#3cb9f5",
        "summonTint": "#387dea",
        "secondary": "#175a94",
        "rim": "#8ee3ff"
      },
      "material": "liquid"
    },
    "wind": {
      "tier": 1,
      "family": "wind",
      "components": [
        "wind"
      ],
      "spell": {
        "core": "#f3fff6",
        "primary": "#86e3b6",
        "secondary": "#2d7f6e",
        "rim": "#c2fae0"
      },
      "summon": {
        "core": "#f3fff6",
        "primary": "#86e3b6",
        "secondary": "#2d7f6e",
        "rim": "#c2fae0"
      },
      "material": "air"
    },
    "akki": {
      "tier": 2,
      "family": "fire",
      "components": [
        "fire"
      ],
      "spell": {
        "core": "#fff6b7",
        "primary": "#ff5741",
        "secondary": "#a32251",
        "rim": "#ffad69",
        "summonTint": "#ee3050",
        "summonMark": [
          "..+..",
          "..#+.",
          ".+##.",
          "+###+",
          ".+#+."
        ]
      },
      "summon": {
        "core": "#fff6b7",
        "primary": "#ff5741",
        "secondary": "#a32251",
        "rim": "#ffad69",
        "summonTint": "#ee3050",
        "summonMark": [
          "..+..",
          "..#+.",
          ".+##.",
          "+###+",
          ".+#+."
        ]
      },
      "material": "flame"
    },
    "heman": {
      "tier": 2,
      "family": "ice",
      "components": [
        "ice"
      ],
      "spell": {
        "core": "#e7f1ff",
        "primary": "#7aa8ff",
        "secondary": "#4a50be",
        "rim": "#9ed8ff",
        "summonTint": "#8b92ff",
        "summonMark": [
          "+.+.+",
          ".###.",
          "+###+",
          ".###.",
          "+.+.+"
        ]
      },
      "summon": {
        "core": "#e7f1ff",
        "primary": "#7aa8ff",
        "secondary": "#4a50be",
        "rim": "#9ed8ff",
        "summonTint": "#8b92ff",
        "summonMark": [
          "+.+.+",
          ".###.",
          "+###+",
          ".###.",
          "+.+.+"
        ]
      },
      "material": "crystal"
    },
    "asani": {
      "tier": 2,
      "family": "lightning",
      "components": [
        "lightning"
      ],
      "spell": {
        "core": "#fff2ff",
        "primary": "#dba1ff",
        "secondary": "#7934ca",
        "rim": "#ffda98",
        "summonTint": "#bd6bff",
        "summonMark": [
          "..+#.",
          ".+#..",
          ".##+.",
          "..#+.",
          ".#+.."
        ]
      },
      "summon": {
        "core": "#fff2ff",
        "primary": "#dba1ff",
        "secondary": "#7934ca",
        "rim": "#ffda98",
        "summonTint": "#bd6bff",
        "summonMark": [
          "..+#.",
          ".+#..",
          ".##+.",
          "..#+.",
          ".#+.."
        ]
      },
      "material": "electric"
    },
    "pathaphi": {
      "tier": 2,
      "family": "earth",
      "components": [
        "earth"
      ],
      "spell": {
        "core": "#fff3c4",
        "primary": "#e0a84d",
        "secondary": "#74481e",
        "rim": "#f7d588",
        "summonTint": "#af755d",
        "summonMark": [
          "..+..",
          ".+#+.",
          "+###+",
          ".+#+.",
          "..+.."
        ]
      },
      "summon": {
        "core": "#fff3c4",
        "primary": "#e0a84d",
        "secondary": "#74481e",
        "rim": "#f7d588",
        "summonTint": "#af755d",
        "summonMark": [
          "..+..",
          ".+#+.",
          "+###+",
          ".+#+.",
          "..+.."
        ]
      },
      "material": "rock"
    },
    "wari": {
      "tier": 2,
      "family": "water",
      "components": [
        "water"
      ],
      "spell": {
        "core": "#e9ffff",
        "primary": "#44d0ff",
        "secondary": "#14629c",
        "rim": "#a8f2ff",
        "summonTint": "#28c7cd",
        "summonMark": [
          "..+..",
          ".+#+.",
          ".###.",
          "+###+",
          ".+++."
        ]
      },
      "summon": {
        "core": "#e9ffff",
        "primary": "#44d0ff",
        "secondary": "#14629c",
        "rim": "#a8f2ff",
        "summonTint": "#28c7cd",
        "summonMark": [
          "..+..",
          ".+#+.",
          ".###.",
          "+###+",
          ".+++."
        ]
      },
      "material": "liquid"
    },
    "vayu": {
      "tier": 2,
      "family": "wind",
      "components": [
        "wind"
      ],
      "spell": {
        "core": "#f3fff3",
        "primary": "#94e7ae",
        "secondary": "#398d82",
        "rim": "#c8f9c0",
        "summonTint": "#65d56e",
        "summonMark": [
          "..+++",
          ".+#..",
          "+###+",
          "...#+",
          ".+++."
        ]
      },
      "summon": {
        "core": "#f3fff3",
        "primary": "#94e7ae",
        "secondary": "#398d82",
        "rim": "#c8f9c0",
        "summonTint": "#65d56e",
        "summonMark": [
          "..+++",
          ".+#..",
          "+###+",
          "...#+",
          ".+++."
        ]
      },
      "material": "air"
    },
    "magma": {
      "tier": 3,
      "family": "fire",
      "components": [
        "earth",
        "fire"
      ],
      "spell": {
        "core": "#ffed99",
        "primary": "#ff8543",
        "secondary": "#b73e23",
        "rim": "#ffc354"
      },
      "summon": {
        "shadow": "#30252B",
        "midtone": "#92402E",
        "highlight": "#E87938",
        "spark": "#FFD369",
        "core": "#FFD369",
        "aura": "#D95C35",
        "rim": "#F5A75A",
        "markColors": {
          "#": "#FFD369",
          "+": "#FF9D49"
        },
        "summonMark": [
          "..++...",
          "...##..",
          ".###++.",
          "+##.##.",
          ".+...#+"
        ]
      },
      "material": "molten"
    },
    "mudmire": {
      "tier": 3,
      "family": "earth",
      "components": [
        "earth",
        "water"
      ],
      "spell": {
        "core": "#f5ecd5",
        "primary": "#8b6c42",
        "secondary": "#4e3b20",
        "rim": "#c2a677"
      },
      "summon": {
        "shadow": "#302E23",
        "midtone": "#716747",
        "highlight": "#AAA06A",
        "spark": "#C5E5A0",
        "core": "#C5E5A0",
        "aura": "#756E44",
        "rim": "#A4BD77",
        "markColors": {
          "#": "#C5E5A0",
          "+": "#8BC081"
        },
        "summonMark": [
          "....+..",
          "..##...",
          ".####+.",
          "+##..##",
          "..+++.."
        ]
      },
      "material": "mud"
    },
    "dust": {
      "tier": 3,
      "family": "wind",
      "components": [
        "earth",
        "wind"
      ],
      "spell": {
        "core": "#f7f4ea",
        "primary": "#b8a98a",
        "secondary": "#6b5e43",
        "rim": "#e2d8c3"
      },
      "summon": {
        "shadow": "#594A3B",
        "midtone": "#AD9975",
        "highlight": "#E5D4AE",
        "spark": "#FFF1D0",
        "core": "#FFF1D0",
        "aura": "#BEA37A",
        "rim": "#E3C99E",
        "markColors": {
          "#": "#FFF1D0",
          "+": "#856A4D"
        },
        "summonMark": [
          "...++..",
          ".###...",
          "+..###+",
          "...##..",
          ".++...."
        ]
      },
      "material": "sand"
    },
    "permafrost": {
      "tier": 3,
      "family": "ice",
      "components": [
        "earth",
        "ice"
      ],
      "spell": {
        "core": "#eaf6ff",
        "primary": "#6fb2d2",
        "secondary": "#315674",
        "rim": "#b5e1f7"
      },
      "summon": {
        "shadow": "#293E51",
        "midtone": "#63859B",
        "highlight": "#B8D6E3",
        "spark": "#DAFAFF",
        "core": "#DAFAFF",
        "aura": "#6795AA",
        "rim": "#A0D7E6",
        "markColors": {
          "#": "#DAFAFF",
          "+": "#82CCD8"
        },
        "summonMark": [
          "...#...",
          "..#+#..",
          "+#..##.",
          ".##+#.+",
          "..+#..."
        ]
      },
      "material": "frozenRock"
    },
    "magnet": {
      "tier": 3,
      "family": "lightning",
      "components": [
        "earth",
        "lightning"
      ],
      "spell": {
        "core": "#fff0f0",
        "primary": "#e65c7b",
        "secondary": "#5a3d7a",
        "rim": "#9bb8ff"
      },
      "summon": {
        "shadow": "#292736",
        "midtone": "#625F78",
        "highlight": "#A3A9BC",
        "spark": "#FF729C",
        "core": "#FF729C",
        "aura": "#8C83A7",
        "rim": "#C58BB7",
        "markColors": {
          "#": "#FFB7D0",
          "+": "#D2B1E7"
        },
        "summonMark": [
          ".#+.+#.",
          "+##.##+",
          ".#...#.",
          ".##.##.",
          "...+..."
        ]
      },
      "material": "metal"
    },
    "mist": {
      "tier": 3,
      "family": "water",
      "components": [
        "water",
        "fire"
      ],
      "spell": {
        "core": "#f2fff7",
        "primary": "#93dbc6",
        "secondary": "#4e807b",
        "rim": "#c0eade"
      },
      "summon": {
        "shadow": "#536C70",
        "midtone": "#9DBDB7",
        "highlight": "#DDECE7",
        "spark": "#F5FFF9",
        "core": "#F5FFF9",
        "aura": "#94BCB1",
        "rim": "#C4DDD2",
        "markColors": {
          "#": "#F5FFF9",
          "+": "#5D8C82"
        },
        "summonMark": [
          "..+++..",
          ".##..++",
          "...###.",
          "+##....",
          "..+##+."
        ]
      },
      "material": "vapor"
    },
    "hail": {
      "tier": 3,
      "family": "ice",
      "components": [
        "water",
        "ice"
      ],
      "spell": {
        "core": "#f5fdff",
        "primary": "#b7e9ff",
        "secondary": "#518bcf",
        "rim": "#d0e1ff"
      },
      "summon": {
        "shadow": "#4B729D",
        "midtone": "#A2C5E6",
        "highlight": "#F0F8FF",
        "spark": "#B9F5FF",
        "core": "#B9F5FF",
        "aura": "#8EB6DD",
        "rim": "#C6EBFF",
        "markColors": {
          "#": "#24365C",
          "+": "#B9F5FF"
        },
        "summonMark": [
          ".+...+.",
          "..#.#..",
          ".#+#..+",
          "+..##..",
          "..+..#."
        ]
      },
      "material": "pellets"
    },
    "monsoon": {
      "tier": 3,
      "family": "water",
      "components": [
        "water",
        "wind"
      ],
      "spell": {
        "core": "#e6ffff",
        "primary": "#3cbcd0",
        "secondary": "#1d5a73",
        "rim": "#88f3ff"
      },
      "summon": {
        "shadow": "#153D50",
        "midtone": "#287F8B",
        "highlight": "#69CBD0",
        "spark": "#A3FFE9",
        "core": "#A3FFE9",
        "aura": "#389AA6",
        "rim": "#7AE9D3",
        "markColors": {
          "#": "#A3FFE9",
          "+": "#62DFBC"
        },
        "summonMark": [
          "..###+.",
          ".##...+",
          "+#..##.",
          ".#...#+",
          "..###.."
        ]
      },
      "material": "vortex"
    },
    "shockstream": {
      "tier": 3,
      "family": "lightning",
      "components": [
        "water",
        "lightning"
      ],
      "spell": {
        "core": "#f0ffff",
        "primary": "#4dd2ff",
        "secondary": "#4343a8",
        "rim": "#bfeaff"
      },
      "summon": {
        "shadow": "#242B69",
        "midtone": "#345EBE",
        "highlight": "#53BFFF",
        "spark": "#E8FF85",
        "core": "#E8FF85",
        "aura": "#487FE2",
        "rim": "#6AD5FF",
        "markColors": {
          "#": "#E8FF85",
          "+": "#76ECF4"
        },
        "summonMark": [
          "...#+..",
          "..##...",
          ".+####.",
          "....##+",
          "..##+.."
        ]
      },
      "material": "electricWater"
    },
    "thunderstorm": {
      "tier": 3,
      "family": "lightning",
      "components": [
        "wind",
        "lightning"
      ],
      "spell": {
        "core": "#fcffee",
        "primary": "#abef79",
        "secondary": "#557b9f",
        "rim": "#eaffaa"
      },
      "summon": {
        "shadow": "#272D40",
        "midtone": "#515D78",
        "highlight": "#9DA6C2",
        "spark": "#D8FF72",
        "core": "#D8FF72",
        "aura": "#687596",
        "rim": "#A7B97E",
        "markColors": {
          "#": "#D8FF72",
          "+": "#9EC85E"
        },
        "summonMark": [
          "..++##.",
          ".###...",
          "+##.##+",
          "...##..",
          "..#+..."
        ]
      },
      "material": "stormCloud"
    },
    "heatwave": {
      "tier": 3,
      "family": "fire",
      "components": [
        "wind",
        "fire"
      ],
      "spell": {
        "core": "#fff0d0",
        "primary": "#ff6e30",
        "secondary": "#962015",
        "rim": "#ffb566"
      },
      "summon": {
        "shadow": "#713028",
        "midtone": "#CC7339",
        "highlight": "#F4C16C",
        "spark": "#FFF2B0",
        "core": "#FFF2B0",
        "aura": "#DA834A",
        "rim": "#F5B961",
        "markColors": {
          "#": "#FFF2B0",
          "+": "#9B4232"
        },
        "summonMark": [
          ".+..#+.",
          "..##.#.",
          ".##.##+",
          "+#..##.",
          ".+##+.."
        ]
      },
      "material": "thermal"
    },
    "chillgale": {
      "tier": 3,
      "family": "ice",
      "components": [
        "wind",
        "ice"
      ],
      "spell": {
        "core": "#f0faff",
        "primary": "#8cd5e8",
        "secondary": "#3a6b88",
        "rim": "#c8f2ff"
      },
      "summon": {
        "shadow": "#30555D",
        "midtone": "#62A9AF",
        "highlight": "#ADE8E7",
        "spark": "#E5FFFF",
        "core": "#E5FFFF",
        "aura": "#68B5B7",
        "rim": "#A1DBD1",
        "markColors": {
          "#": "#E5FFFF",
          "+": "#42918E"
        },
        "summonMark": [
          "...#..+",
          ".##+##.",
          "+..#...",
          ".##+##+",
          "...#..."
        ]
      },
      "material": "frostAir"
    },
    "plasma": {
      "tier": 3,
      "family": "fire",
      "components": [
        "fire",
        "lightning"
      ],
      "spell": {
        "core": "#ffffff",
        "primary": "#e040fb",
        "secondary": "#7c0099",
        "rim": "#ff80ab"
      },
      "summon": {
        "shadow": "#351A55",
        "midtone": "#8D39B0",
        "highlight": "#D96EEA",
        "spark": "#FFB5F8",
        "core": "#FFB5F8",
        "aura": "#AB55CC",
        "rim": "#DE8EE7",
        "markColors": {
          "#": "#FFB5F8",
          "+": "#EE88CD"
        },
        "summonMark": [
          "..#..+.",
          ".+###..",
          "##+.+##",
          "..###+.",
          ".+..#.."
        ]
      },
      "material": "plasma"
    },
    "scald": {
      "tier": 3,
      "family": "fire",
      "components": [
        "fire",
        "ice"
      ],
      "spell": {
        "core": "#fff5f0",
        "primary": "#ff7052",
        "secondary": "#703858",
        "rim": "#ffc0a8"
      },
      "summon": {
        "shadow": "#65394B",
        "midtone": "#C76B63",
        "highlight": "#E9B3A6",
        "spark": "#FFF1DE",
        "core": "#FFF1DE",
        "aura": "#CC7D79",
        "rim": "#E8A798",
        "markColors": {
          "#": "#FFF1DE",
          "+": "#A6485C"
        },
        "summonMark": [
          "..#..+.",
          ".#+.#..",
          ".#..#+.",
          "..##...",
          "+####+."
        ]
      },
      "material": "steamWater"
    },
    "frostvolt": {
      "tier": 3,
      "family": "lightning",
      "components": [
        "ice",
        "lightning"
      ],
      "spell": {
        "core": "#f5f0ff",
        "primary": "#a78bfa",
        "secondary": "#4338ca",
        "rim": "#c4b5fd"
      },
      "summon": {
        "shadow": "#303C79",
        "midtone": "#727DD0",
        "highlight": "#B2B9F5",
        "spark": "#E6D5FF",
        "core": "#E6D5FF",
        "aura": "#8188D7",
        "rim": "#B3A9F0",
        "markColors": {
          "#": "#E6D5FF",
          "+": "#C39AF0"
        },
        "summonMark": [
          "...##..",
          "..##.+.",
          ".+####+",
          "...##..",
          "..##..."
        ]
      },
      "material": "electricCrystal"
    }
  },
  "forms": [
    "shot",
    "spear",
    "axe",
    "chakram",
    "beam",
    "wave",
    "storm"
  ],
  "grammar": {
    "shot/fire/normal": [
      "shot",
      "fire"
    ],
    "shot/fire/large": [
      "shot",
      "fire",
      "large"
    ],
    "shot/fire/grand": [
      "grand",
      "shot",
      "fire"
    ],
    "shot/ice/normal": [
      "shot",
      "ice"
    ],
    "shot/ice/large": [
      "shot",
      "ice",
      "large"
    ],
    "shot/ice/grand": [
      "grand",
      "shot",
      "ice"
    ],
    "shot/lightning/normal": [
      "shot",
      "lightning"
    ],
    "shot/lightning/large": [
      "shot",
      "lightning",
      "large"
    ],
    "shot/lightning/grand": [
      "grand",
      "shot",
      "lightning"
    ],
    "shot/earth/normal": [
      "shot",
      "earth"
    ],
    "shot/earth/large": [
      "shot",
      "earth",
      "large"
    ],
    "shot/earth/grand": [
      "grand",
      "shot",
      "earth"
    ],
    "shot/water/normal": [
      "shot",
      "water"
    ],
    "shot/water/large": [
      "shot",
      "water",
      "large"
    ],
    "shot/water/grand": [
      "grand",
      "shot",
      "water"
    ],
    "shot/wind/normal": [
      "shot",
      "wind"
    ],
    "shot/wind/large": [
      "shot",
      "wind",
      "large"
    ],
    "shot/wind/grand": [
      "grand",
      "shot",
      "wind"
    ],
    "shot/akki/normal": [
      "shot",
      "akki"
    ],
    "shot/akki/large": [
      "shot",
      "akki",
      "large"
    ],
    "shot/akki/grand": [
      "grand",
      "shot",
      "akki"
    ],
    "shot/heman/normal": [
      "shot",
      "heman"
    ],
    "shot/heman/large": [
      "shot",
      "heman",
      "large"
    ],
    "shot/heman/grand": [
      "grand",
      "shot",
      "heman"
    ],
    "shot/asani/normal": [
      "shot",
      "asani"
    ],
    "shot/asani/large": [
      "shot",
      "asani",
      "large"
    ],
    "shot/asani/grand": [
      "grand",
      "shot",
      "asani"
    ],
    "shot/pathaphi/normal": [
      "shot",
      "pathaphi"
    ],
    "shot/pathaphi/large": [
      "shot",
      "pathaphi",
      "large"
    ],
    "shot/pathaphi/grand": [
      "grand",
      "shot",
      "pathaphi"
    ],
    "shot/wari/normal": [
      "shot",
      "wari"
    ],
    "shot/wari/large": [
      "shot",
      "wari",
      "large"
    ],
    "shot/wari/grand": [
      "grand",
      "shot",
      "wari"
    ],
    "shot/vayu/normal": [
      "shot",
      "vayu"
    ],
    "shot/vayu/large": [
      "shot",
      "vayu",
      "large"
    ],
    "shot/vayu/grand": [
      "grand",
      "shot",
      "vayu"
    ],
    "shot/magma/normal": [
      "shot",
      "magma"
    ],
    "shot/magma/large": [
      "shot",
      "magma",
      "large"
    ],
    "shot/magma/grand": [
      "grand",
      "shot",
      "magma"
    ],
    "shot/mudmire/normal": [
      "shot",
      "mudmire"
    ],
    "shot/mudmire/large": [
      "shot",
      "mudmire",
      "large"
    ],
    "shot/mudmire/grand": [
      "grand",
      "shot",
      "mudmire"
    ],
    "shot/dust/normal": [
      "shot",
      "dust"
    ],
    "shot/dust/large": [
      "shot",
      "dust",
      "large"
    ],
    "shot/dust/grand": [
      "grand",
      "shot",
      "dust"
    ],
    "shot/permafrost/normal": [
      "shot",
      "permafrost"
    ],
    "shot/permafrost/large": [
      "shot",
      "permafrost",
      "large"
    ],
    "shot/permafrost/grand": [
      "grand",
      "shot",
      "permafrost"
    ],
    "shot/magnet/normal": [
      "shot",
      "magnet"
    ],
    "shot/magnet/large": [
      "shot",
      "magnet",
      "large"
    ],
    "shot/magnet/grand": [
      "grand",
      "shot",
      "magnet"
    ],
    "shot/mist/normal": [
      "shot",
      "mist"
    ],
    "shot/mist/large": [
      "shot",
      "mist",
      "large"
    ],
    "shot/mist/grand": [
      "grand",
      "shot",
      "mist"
    ],
    "shot/hail/normal": [
      "shot",
      "hail"
    ],
    "shot/hail/large": [
      "shot",
      "hail",
      "large"
    ],
    "shot/hail/grand": [
      "grand",
      "shot",
      "hail"
    ],
    "shot/monsoon/normal": [
      "shot",
      "monsoon"
    ],
    "shot/monsoon/large": [
      "shot",
      "monsoon",
      "large"
    ],
    "shot/monsoon/grand": [
      "grand",
      "shot",
      "monsoon"
    ],
    "shot/shockstream/normal": [
      "shot",
      "shockstream"
    ],
    "shot/shockstream/large": [
      "shot",
      "shockstream",
      "large"
    ],
    "shot/shockstream/grand": [
      "grand",
      "shot",
      "shockstream"
    ],
    "shot/thunderstorm/normal": [
      "shot",
      "thunderstorm"
    ],
    "shot/thunderstorm/large": [
      "shot",
      "thunderstorm",
      "large"
    ],
    "shot/thunderstorm/grand": [
      "grand",
      "shot",
      "thunderstorm"
    ],
    "shot/heatwave/normal": [
      "shot",
      "heatwave"
    ],
    "shot/heatwave/large": [
      "shot",
      "heatwave",
      "large"
    ],
    "shot/heatwave/grand": [
      "grand",
      "shot",
      "heatwave"
    ],
    "shot/chillgale/normal": [
      "shot",
      "chillgale"
    ],
    "shot/chillgale/large": [
      "shot",
      "chillgale",
      "large"
    ],
    "shot/chillgale/grand": [
      "grand",
      "shot",
      "chillgale"
    ],
    "shot/plasma/normal": [
      "shot",
      "plasma"
    ],
    "shot/plasma/large": [
      "shot",
      "plasma",
      "large"
    ],
    "shot/plasma/grand": [
      "grand",
      "shot",
      "plasma"
    ],
    "shot/scald/normal": [
      "shot",
      "scald"
    ],
    "shot/scald/large": [
      "shot",
      "scald",
      "large"
    ],
    "shot/scald/grand": [
      "grand",
      "shot",
      "scald"
    ],
    "shot/frostvolt/normal": [
      "shot",
      "frostvolt"
    ],
    "shot/frostvolt/large": [
      "shot",
      "frostvolt",
      "large"
    ],
    "shot/frostvolt/grand": [
      "grand",
      "shot",
      "frostvolt"
    ],
    "spear/fire/normal": [
      "spear",
      "fire"
    ],
    "spear/fire/large": [
      "spear",
      "fire",
      "large"
    ],
    "spear/fire/grand": [
      "grand",
      "spear",
      "fire"
    ],
    "spear/ice/normal": [
      "spear",
      "ice"
    ],
    "spear/ice/large": [
      "spear",
      "ice",
      "large"
    ],
    "spear/ice/grand": [
      "grand",
      "spear",
      "ice"
    ],
    "spear/lightning/normal": [
      "spear",
      "lightning"
    ],
    "spear/lightning/large": [
      "spear",
      "lightning",
      "large"
    ],
    "spear/lightning/grand": [
      "grand",
      "spear",
      "lightning"
    ],
    "spear/earth/normal": [
      "spear",
      "earth"
    ],
    "spear/earth/large": [
      "spear",
      "earth",
      "large"
    ],
    "spear/earth/grand": [
      "grand",
      "spear",
      "earth"
    ],
    "spear/water/normal": [
      "spear",
      "water"
    ],
    "spear/water/large": [
      "spear",
      "water",
      "large"
    ],
    "spear/water/grand": [
      "grand",
      "spear",
      "water"
    ],
    "spear/wind/normal": [
      "spear",
      "wind"
    ],
    "spear/wind/large": [
      "spear",
      "wind",
      "large"
    ],
    "spear/wind/grand": [
      "grand",
      "spear",
      "wind"
    ],
    "spear/akki/normal": [
      "spear",
      "akki"
    ],
    "spear/akki/large": [
      "spear",
      "akki",
      "large"
    ],
    "spear/akki/grand": [
      "grand",
      "spear",
      "akki"
    ],
    "spear/heman/normal": [
      "spear",
      "heman"
    ],
    "spear/heman/large": [
      "spear",
      "heman",
      "large"
    ],
    "spear/heman/grand": [
      "grand",
      "spear",
      "heman"
    ],
    "spear/asani/normal": [
      "spear",
      "asani"
    ],
    "spear/asani/large": [
      "spear",
      "asani",
      "large"
    ],
    "spear/asani/grand": [
      "grand",
      "spear",
      "asani"
    ],
    "spear/pathaphi/normal": [
      "spear",
      "pathaphi"
    ],
    "spear/pathaphi/large": [
      "spear",
      "pathaphi",
      "large"
    ],
    "spear/pathaphi/grand": [
      "grand",
      "spear",
      "pathaphi"
    ],
    "spear/wari/normal": [
      "spear",
      "wari"
    ],
    "spear/wari/large": [
      "spear",
      "wari",
      "large"
    ],
    "spear/wari/grand": [
      "grand",
      "spear",
      "wari"
    ],
    "spear/vayu/normal": [
      "spear",
      "vayu"
    ],
    "spear/vayu/large": [
      "spear",
      "vayu",
      "large"
    ],
    "spear/vayu/grand": [
      "grand",
      "spear",
      "vayu"
    ],
    "spear/magma/normal": [
      "spear",
      "magma"
    ],
    "spear/magma/large": [
      "spear",
      "magma",
      "large"
    ],
    "spear/magma/grand": [
      "grand",
      "spear",
      "magma"
    ],
    "spear/mudmire/normal": [
      "spear",
      "mudmire"
    ],
    "spear/mudmire/large": [
      "spear",
      "mudmire",
      "large"
    ],
    "spear/mudmire/grand": [
      "grand",
      "spear",
      "mudmire"
    ],
    "spear/dust/normal": [
      "spear",
      "dust"
    ],
    "spear/dust/large": [
      "spear",
      "dust",
      "large"
    ],
    "spear/dust/grand": [
      "grand",
      "spear",
      "dust"
    ],
    "spear/permafrost/normal": [
      "spear",
      "permafrost"
    ],
    "spear/permafrost/large": [
      "spear",
      "permafrost",
      "large"
    ],
    "spear/permafrost/grand": [
      "grand",
      "spear",
      "permafrost"
    ],
    "spear/magnet/normal": [
      "spear",
      "magnet"
    ],
    "spear/magnet/large": [
      "spear",
      "magnet",
      "large"
    ],
    "spear/magnet/grand": [
      "grand",
      "spear",
      "magnet"
    ],
    "spear/mist/normal": [
      "spear",
      "mist"
    ],
    "spear/mist/large": [
      "spear",
      "mist",
      "large"
    ],
    "spear/mist/grand": [
      "grand",
      "spear",
      "mist"
    ],
    "spear/hail/normal": [
      "spear",
      "hail"
    ],
    "spear/hail/large": [
      "spear",
      "hail",
      "large"
    ],
    "spear/hail/grand": [
      "grand",
      "spear",
      "hail"
    ],
    "spear/monsoon/normal": [
      "spear",
      "monsoon"
    ],
    "spear/monsoon/large": [
      "spear",
      "monsoon",
      "large"
    ],
    "spear/monsoon/grand": [
      "grand",
      "spear",
      "monsoon"
    ],
    "spear/shockstream/normal": [
      "spear",
      "shockstream"
    ],
    "spear/shockstream/large": [
      "spear",
      "shockstream",
      "large"
    ],
    "spear/shockstream/grand": [
      "grand",
      "spear",
      "shockstream"
    ],
    "spear/thunderstorm/normal": [
      "spear",
      "thunderstorm"
    ],
    "spear/thunderstorm/large": [
      "spear",
      "thunderstorm",
      "large"
    ],
    "spear/thunderstorm/grand": [
      "grand",
      "spear",
      "thunderstorm"
    ],
    "spear/heatwave/normal": [
      "spear",
      "heatwave"
    ],
    "spear/heatwave/large": [
      "spear",
      "heatwave",
      "large"
    ],
    "spear/heatwave/grand": [
      "grand",
      "spear",
      "heatwave"
    ],
    "spear/chillgale/normal": [
      "spear",
      "chillgale"
    ],
    "spear/chillgale/large": [
      "spear",
      "chillgale",
      "large"
    ],
    "spear/chillgale/grand": [
      "grand",
      "spear",
      "chillgale"
    ],
    "spear/plasma/normal": [
      "spear",
      "plasma"
    ],
    "spear/plasma/large": [
      "spear",
      "plasma",
      "large"
    ],
    "spear/plasma/grand": [
      "grand",
      "spear",
      "plasma"
    ],
    "spear/scald/normal": [
      "spear",
      "scald"
    ],
    "spear/scald/large": [
      "spear",
      "scald",
      "large"
    ],
    "spear/scald/grand": [
      "grand",
      "spear",
      "scald"
    ],
    "spear/frostvolt/normal": [
      "spear",
      "frostvolt"
    ],
    "spear/frostvolt/large": [
      "spear",
      "frostvolt",
      "large"
    ],
    "spear/frostvolt/grand": [
      "grand",
      "spear",
      "frostvolt"
    ],
    "axe/fire/normal": [
      "axe",
      "fire"
    ],
    "axe/fire/large": [
      "axe",
      "fire",
      "large"
    ],
    "axe/fire/grand": [
      "grand",
      "axe",
      "fire"
    ],
    "axe/ice/normal": [
      "axe",
      "ice"
    ],
    "axe/ice/large": [
      "axe",
      "ice",
      "large"
    ],
    "axe/ice/grand": [
      "grand",
      "axe",
      "ice"
    ],
    "axe/lightning/normal": [
      "axe",
      "lightning"
    ],
    "axe/lightning/large": [
      "axe",
      "lightning",
      "large"
    ],
    "axe/lightning/grand": [
      "grand",
      "axe",
      "lightning"
    ],
    "axe/earth/normal": [
      "axe",
      "earth"
    ],
    "axe/earth/large": [
      "axe",
      "earth",
      "large"
    ],
    "axe/earth/grand": [
      "grand",
      "axe",
      "earth"
    ],
    "axe/water/normal": [
      "axe",
      "water"
    ],
    "axe/water/large": [
      "axe",
      "water",
      "large"
    ],
    "axe/water/grand": [
      "grand",
      "axe",
      "water"
    ],
    "axe/wind/normal": [
      "axe",
      "wind"
    ],
    "axe/wind/large": [
      "axe",
      "wind",
      "large"
    ],
    "axe/wind/grand": [
      "grand",
      "axe",
      "wind"
    ],
    "axe/akki/normal": [
      "axe",
      "akki"
    ],
    "axe/akki/large": [
      "axe",
      "akki",
      "large"
    ],
    "axe/akki/grand": [
      "grand",
      "axe",
      "akki"
    ],
    "axe/heman/normal": [
      "axe",
      "heman"
    ],
    "axe/heman/large": [
      "axe",
      "heman",
      "large"
    ],
    "axe/heman/grand": [
      "grand",
      "axe",
      "heman"
    ],
    "axe/asani/normal": [
      "axe",
      "asani"
    ],
    "axe/asani/large": [
      "axe",
      "asani",
      "large"
    ],
    "axe/asani/grand": [
      "grand",
      "axe",
      "asani"
    ],
    "axe/pathaphi/normal": [
      "axe",
      "pathaphi"
    ],
    "axe/pathaphi/large": [
      "axe",
      "pathaphi",
      "large"
    ],
    "axe/pathaphi/grand": [
      "grand",
      "axe",
      "pathaphi"
    ],
    "axe/wari/normal": [
      "axe",
      "wari"
    ],
    "axe/wari/large": [
      "axe",
      "wari",
      "large"
    ],
    "axe/wari/grand": [
      "grand",
      "axe",
      "wari"
    ],
    "axe/vayu/normal": [
      "axe",
      "vayu"
    ],
    "axe/vayu/large": [
      "axe",
      "vayu",
      "large"
    ],
    "axe/vayu/grand": [
      "grand",
      "axe",
      "vayu"
    ],
    "axe/magma/normal": [
      "axe",
      "magma"
    ],
    "axe/magma/large": [
      "axe",
      "magma",
      "large"
    ],
    "axe/magma/grand": [
      "grand",
      "axe",
      "magma"
    ],
    "axe/mudmire/normal": [
      "axe",
      "mudmire"
    ],
    "axe/mudmire/large": [
      "axe",
      "mudmire",
      "large"
    ],
    "axe/mudmire/grand": [
      "grand",
      "axe",
      "mudmire"
    ],
    "axe/dust/normal": [
      "axe",
      "dust"
    ],
    "axe/dust/large": [
      "axe",
      "dust",
      "large"
    ],
    "axe/dust/grand": [
      "grand",
      "axe",
      "dust"
    ],
    "axe/permafrost/normal": [
      "axe",
      "permafrost"
    ],
    "axe/permafrost/large": [
      "axe",
      "permafrost",
      "large"
    ],
    "axe/permafrost/grand": [
      "grand",
      "axe",
      "permafrost"
    ],
    "axe/magnet/normal": [
      "axe",
      "magnet"
    ],
    "axe/magnet/large": [
      "axe",
      "magnet",
      "large"
    ],
    "axe/magnet/grand": [
      "grand",
      "axe",
      "magnet"
    ],
    "axe/mist/normal": [
      "axe",
      "mist"
    ],
    "axe/mist/large": [
      "axe",
      "mist",
      "large"
    ],
    "axe/mist/grand": [
      "grand",
      "axe",
      "mist"
    ],
    "axe/hail/normal": [
      "axe",
      "hail"
    ],
    "axe/hail/large": [
      "axe",
      "hail",
      "large"
    ],
    "axe/hail/grand": [
      "grand",
      "axe",
      "hail"
    ],
    "axe/monsoon/normal": [
      "axe",
      "monsoon"
    ],
    "axe/monsoon/large": [
      "axe",
      "monsoon",
      "large"
    ],
    "axe/monsoon/grand": [
      "grand",
      "axe",
      "monsoon"
    ],
    "axe/shockstream/normal": [
      "axe",
      "shockstream"
    ],
    "axe/shockstream/large": [
      "axe",
      "shockstream",
      "large"
    ],
    "axe/shockstream/grand": [
      "grand",
      "axe",
      "shockstream"
    ],
    "axe/thunderstorm/normal": [
      "axe",
      "thunderstorm"
    ],
    "axe/thunderstorm/large": [
      "axe",
      "thunderstorm",
      "large"
    ],
    "axe/thunderstorm/grand": [
      "grand",
      "axe",
      "thunderstorm"
    ],
    "axe/heatwave/normal": [
      "axe",
      "heatwave"
    ],
    "axe/heatwave/large": [
      "axe",
      "heatwave",
      "large"
    ],
    "axe/heatwave/grand": [
      "grand",
      "axe",
      "heatwave"
    ],
    "axe/chillgale/normal": [
      "axe",
      "chillgale"
    ],
    "axe/chillgale/large": [
      "axe",
      "chillgale",
      "large"
    ],
    "axe/chillgale/grand": [
      "grand",
      "axe",
      "chillgale"
    ],
    "axe/plasma/normal": [
      "axe",
      "plasma"
    ],
    "axe/plasma/large": [
      "axe",
      "plasma",
      "large"
    ],
    "axe/plasma/grand": [
      "grand",
      "axe",
      "plasma"
    ],
    "axe/scald/normal": [
      "axe",
      "scald"
    ],
    "axe/scald/large": [
      "axe",
      "scald",
      "large"
    ],
    "axe/scald/grand": [
      "grand",
      "axe",
      "scald"
    ],
    "axe/frostvolt/normal": [
      "axe",
      "frostvolt"
    ],
    "axe/frostvolt/large": [
      "axe",
      "frostvolt",
      "large"
    ],
    "axe/frostvolt/grand": [
      "grand",
      "axe",
      "frostvolt"
    ],
    "chakram/fire/normal": [
      "chakram",
      "fire"
    ],
    "chakram/fire/large": [
      "chakram",
      "fire",
      "large"
    ],
    "chakram/fire/grand": [
      "grand",
      "chakram",
      "fire"
    ],
    "chakram/ice/normal": [
      "chakram",
      "ice"
    ],
    "chakram/ice/large": [
      "chakram",
      "ice",
      "large"
    ],
    "chakram/ice/grand": [
      "grand",
      "chakram",
      "ice"
    ],
    "chakram/lightning/normal": [
      "chakram",
      "lightning"
    ],
    "chakram/lightning/large": [
      "chakram",
      "lightning",
      "large"
    ],
    "chakram/lightning/grand": [
      "grand",
      "chakram",
      "lightning"
    ],
    "chakram/earth/normal": [
      "chakram",
      "earth"
    ],
    "chakram/earth/large": [
      "chakram",
      "earth",
      "large"
    ],
    "chakram/earth/grand": [
      "grand",
      "chakram",
      "earth"
    ],
    "chakram/water/normal": [
      "chakram",
      "water"
    ],
    "chakram/water/large": [
      "chakram",
      "water",
      "large"
    ],
    "chakram/water/grand": [
      "grand",
      "chakram",
      "water"
    ],
    "chakram/wind/normal": [
      "chakram",
      "wind"
    ],
    "chakram/wind/large": [
      "chakram",
      "wind",
      "large"
    ],
    "chakram/wind/grand": [
      "grand",
      "chakram",
      "wind"
    ],
    "chakram/akki/normal": [
      "chakram",
      "akki"
    ],
    "chakram/akki/large": [
      "chakram",
      "akki",
      "large"
    ],
    "chakram/akki/grand": [
      "grand",
      "chakram",
      "akki"
    ],
    "chakram/heman/normal": [
      "chakram",
      "heman"
    ],
    "chakram/heman/large": [
      "chakram",
      "heman",
      "large"
    ],
    "chakram/heman/grand": [
      "grand",
      "chakram",
      "heman"
    ],
    "chakram/asani/normal": [
      "chakram",
      "asani"
    ],
    "chakram/asani/large": [
      "chakram",
      "asani",
      "large"
    ],
    "chakram/asani/grand": [
      "grand",
      "chakram",
      "asani"
    ],
    "chakram/pathaphi/normal": [
      "chakram",
      "pathaphi"
    ],
    "chakram/pathaphi/large": [
      "chakram",
      "pathaphi",
      "large"
    ],
    "chakram/pathaphi/grand": [
      "grand",
      "chakram",
      "pathaphi"
    ],
    "chakram/wari/normal": [
      "chakram",
      "wari"
    ],
    "chakram/wari/large": [
      "chakram",
      "wari",
      "large"
    ],
    "chakram/wari/grand": [
      "grand",
      "chakram",
      "wari"
    ],
    "chakram/vayu/normal": [
      "chakram",
      "vayu"
    ],
    "chakram/vayu/large": [
      "chakram",
      "vayu",
      "large"
    ],
    "chakram/vayu/grand": [
      "grand",
      "chakram",
      "vayu"
    ],
    "chakram/magma/normal": [
      "chakram",
      "magma"
    ],
    "chakram/magma/large": [
      "chakram",
      "magma",
      "large"
    ],
    "chakram/magma/grand": [
      "grand",
      "chakram",
      "magma"
    ],
    "chakram/mudmire/normal": [
      "chakram",
      "mudmire"
    ],
    "chakram/mudmire/large": [
      "chakram",
      "mudmire",
      "large"
    ],
    "chakram/mudmire/grand": [
      "grand",
      "chakram",
      "mudmire"
    ],
    "chakram/dust/normal": [
      "chakram",
      "dust"
    ],
    "chakram/dust/large": [
      "chakram",
      "dust",
      "large"
    ],
    "chakram/dust/grand": [
      "grand",
      "chakram",
      "dust"
    ],
    "chakram/permafrost/normal": [
      "chakram",
      "permafrost"
    ],
    "chakram/permafrost/large": [
      "chakram",
      "permafrost",
      "large"
    ],
    "chakram/permafrost/grand": [
      "grand",
      "chakram",
      "permafrost"
    ],
    "chakram/magnet/normal": [
      "chakram",
      "magnet"
    ],
    "chakram/magnet/large": [
      "chakram",
      "magnet",
      "large"
    ],
    "chakram/magnet/grand": [
      "grand",
      "chakram",
      "magnet"
    ],
    "chakram/mist/normal": [
      "chakram",
      "mist"
    ],
    "chakram/mist/large": [
      "chakram",
      "mist",
      "large"
    ],
    "chakram/mist/grand": [
      "grand",
      "chakram",
      "mist"
    ],
    "chakram/hail/normal": [
      "chakram",
      "hail"
    ],
    "chakram/hail/large": [
      "chakram",
      "hail",
      "large"
    ],
    "chakram/hail/grand": [
      "grand",
      "chakram",
      "hail"
    ],
    "chakram/monsoon/normal": [
      "chakram",
      "monsoon"
    ],
    "chakram/monsoon/large": [
      "chakram",
      "monsoon",
      "large"
    ],
    "chakram/monsoon/grand": [
      "grand",
      "chakram",
      "monsoon"
    ],
    "chakram/shockstream/normal": [
      "chakram",
      "shockstream"
    ],
    "chakram/shockstream/large": [
      "chakram",
      "shockstream",
      "large"
    ],
    "chakram/shockstream/grand": [
      "grand",
      "chakram",
      "shockstream"
    ],
    "chakram/thunderstorm/normal": [
      "chakram",
      "thunderstorm"
    ],
    "chakram/thunderstorm/large": [
      "chakram",
      "thunderstorm",
      "large"
    ],
    "chakram/thunderstorm/grand": [
      "grand",
      "chakram",
      "thunderstorm"
    ],
    "chakram/heatwave/normal": [
      "chakram",
      "heatwave"
    ],
    "chakram/heatwave/large": [
      "chakram",
      "heatwave",
      "large"
    ],
    "chakram/heatwave/grand": [
      "grand",
      "chakram",
      "heatwave"
    ],
    "chakram/chillgale/normal": [
      "chakram",
      "chillgale"
    ],
    "chakram/chillgale/large": [
      "chakram",
      "chillgale",
      "large"
    ],
    "chakram/chillgale/grand": [
      "grand",
      "chakram",
      "chillgale"
    ],
    "chakram/plasma/normal": [
      "chakram",
      "plasma"
    ],
    "chakram/plasma/large": [
      "chakram",
      "plasma",
      "large"
    ],
    "chakram/plasma/grand": [
      "grand",
      "chakram",
      "plasma"
    ],
    "chakram/scald/normal": [
      "chakram",
      "scald"
    ],
    "chakram/scald/large": [
      "chakram",
      "scald",
      "large"
    ],
    "chakram/scald/grand": [
      "grand",
      "chakram",
      "scald"
    ],
    "chakram/frostvolt/normal": [
      "chakram",
      "frostvolt"
    ],
    "chakram/frostvolt/large": [
      "chakram",
      "frostvolt",
      "large"
    ],
    "chakram/frostvolt/grand": [
      "grand",
      "chakram",
      "frostvolt"
    ],
    "beam/fire/normal": [
      "beam",
      "fire"
    ],
    "beam/fire/large": [
      "beam",
      "fire",
      "large"
    ],
    "beam/fire/grand": [
      "grand",
      "beam",
      "fire"
    ],
    "beam/ice/normal": [
      "beam",
      "ice"
    ],
    "beam/ice/large": [
      "beam",
      "ice",
      "large"
    ],
    "beam/ice/grand": [
      "grand",
      "beam",
      "ice"
    ],
    "beam/lightning/normal": [
      "beam",
      "lightning"
    ],
    "beam/lightning/large": [
      "beam",
      "lightning",
      "large"
    ],
    "beam/lightning/grand": [
      "grand",
      "beam",
      "lightning"
    ],
    "beam/earth/normal": [
      "beam",
      "earth"
    ],
    "beam/earth/large": [
      "beam",
      "earth",
      "large"
    ],
    "beam/earth/grand": [
      "grand",
      "beam",
      "earth"
    ],
    "beam/water/normal": [
      "beam",
      "water"
    ],
    "beam/water/large": [
      "beam",
      "water",
      "large"
    ],
    "beam/water/grand": [
      "grand",
      "beam",
      "water"
    ],
    "beam/wind/normal": [
      "beam",
      "wind"
    ],
    "beam/wind/large": [
      "beam",
      "wind",
      "large"
    ],
    "beam/wind/grand": [
      "grand",
      "beam",
      "wind"
    ],
    "beam/akki/normal": [
      "beam",
      "akki"
    ],
    "beam/akki/large": [
      "beam",
      "akki",
      "large"
    ],
    "beam/akki/grand": [
      "grand",
      "beam",
      "akki"
    ],
    "beam/heman/normal": [
      "beam",
      "heman"
    ],
    "beam/heman/large": [
      "beam",
      "heman",
      "large"
    ],
    "beam/heman/grand": [
      "grand",
      "beam",
      "heman"
    ],
    "beam/asani/normal": [
      "beam",
      "asani"
    ],
    "beam/asani/large": [
      "beam",
      "asani",
      "large"
    ],
    "beam/asani/grand": [
      "grand",
      "beam",
      "asani"
    ],
    "beam/pathaphi/normal": [
      "beam",
      "pathaphi"
    ],
    "beam/pathaphi/large": [
      "beam",
      "pathaphi",
      "large"
    ],
    "beam/pathaphi/grand": [
      "grand",
      "beam",
      "pathaphi"
    ],
    "beam/wari/normal": [
      "beam",
      "wari"
    ],
    "beam/wari/large": [
      "beam",
      "wari",
      "large"
    ],
    "beam/wari/grand": [
      "grand",
      "beam",
      "wari"
    ],
    "beam/vayu/normal": [
      "beam",
      "vayu"
    ],
    "beam/vayu/large": [
      "beam",
      "vayu",
      "large"
    ],
    "beam/vayu/grand": [
      "grand",
      "beam",
      "vayu"
    ],
    "beam/magma/normal": [
      "beam",
      "magma"
    ],
    "beam/magma/large": [
      "beam",
      "magma",
      "large"
    ],
    "beam/magma/grand": [
      "grand",
      "beam",
      "magma"
    ],
    "beam/mudmire/normal": [
      "beam",
      "mudmire"
    ],
    "beam/mudmire/large": [
      "beam",
      "mudmire",
      "large"
    ],
    "beam/mudmire/grand": [
      "grand",
      "beam",
      "mudmire"
    ],
    "beam/dust/normal": [
      "beam",
      "dust"
    ],
    "beam/dust/large": [
      "beam",
      "dust",
      "large"
    ],
    "beam/dust/grand": [
      "grand",
      "beam",
      "dust"
    ],
    "beam/permafrost/normal": [
      "beam",
      "permafrost"
    ],
    "beam/permafrost/large": [
      "beam",
      "permafrost",
      "large"
    ],
    "beam/permafrost/grand": [
      "grand",
      "beam",
      "permafrost"
    ],
    "beam/magnet/normal": [
      "beam",
      "magnet"
    ],
    "beam/magnet/large": [
      "beam",
      "magnet",
      "large"
    ],
    "beam/magnet/grand": [
      "grand",
      "beam",
      "magnet"
    ],
    "beam/mist/normal": [
      "beam",
      "mist"
    ],
    "beam/mist/large": [
      "beam",
      "mist",
      "large"
    ],
    "beam/mist/grand": [
      "grand",
      "beam",
      "mist"
    ],
    "beam/hail/normal": [
      "beam",
      "hail"
    ],
    "beam/hail/large": [
      "beam",
      "hail",
      "large"
    ],
    "beam/hail/grand": [
      "grand",
      "beam",
      "hail"
    ],
    "beam/monsoon/normal": [
      "beam",
      "monsoon"
    ],
    "beam/monsoon/large": [
      "beam",
      "monsoon",
      "large"
    ],
    "beam/monsoon/grand": [
      "grand",
      "beam",
      "monsoon"
    ],
    "beam/shockstream/normal": [
      "beam",
      "shockstream"
    ],
    "beam/shockstream/large": [
      "beam",
      "shockstream",
      "large"
    ],
    "beam/shockstream/grand": [
      "grand",
      "beam",
      "shockstream"
    ],
    "beam/thunderstorm/normal": [
      "beam",
      "thunderstorm"
    ],
    "beam/thunderstorm/large": [
      "beam",
      "thunderstorm",
      "large"
    ],
    "beam/thunderstorm/grand": [
      "grand",
      "beam",
      "thunderstorm"
    ],
    "beam/heatwave/normal": [
      "beam",
      "heatwave"
    ],
    "beam/heatwave/large": [
      "beam",
      "heatwave",
      "large"
    ],
    "beam/heatwave/grand": [
      "grand",
      "beam",
      "heatwave"
    ],
    "beam/chillgale/normal": [
      "beam",
      "chillgale"
    ],
    "beam/chillgale/large": [
      "beam",
      "chillgale",
      "large"
    ],
    "beam/chillgale/grand": [
      "grand",
      "beam",
      "chillgale"
    ],
    "beam/plasma/normal": [
      "beam",
      "plasma"
    ],
    "beam/plasma/large": [
      "beam",
      "plasma",
      "large"
    ],
    "beam/plasma/grand": [
      "grand",
      "beam",
      "plasma"
    ],
    "beam/scald/normal": [
      "beam",
      "scald"
    ],
    "beam/scald/large": [
      "beam",
      "scald",
      "large"
    ],
    "beam/scald/grand": [
      "grand",
      "beam",
      "scald"
    ],
    "beam/frostvolt/normal": [
      "beam",
      "frostvolt"
    ],
    "beam/frostvolt/large": [
      "beam",
      "frostvolt",
      "large"
    ],
    "beam/frostvolt/grand": [
      "grand",
      "beam",
      "frostvolt"
    ],
    "wave/fire/normal": [
      "wave",
      "fire"
    ],
    "wave/fire/large": [
      "wave",
      "fire",
      "large"
    ],
    "wave/fire/grand": [
      "grand",
      "wave",
      "fire"
    ],
    "wave/ice/normal": [
      "wave",
      "ice"
    ],
    "wave/ice/large": [
      "wave",
      "ice",
      "large"
    ],
    "wave/ice/grand": [
      "grand",
      "wave",
      "ice"
    ],
    "wave/lightning/normal": [
      "wave",
      "lightning"
    ],
    "wave/lightning/large": [
      "wave",
      "lightning",
      "large"
    ],
    "wave/lightning/grand": [
      "grand",
      "wave",
      "lightning"
    ],
    "wave/earth/normal": [
      "wave",
      "earth"
    ],
    "wave/earth/large": [
      "wave",
      "earth",
      "large"
    ],
    "wave/earth/grand": [
      "grand",
      "wave",
      "earth"
    ],
    "wave/water/normal": [
      "wave",
      "water"
    ],
    "wave/water/large": [
      "wave",
      "water",
      "large"
    ],
    "wave/water/grand": [
      "grand",
      "wave",
      "water"
    ],
    "wave/wind/normal": [
      "wave",
      "wind"
    ],
    "wave/wind/large": [
      "wave",
      "wind",
      "large"
    ],
    "wave/wind/grand": [
      "grand",
      "wave",
      "wind"
    ],
    "wave/akki/normal": [
      "wave",
      "akki"
    ],
    "wave/akki/large": [
      "wave",
      "akki",
      "large"
    ],
    "wave/akki/grand": [
      "grand",
      "wave",
      "akki"
    ],
    "wave/heman/normal": [
      "wave",
      "heman"
    ],
    "wave/heman/large": [
      "wave",
      "heman",
      "large"
    ],
    "wave/heman/grand": [
      "grand",
      "wave",
      "heman"
    ],
    "wave/asani/normal": [
      "wave",
      "asani"
    ],
    "wave/asani/large": [
      "wave",
      "asani",
      "large"
    ],
    "wave/asani/grand": [
      "grand",
      "wave",
      "asani"
    ],
    "wave/pathaphi/normal": [
      "wave",
      "pathaphi"
    ],
    "wave/pathaphi/large": [
      "wave",
      "pathaphi",
      "large"
    ],
    "wave/pathaphi/grand": [
      "grand",
      "wave",
      "pathaphi"
    ],
    "wave/wari/normal": [
      "wave",
      "wari"
    ],
    "wave/wari/large": [
      "wave",
      "wari",
      "large"
    ],
    "wave/wari/grand": [
      "grand",
      "wave",
      "wari"
    ],
    "wave/vayu/normal": [
      "wave",
      "vayu"
    ],
    "wave/vayu/large": [
      "wave",
      "vayu",
      "large"
    ],
    "wave/vayu/grand": [
      "grand",
      "wave",
      "vayu"
    ],
    "wave/magma/normal": [
      "wave",
      "magma"
    ],
    "wave/magma/large": [
      "wave",
      "magma",
      "large"
    ],
    "wave/magma/grand": [
      "grand",
      "wave",
      "magma"
    ],
    "wave/mudmire/normal": [
      "wave",
      "mudmire"
    ],
    "wave/mudmire/large": [
      "wave",
      "mudmire",
      "large"
    ],
    "wave/mudmire/grand": [
      "grand",
      "wave",
      "mudmire"
    ],
    "wave/dust/normal": [
      "wave",
      "dust"
    ],
    "wave/dust/large": [
      "wave",
      "dust",
      "large"
    ],
    "wave/dust/grand": [
      "grand",
      "wave",
      "dust"
    ],
    "wave/permafrost/normal": [
      "wave",
      "permafrost"
    ],
    "wave/permafrost/large": [
      "wave",
      "permafrost",
      "large"
    ],
    "wave/permafrost/grand": [
      "grand",
      "wave",
      "permafrost"
    ],
    "wave/magnet/normal": [
      "wave",
      "magnet"
    ],
    "wave/magnet/large": [
      "wave",
      "magnet",
      "large"
    ],
    "wave/magnet/grand": [
      "grand",
      "wave",
      "magnet"
    ],
    "wave/mist/normal": [
      "wave",
      "mist"
    ],
    "wave/mist/large": [
      "wave",
      "mist",
      "large"
    ],
    "wave/mist/grand": [
      "grand",
      "wave",
      "mist"
    ],
    "wave/hail/normal": [
      "wave",
      "hail"
    ],
    "wave/hail/large": [
      "wave",
      "hail",
      "large"
    ],
    "wave/hail/grand": [
      "grand",
      "wave",
      "hail"
    ],
    "wave/monsoon/normal": [
      "wave",
      "monsoon"
    ],
    "wave/monsoon/large": [
      "wave",
      "monsoon",
      "large"
    ],
    "wave/monsoon/grand": [
      "grand",
      "wave",
      "monsoon"
    ],
    "wave/shockstream/normal": [
      "wave",
      "shockstream"
    ],
    "wave/shockstream/large": [
      "wave",
      "shockstream",
      "large"
    ],
    "wave/shockstream/grand": [
      "grand",
      "wave",
      "shockstream"
    ],
    "wave/thunderstorm/normal": [
      "wave",
      "thunderstorm"
    ],
    "wave/thunderstorm/large": [
      "wave",
      "thunderstorm",
      "large"
    ],
    "wave/thunderstorm/grand": [
      "grand",
      "wave",
      "thunderstorm"
    ],
    "wave/heatwave/normal": [
      "wave",
      "heatwave"
    ],
    "wave/heatwave/large": [
      "wave",
      "heatwave",
      "large"
    ],
    "wave/heatwave/grand": [
      "grand",
      "wave",
      "heatwave"
    ],
    "wave/chillgale/normal": [
      "wave",
      "chillgale"
    ],
    "wave/chillgale/large": [
      "wave",
      "chillgale",
      "large"
    ],
    "wave/chillgale/grand": [
      "grand",
      "wave",
      "chillgale"
    ],
    "wave/plasma/normal": [
      "wave",
      "plasma"
    ],
    "wave/plasma/large": [
      "wave",
      "plasma",
      "large"
    ],
    "wave/plasma/grand": [
      "grand",
      "wave",
      "plasma"
    ],
    "wave/scald/normal": [
      "wave",
      "scald"
    ],
    "wave/scald/large": [
      "wave",
      "scald",
      "large"
    ],
    "wave/scald/grand": [
      "grand",
      "wave",
      "scald"
    ],
    "wave/frostvolt/normal": [
      "wave",
      "frostvolt"
    ],
    "wave/frostvolt/large": [
      "wave",
      "frostvolt",
      "large"
    ],
    "wave/frostvolt/grand": [
      "grand",
      "wave",
      "frostvolt"
    ],
    "storm/fire/normal": [
      "storm",
      "fire"
    ],
    "storm/fire/large": [
      "storm",
      "fire",
      "large"
    ],
    "storm/fire/grand": [
      "grand",
      "storm",
      "fire"
    ],
    "storm/ice/normal": [
      "storm",
      "ice"
    ],
    "storm/ice/large": [
      "storm",
      "ice",
      "large"
    ],
    "storm/ice/grand": [
      "grand",
      "storm",
      "ice"
    ],
    "storm/lightning/normal": [
      "storm",
      "lightning"
    ],
    "storm/lightning/large": [
      "storm",
      "lightning",
      "large"
    ],
    "storm/lightning/grand": [
      "grand",
      "storm",
      "lightning"
    ],
    "storm/earth/normal": [
      "storm",
      "earth"
    ],
    "storm/earth/large": [
      "storm",
      "earth",
      "large"
    ],
    "storm/earth/grand": [
      "grand",
      "storm",
      "earth"
    ],
    "storm/water/normal": [
      "storm",
      "water"
    ],
    "storm/water/large": [
      "storm",
      "water",
      "large"
    ],
    "storm/water/grand": [
      "grand",
      "storm",
      "water"
    ],
    "storm/wind/normal": [
      "storm",
      "wind"
    ],
    "storm/wind/large": [
      "storm",
      "wind",
      "large"
    ],
    "storm/wind/grand": [
      "grand",
      "storm",
      "wind"
    ],
    "storm/akki/normal": [
      "storm",
      "akki"
    ],
    "storm/akki/large": [
      "storm",
      "akki",
      "large"
    ],
    "storm/akki/grand": [
      "grand",
      "storm",
      "akki"
    ],
    "storm/heman/normal": [
      "storm",
      "heman"
    ],
    "storm/heman/large": [
      "storm",
      "heman",
      "large"
    ],
    "storm/heman/grand": [
      "grand",
      "storm",
      "heman"
    ],
    "storm/asani/normal": [
      "storm",
      "asani"
    ],
    "storm/asani/large": [
      "storm",
      "asani",
      "large"
    ],
    "storm/asani/grand": [
      "grand",
      "storm",
      "asani"
    ],
    "storm/pathaphi/normal": [
      "storm",
      "pathaphi"
    ],
    "storm/pathaphi/large": [
      "storm",
      "pathaphi",
      "large"
    ],
    "storm/pathaphi/grand": [
      "grand",
      "storm",
      "pathaphi"
    ],
    "storm/wari/normal": [
      "storm",
      "wari"
    ],
    "storm/wari/large": [
      "storm",
      "wari",
      "large"
    ],
    "storm/wari/grand": [
      "grand",
      "storm",
      "wari"
    ],
    "storm/vayu/normal": [
      "storm",
      "vayu"
    ],
    "storm/vayu/large": [
      "storm",
      "vayu",
      "large"
    ],
    "storm/vayu/grand": [
      "grand",
      "storm",
      "vayu"
    ],
    "storm/magma/normal": [
      "storm",
      "magma"
    ],
    "storm/magma/large": [
      "storm",
      "magma",
      "large"
    ],
    "storm/magma/grand": [
      "grand",
      "storm",
      "magma"
    ],
    "storm/mudmire/normal": [
      "storm",
      "mudmire"
    ],
    "storm/mudmire/large": [
      "storm",
      "mudmire",
      "large"
    ],
    "storm/mudmire/grand": [
      "grand",
      "storm",
      "mudmire"
    ],
    "storm/dust/normal": [
      "storm",
      "dust"
    ],
    "storm/dust/large": [
      "storm",
      "dust",
      "large"
    ],
    "storm/dust/grand": [
      "grand",
      "storm",
      "dust"
    ],
    "storm/permafrost/normal": [
      "storm",
      "permafrost"
    ],
    "storm/permafrost/large": [
      "storm",
      "permafrost",
      "large"
    ],
    "storm/permafrost/grand": [
      "grand",
      "storm",
      "permafrost"
    ],
    "storm/magnet/normal": [
      "storm",
      "magnet"
    ],
    "storm/magnet/large": [
      "storm",
      "magnet",
      "large"
    ],
    "storm/magnet/grand": [
      "grand",
      "storm",
      "magnet"
    ],
    "storm/mist/normal": [
      "storm",
      "mist"
    ],
    "storm/mist/large": [
      "storm",
      "mist",
      "large"
    ],
    "storm/mist/grand": [
      "grand",
      "storm",
      "mist"
    ],
    "storm/hail/normal": [
      "storm",
      "hail"
    ],
    "storm/hail/large": [
      "storm",
      "hail",
      "large"
    ],
    "storm/hail/grand": [
      "grand",
      "storm",
      "hail"
    ],
    "storm/monsoon/normal": [
      "storm",
      "monsoon"
    ],
    "storm/monsoon/large": [
      "storm",
      "monsoon",
      "large"
    ],
    "storm/monsoon/grand": [
      "grand",
      "storm",
      "monsoon"
    ],
    "storm/shockstream/normal": [
      "storm",
      "shockstream"
    ],
    "storm/shockstream/large": [
      "storm",
      "shockstream",
      "large"
    ],
    "storm/shockstream/grand": [
      "grand",
      "storm",
      "shockstream"
    ],
    "storm/thunderstorm/normal": [
      "storm",
      "thunderstorm"
    ],
    "storm/thunderstorm/large": [
      "storm",
      "thunderstorm",
      "large"
    ],
    "storm/thunderstorm/grand": [
      "grand",
      "storm",
      "thunderstorm"
    ],
    "storm/heatwave/normal": [
      "storm",
      "heatwave"
    ],
    "storm/heatwave/large": [
      "storm",
      "heatwave",
      "large"
    ],
    "storm/heatwave/grand": [
      "grand",
      "storm",
      "heatwave"
    ],
    "storm/chillgale/normal": [
      "storm",
      "chillgale"
    ],
    "storm/chillgale/large": [
      "storm",
      "chillgale",
      "large"
    ],
    "storm/chillgale/grand": [
      "grand",
      "storm",
      "chillgale"
    ],
    "storm/plasma/normal": [
      "storm",
      "plasma"
    ],
    "storm/plasma/large": [
      "storm",
      "plasma",
      "large"
    ],
    "storm/plasma/grand": [
      "grand",
      "storm",
      "plasma"
    ],
    "storm/scald/normal": [
      "storm",
      "scald"
    ],
    "storm/scald/large": [
      "storm",
      "scald",
      "large"
    ],
    "storm/scald/grand": [
      "grand",
      "storm",
      "scald"
    ],
    "storm/frostvolt/normal": [
      "storm",
      "frostvolt"
    ],
    "storm/frostvolt/large": [
      "storm",
      "frostvolt",
      "large"
    ],
    "storm/frostvolt/grand": [
      "grand",
      "storm",
      "frostvolt"
    ]
  }
};
