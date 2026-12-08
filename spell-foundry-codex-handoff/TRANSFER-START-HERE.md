# Spell Foundry VFX Lab transfer through Shield

Read AGENTS.md and lab/README.md before editing. Open lab/OPEN-LAB.rebuilt.html with Chrome or Edge. Keep lab/references next to the HTML.

This package contains 60 reference files on disk. The current Registry points to 51 files. The 7 new Shield references and 2 Ward references are included in lab/references, pending Registry entries and runtime integration. Their presence in the archive does not mean they are approved or available in Compare. The Shield set includes the six elements and Neutral.

The build uses lab/review-state.wind-axe.json, with wind_axe active and 4 approved IDs. If the original browser has a newer Export review state JSON, bring it separately and use it for the next build. Browser-only settings are not included.

Run from lab/ with Python 3.9+:

    python build_offline.py --review-state review-state.wind-axe.json --output OPEN-LAB.rebuilt.html

The offline builder needs the Basic Shots archive at archive-readonly/Spell-Foundry-Basic-Shots-All-6.zip and the parser snapshots game-source-readonly/words(1).js and game-source-readonly/shields.js. No separate checkout is needed to edit and rebuild this Lab. The original handoff checksum and validation files document its historical baseline.
