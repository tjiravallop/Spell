# Summon secondary effects reference

`summon-element-reference.json` records the V4 body palette, Aura colors and profile, Invoke formation and two motifs, and Combat travel and impact profile for all 27 elements. It was extracted from the game's `summon-palettes.js`, `summon-aura-v2.js`, `summon-invoke-v2.js`, and `summon-combat-v2.js`. The Lab's Color standard uses body shadow, midtone and highlight followed by Aura light and core. The exact original art colors remain available for comparison.

These baseline combat notes come from `combat.js`. Creature traits, equipment, boss rules and a blocked hit can affect the outcome. The Lab treats them as references.

| Element | Counter or defensive effect | On break |
|---|---|---|
| Fire | Burn 3 | 8 against the attacker and 4 in adjacent slots. Golem uses 10 and 5. |
| Akki | Burn 5 and healing cut for 2 turns | 14 armor-bypassing damage against the attacker and 5 against other enemies. |
| Ice | Chill 4 and freeze a wet target. Incoming summon damage is reduced by 1. | Chill 4 and freeze a wet attacker. |
| Heman | Persistent chill 6 and freeze. Incoming summon damage is reduced by 2. | 12 damage and chill 6 to each enemy. |
| Lightning | Pierce 2. Chains when the target is wet. | 8 to attacker and 4 to one adjacent enemy, both with pierce 2. |
| Asani | Pierce 4. Chains without requiring Wet. | 14 to attacker with pierce 4 and 7 to other enemies with pierce 2. |
| Earth | Shred 1 armor. | Shred 2 armor from the attacker. |
| Pathaphi | Shred 3 armor and deal 8 true damage if the target has no armor. | Shred 3 armor from all enemies. |
| Water | Wet for 2 turns and heal 2. | Wet all enemies for 2 turns and heal 2. |
| Wari | Wet for 3 turns, heal 5 and remove a remaining Ward layer. | Wet all enemies for 3 turns and heal 10. |
| Wind | Push 1 slot. Dodge chance is 25% until the first successful dodge. | Push each enemy 1 slot. |
| Vayu | Push 2 slots. Dodge chance is 40% until the first successful dodge. | Push each enemy 2 slots. |

Earth and Magma add 20% to base Summon HP. Pathaphi adds 35% and 2 armor. Fire, Magma, Scald and Plasma add 25% to base Counter. Akki adds 40%.

A follow-up can react with the player's cast element. Scald and Permafrost shred 2 armor. Hail freezes. Frostvolt freezes a Wet or Chilled target. Shockstream, Frostvolt and Thunderstorm can strike one adjacent enemy. Mist, Mudmire and Monsoon use their moisture behavior when produced by the reaction. Tier 3 has no dedicated element-specific on-break combat branch.
