# Spell Foundry VFX Lab — Procedural Composer

Open `OPEN-LAB.fire-axe-rework.html` next to `references/`. In **Spell words**, enter up to four word IDs in game order and choose **Compose**. For example, try `grand beam magma`, `spear ice freeze`, or compare `shot fire blast pair` with `shot fire pair blast`. The bundled game parser validates power words and word order. Lab scales are Normal 1x, Large 1.8x and Grand 3x. The Game word IDs panel lists all IDs from the bundled game source. Start typing a recipe for catalog suggestions, or submit a full recipe to check it with the game parser. Elemental attacks in the seven attack forms can play in the Lab with mock targets. Named fusions use their registered material; unnamed two-material combinations use a blended preview and do not get a new Registry ID. Repeating a material uses that material's normal VFX. Valid non-elemental or support recipes show their game cost and preview availability.

Shape geometry and material behavior live in `composer-shapes.js` and `composer-materials.js`. `vfx-composer.js` assembles the phases, adds modifier marks and uses a 4 MiB lazy LRU cache for procedural casting/projectile rasters. Position, power and rotation are applied when drawing the cached frame. Impact draws directly. Tier 2 inherits its base behavior. Fusion takes the components from the game parser and combines surface and effect traits while drawing the two component trails.

The generated Registry adds `referenceLayers` and a separate `composerRevision`. Inherited shape/material IDs record provenance, while composite entries name their component materials. Reference images remain comparison-only. Exact authored effects and locked revisions take precedence in the Lab. Modifier previews reuse exact art where available and add a visual overlay or repeated casts. Composed art without exact review stays unapproved. Approval and styles in previews apply to Lab art, while modifier spacing and contact use mock timing.

The builder bundles the read-only `words(1).js` and `shields.js` snapshots from the game for use offline. Build with the current review state so the three existing approval locks carry forward.

## Element color standard

The default Color standard is Summon V2. The preview maps each element to the body shadow, midtone and highlight and Aura light and core. For unnamed dual-element casts it blends both ramps. The Original colors setting preserves the archived artwork and authoring palette for visual comparison.

The [Summon secondary effects reference](SUMMON-SECONDARY-REF.md) documents secondary gameplay effects. The machine-readable summon-element-reference.json holds all 27 visual profiles. The palette panel exposes Invoke, Aura, Travel and Impact references for the selected element.

## Shield, Ward and special spells

Choose **Shield, Ward and special spells** in the Registry to open Compare. Shield renders a procedural honeycomb shell around the caster. It uses the Summon V2 body palette and the game's Aura V2 visual layers for all 27 elements. The bundled `summon-aura-v2.js` is a read-only copy of the game's aura renderer. Use **Play shield** or scrub **Shield cycle** to inspect the animation.

Spell words also accepts Shield recipes such as `shield fire large`, `grand shield plasma`, `shield fire ice pair` and `shield fire pair ice`. The game parser decides the number and order of Shield layers. Neutral Ward has a separate, elementless dome preview with a faint single rim. Its comparison image is the same original used for Neutral Shield. The six-element Ward board and special spells remain reference entries. These entries do not enter the attack review lock workflow.

## Chakram previews

Chakram uses the authored Fire Chakram geometry and timing for casting and flight across all elements. Each element supplies its color ramp and the matching Shot impact. The Lab keeps the element's own reference board in Compare.

## Shot frame inheritance

The six Tier 1 Shots use the V0.6–V0.11 archived renderers. Tier 2 reuses all three phases of its base Shot and changes the palette only. A direct Tier 3 word uses a single main silhouette with the secondary material inside it and one shared impact. The preview uses the fusion's Summon V2 palette. Both palette-source settings use these Shot frames. Unnamed mixed recipes can still use the procedural Composer. The build loads the original Shot renderer and frame data from the Basic Shots ZIP in archive-readonly.

## Spear inheritance

