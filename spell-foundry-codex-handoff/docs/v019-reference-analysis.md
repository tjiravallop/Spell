# Reference analysis / review V0.19
The source images were inspected as visual references only; the renderer does not import them. Authored paths, material palettes and seeded particles are the source of the new effects.

| Element | Cast / pivot | Flight contour and negative space | Impact / dissipation |
|---|---|---|---|
| Earth | Golden ground seal, irregular dust, rocks converge on a vertical brown-gold spear | Long narrow shaft and faceted bronze blade at front, broad uneven tan dust mass behind it, sparse detached stones; no tentacles | Golden root flash, asymmetric jagged crags with rock faces and cracks, dusty residue |
| Fire | Golden ground seal, upright warm metal head, tapered fiery coil | Orange-gold connected flame wedge, hot axial seam, curled notches constrained to body | Upward flame tongues, hot floor cracks, warm dust and embers |
| Ice | Blue-white ground circle, cold swirl, faceted spear | Sharper angular wake, faceted accents and detached crystal chips | Radial tall crystal spikes, fragments and fading cold glow |
| Lightning | Blue seal, upright blue spear, angular arcs | Continuous jagged blue aura with white branching arcs inside it | Ground-origin electrical branches that fade; reference blue instead of production yellow |
| Water | Blue ripple seal, water curl, blue spear | Curved broad flowing body, internal crest streaks, separate droplets | Paired curling splash crests, droplets, fading floor ripples |
| Wind | Mint seal, green spear, curved wind flow | Smooth mint tapered body, internal streamlines, detached leaves | Curling mint gusts, leaves and weakening ring |

All phases use authored geometry and per-material color ramps with deterministic animation. Native battlefield 320x180; 960x540 direct high-resolution detail rendering in Lab.

Visual review: compared actual rendered boards against the supplied sheets. The new wake is connected instead of loose tentacles. Ground anchors, color families, major phase structure and dominant contours are approximated; painterly material texture, volumetric lighting, reference-specific fine ornament and per-frame silhouettes remain less detailed than the reference. This is not a pixel-identical reconstruction or an approved art pass. The 6 basic Shots are migrated procedural approximations and need separate visual review. Other forms, advanced and fusion combinations retain generic procedural prototypes, not reference-complete effects.

Source mapping: render.js ELEMENT_IMPACT (54–148), projectile dispatcher (1618+), drawSpearVfx (2909–2978); words.js ELEMENTS and ATTACK_FORMS (1310–1324); combat.js impact/projectile payload (1882–1992). Mock targeting and Ward routing remain in Lab only. Production files untouched.
