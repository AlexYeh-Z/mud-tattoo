# Reading the results

The rows below describe the specified input distributions. No percentage is an estimate of the chance of going home clean. [Assumptions and selection rule](METHODS.md) · [Why we track two sources](SOURCES.md)

## The primary comparisons

![Paired means for trainers and flats](../figures/outcomes.svg)

Each shoe has 512 held-out clouds and 27,419 original releases. We reuse those releases across variants. The trainer has a longer lever and wider launch patches. At the same angular rate its heel speed scale is larger. A between-shoe difference is therefore a difference between our fixtures. The experiment was designed to compare changes **within** each shoe.

| Selected motion vs reference | Count change | Area change (mm²) | Top change (mm) |
| --- | ---: | ---: | ---: |
| Trainer, heel 70% | −3.30 [−3.67, −2.99] | −16.42 [−18.66, −14.47] | −79.47 [−83.69, −75.40] |
| Flat, heel 70% | −4.95 [−5.33, −4.63] | −25.10 [−27.47, −22.86] | −76.11 [−80.62, −71.79] |

Brackets show paired simulation bootstrap percentiles. They exclude errors in the launch law, unmodelled clothing dynamics and population variation. Both reference sets were always wet. In the flat heel-only arm two cases were dry, giving a top mean of 162.32 mm over all cases and 162.96 mm among wet cases. [Summary with percentiles and wet cases](../data/holdout.json)

### What would you count as a win?

| Strict decrease required in count, area, top | Trainer heel | Trainer split | Flat heel | Flat split |
| --- | ---: | ---: | ---: | ---: |
| Any decrease in all three | 353 | 377 | 377 | 426 |
| More than 1 mark, 2 mm², 2 mm | 274 | 281 | 315 | 345 |
| More than 2 marks, 5 mm², 10 mm | 207 | 187 | 265 | 260 |

Each column has denominator 512. The chosen 70% heel setting earns a lower three-mean loss. Both sources at 85% produce more strict joint wins at zero margin. The ranking reverses at the largest illustrative margins. These tolerances were set for sensitivity analysis. Estimate your own repeatability before using thresholds. [All margin checks](../data/margins.csv)

A better average can conceal an adverse tail. For the heel-only arm, at least one measure worsens in 88 trainer cases and 40 flat cases. With equal reductions the counts are 100 and 66. Strict joint wins and any worsening do not sum to 512 when one or more measures tie. Repeating the first 16 input sets with 32 packet seeds gives 13–32 joint wins per trainer heel-only case and 22–32 per flat case. [Cloud repeats](../data/replicates.csv)

## Which drops matter?

![Each cell shows the number of strict joint improvements among 96 cases](../figures/map.svg)

The map extends the two speed multipliers beyond the selection budget. Its 96 cases per shoe are the first 96 holdouts, so this is exploratory. Even a slower drop can move a hit down from above the window into the card or change how stains touch.

At 70% forefoot speed, mean far-card count falls from 4.64 to 1.84 for the trainer and 4.47 to 1.55 for the flat. Mean maximum height across both cards falls by just 1.97 and 6.35 mm. The near card often controls the highest point. For the heel-only comparison far means remain 4.44 and 4.35. Filming which source reaches a specific region is more informative than assuming the nearer heel caused every mark.

When [varying heel source probability](../data/mix.csv) from 0 to 1 in steps of 0.1, the lowest loss among heel-only, forefoot-only and split changes from forefoot-only at 0.3 to heel-only at 0.4. The grid supplies no exact crossover probability. Neither value estimates the true composition of spray from a shoe.

### Two counterexamples

| Shoe and ID | Near marks | Far marks | Wet area (mm²) | Highest edge (mm) |
| --- | ---: | ---: | ---: | ---: |
| Trainer 283 | 29 → 27 | 7 → 8 | 250.875 → 258.1875 | 327.75 → 250.25 |
| Flat 425 | 30 → 29 | 2 → 2 | 192.8125 → 197.75 | 296.5 → 266 |

Both use heel-only reduction. Case 283 changes from zero to one heel hit on the far card. Both arms have one border component. Case 425 has no such truncation. In each shoe the reader's counterexample is the largest area increase found among the cases with fewer marks. These are deliberately chosen illustrations. [All paired rows](../data/holdout.csv)

## Does the edge help?

![The five-by-five radius and angle grid with spill checks](../figures/guard.svg)

The square reference also has grooves, parallel to the direction of travel. On the screen, the trainer's 8 mm radius and straight grooves reach exactly the allowed 0.25 increase in mean far count. On fresh inputs that increase is 0.2793. The choice fails its own check. The flat selects the unchanged reference. With zero mean increases allowed both choose the reference. Weighting area three times as much as each other outcome changes the trainer selection to a square edge and +12° grooves. [Selection sensitivity](../data/preferences.csv)

The unguarded alternative, 8 mm and −24°, gives lower three-outcome means for each shoe. Yet 254 trainer and 235 flat cases have fewer visible marks **and** more high misses. The mean increments in high misses are 2.29 and 2.69. These are unobserved destinations. An outward trajectory is not a verified return to the tray.

The combined arm uses only the frozen *guarded* design. For the trainer this means heel speed 70% and radius 8 mm. It leaves 21.15 marks, 116.98 mm² and 137.84 mm on average. The interaction in height is +44.30 mm relative to adding the two separate changes. For the flat the selected design was the control, so combined and heel-only rows are identical. [Interactions](../data/interactions.csv)

## How fragile are the results?

- **Direction.** With zero steering, shape changes have no effect by construction. With the pitch gain reversed to −0.65, the 8 mm straight radius raises mean height by 9.00 mm in the trainer and 7.51 mm in the flat in the 96-case sweep. Some trajectories head backward, a blind spot of downstream cards. The first bench question is the sign of the change.
- **Number of launches.** Only the changed arm gains or loses drops in [the release-count sweep](../data/release-count.csv). It keeps the shared random prefix and rounds the requested number. At 90% of the original launches the straight 8 mm specimen clears both guard checks and lowers all three averages on both fixtures. At 95% it no longer does so for both. This specifies a testable target without assuming the shape captures any liquid.
- **Size and rig.** Across all 23 one-at-a-time settings, heel-only reduction lowers mean count, area and height on both fixtures. This result is conditional on the speed reduction actually happening. [Full sensitivity table](../data/sensitivity.csv)
- **Joint stress.** On 192 wider-range cases per shoe, the heel-only arm improves all three strictly in 132 trainer and 135 flat cases. The unguarded design has fewer marks but a higher top in 45 and 41 cases respectively. Stress cases explore uncertainty. They do not identify which mechanism is correct. [Stress summary](../data/stress.json)

## What would change the practical conclusion?

Measure direction, size and count at the source in a matched, contained comparison. A reversed response would invalidate the principal geometry interpretation. More liquid launched could cancel a benefit. A change that survives repeatability margins, has no compensating rise on the other card or surrounding collectors and replicates on both fixtures merits an independent test. Any wearable design would still require separate traction, comfort, material and durability work. [Protocol](PROTOCOL.md)