Tier 2 uses its corresponding Tier 1 Spear for casting, flight, and impact, then applies the Tier 2 palette. A direct Tier 3 word keeps one spear silhouette, with both materials contributing to the impact. It uses the named fusion palette. Front and rear contacts still follow the Lab's Spear targeting, with one Ward effect per blocked contact. The inherited previews carry no approval from their source IDs.

## Element order in preview

- Form + Element + Element + Pair previews two simultaneous forms converging into one impact with both elements' colors.
- Form + Tier 3 previews a single attack with the component materials already combined.
- Form + Element + Pair + Element previews two successive rounds in the written order.

These visual sequences apply only after the game parser accepts the recipe. They do not change its mana, hit count, targeting rules, or damage. The current game parser rejects Storm + Element + Pair + Element.

## Historical V0.20 handoff
# Spell Foundry V0.20 — Reference Registry & approval workflow

Open `spell-foundry-vfx-lab-v0.20.html` in Chrome/Edge. No server or network is needed. Reference images are embedded for read-only DOM comparison, not passed to Canvas rendering or the exported engine. Original files are also provided under `references/<vfx_id>/`.

## Scope
189 unique shape+element entries (7 forms × 27 elements). 12 entries have 16 original image assets (Fire Shot has three separate phases; Ice/Lightning Shot each have an extra hero image). The other 177 are explicitly missing references. No image fallback, cross-ID copy, or automatic approval. Latest supplied golden Fire Spear reference is used. V0.19 artwork is unchanged; 48 sampled renders compared pixel-exactly. Existing legacy geometry is still draft, not an individually reconstructed final result.

## Review
1. Select exact ID with the Registry dropdown. Use Compare reference to inspect. Select Cast/Projectile/Impact, scrub the procedural phase, and zoom/pan the original sheet row. Original row boundaries are approximate and do not constitute automatic frame alignment.
2. Begin review locks editing to this ID. Other IDs remain viewable but cannot be edited or begin review. Only the active ID's sliders/reset can change its settings. Compare all three phases in Normal / Spell. Changes to settings clear phase-review flags.
3. Explicit Approve & lock ID locks all six power/palette settings snapshots for the ID, releases the active review. This is user approval of Normal/Spell art, not automatic certification of all variants. Revoke is explicit and blocked during another active review. No next active ID before approval.
4. Export review state JSON after approval; use Import review state on another browser or revision. Existing approval snapshots cannot be overwritten by conflicting imports. Revision conflicts are locked, not silently approved. LocalStorage may vary by file origin; retain export as canonical review record.

## Authoring
`reference-registry.json`: source paths, original SHA-256, per-ID revision, phase regions, override slots. `overrides/<id>.js`: independent authoring module for each of 189 IDs, initially null hooks. Registered Shot/Spear phase callbacks are invoked in real timeline/preview/review routing. Use `geometry` and `material` as per-ID data consumed by your individual `casting`, `projectile`, `impact` callbacks. Signature `(ctx, {id,x,y,u,scale,settings,angle,small,geometry,material,baseline})`; draw using procedural Canvas code only. Other forms have prototype whole-phase hooks with scene/timing context, pending original references and actual art implementation. Baseline remains legacy shared procedural draft until individually replaced. No new geometry is authored in this registry-only revision.

`python build.py --review-state path/to/vfx-review-state.json --output next-lab.html` builds from source, includes review state seed, and blocks changes to approved IDs, shared runtime changes, image access in renderer, and edits outside the single active registered ID. Keep the original registry manifest as baseline; after a successful authorized build, retain its `.registry.json` as next revision manifest (replace canonical manifest only after verifying the build). Ref assignment for missing IDs requires explicit manifest/source update as a separate workflow, not automatic cross-ID reuse. For future versions carry forward the exported review JSON; the guard is a project workflow control, not tamper-proof DRM or external source-code access control. No production game files modified.

Tests in `test-results.json`. Chromium set_content tested; file:// loading on the user's machine not verified. No art approval granted during development; test approvals were in isolated test browser sessions only.
