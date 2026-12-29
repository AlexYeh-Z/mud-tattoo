# Data and column guide

All rows under [data](../data) come from the simulation, numerical checks or published fall speeds. The [example logs](../examples) are independent of selection and evaluation. There are no personal records in the release.

## Join keys

Join a result row to its `<phase>-inputs.csv` by `id` **within phase**. Add `shoe` and `arm` to identify an outcome. The ID alone does not identify a row across phases. Join to the reference within the same phase, shoe and ID. Averages count each cloud equally.

| Phase | IDs | Original drops per shoe | Role |
| --- | ---: | ---: | --- |
| [screen](../data/screen-inputs.csv) | 1–128 | 6,970 | Select settings |
| [holdout](../data/holdout-inputs.csv) | 1–512 | 27,419 | Estimate changes after selection |
| [stress](../data/stress-inputs.csv) | 1–192 | 10,530 | Broaden assumptions |

Each input row stores a per-cloud seed, number of drops `n`, probability `fraction` of starting at the heel, `angle` in degrees, `omega` in rad/s, `pace` in m/s, `heelYaw` and `toeYaw` in degrees, size and spread multipliers, turn and guide gains, and `shift` and `gap` in mm. [Ranges and coordinate convention](METHODS.md)

## Selection and outcomes

[Screen table](../data/candidates.csv) contains two shoe families × (28 motion + 25 geometry variants). Parameters `heel` and `toe` are percentages of the reference speeds, `radius` is in mm and `groove` in degrees. The other physical quantities are means. `score` is the equal-weight loss, `eligible` satisfies the two spill checks, `pareto` means no other candidate in the same shoe and line is weakly better in all three means with at least one strict improvement, and `picked` identifies the selected eligible row. [Selected settings](../data/selected.json) · [Preference sensitivity](../data/preferences.csv)

[Holdout](../data/holdout.csv) and [stress](../data/stress.csv) each carry eleven named rows per shoe and case. Labels repeat settings so comparisons remain stable when different variants win. Do not count aliases as additional evidence.

| Arm | Meaning |
| --- | --- |
| reference | Both speeds 100%, square and straight |
| heel, forefoot | 70% for the named source alone |
| split | Both 85% |
| motion, design | Screen picks for the respective line |
| both | Selected motion plus selected guarded design |
| open | Best design without spill limits, called `free` in the selection file |
| round | R8, straight |
| inward, outward | R0 with +24° or −24° respectively, relative to the far lane |

In v1.0, `motion` is `heel` for each shoe. Trainer `design` equals `round`. Flat `design` equals `reference` and flat `both` equals `heel`.

| Column | Unit and meaning |
| --- | --- |
| count, area, high | Accepted connected marks, area of union in mm² and top edge in mm |
| near, far | Accepted components per card |
| nearArea, farArea, nearHigh, farHigh | Per-card area in mm² and top in mm |
| border, small | Accepted components touching the boundary and discarded undersize components |
| hits | Number of drops with centres striking a card before the mask filter |
| rear, foreHits, cross | Heel hits, forefoot hits, and the subset of heel hits reaching the far card |
| off | Drops crossing either plane above the lower edge that hit neither card |
| ground, exits | Terminations on the ground and passes beyond the far plane without a hit |
| barred | Drops unable to reach either card even at the best angle without drag |
| volume, landed | Initial spherical volume in µL for all drops and for the subset that hit |

`hits + ground + exits = n`. `rear + foreHits = hits`. The `off` and `barred` sets can overlap the termination classes. Wet pixels do not yield liquid volumes.

[Holdout summary](../data/holdout.json) and [stress summary](../data/stress.json) report per-arm means, loss and spill status. Names ending in `Change`, `Lower` and `Upper` are the mean paired difference and its bootstrap bounds. `Better` and `Worse` count strictly smaller and larger outcomes. `P90` is the nearest-rank 90th percentile of the outcome itself. `wetHigh` excludes completely dry cases. `allLess` counts strict joint decreases. `noWorse` requires at least one strict decrease and no increase. `moreHitsLessMarks` includes ties in hit count. `transfer` counts a decrease near and increase far. `offUp` counts fewer marks with more high misses. `examples` are illustrative IDs chosen after evaluation. The positive illustration is one quarter of the way down the list ranked by combined absolute gains. Adverse examples maximise the specified adverse change among qualifying cases.

The [holdout](../data/holdout-exceptions.csv) and [stress](../data/stress-exceptions.csv) exception tables cover motion, design, both, open and round where any primary endpoint, far count or high misses increases. Aliases can duplicate results. All d-prefixed changes are candidate minus reference. No run is removed from the full data.

## Companion tables

| File | Contents |
| --- | --- |
| [interactions](../data/interactions.csv) | Combined − motion − design + reference on matched cases, including tails and sign counts |
| [margins](../data/margins.csv) | Counts strictly beyond specified absolute differences, per 512 |
| [map](../data/map.csv) | Six by six speed grid, strict three-measure improvements per 96 and average changes |
| [mix](../data/mix.csv) | Three speed alternatives at eleven heel probabilities, first 96 holdouts |
| [release-count](../data/release-count.csv) | Candidate cloud sizes varied from 60% to 140% of the reference, first 96 |
| [replicates](../data/replicates.csv) | Sixteen case environments, 32 seeds each, first seed unchanged |
| [sensitivity](../data/sensitivity.csv) | 23 settings including baseline, one assumption set at a time, first 96 |
| [resolution](../data/resolution.csv) | Absolute changes between 4 ms and 1 ms midpoint steps for 96 cases per shoe per arm |
| [flight](../data/flight.csv) | Comparison with separate RK4 solver over first 128 per shoe and four arms |
| [terminal](../data/terminal.csv) | Diameter in mm, measured and computed terminal velocity in m/s, signed percentage error |
| [photo](../data/photo.csv) | Synthetic image measurements against five known patches, 142 mm² and 320 mm |

## Reader exports

**Flight CSV** gives one row per drop under each of two settings. `origin` is simulation. The release speed and Cartesian components are in m/s, times in ms from common clock zero and diameter in mm. The card coordinates are local to the hit face, from the lower left. Blanks mean no hit. The file contains the case ID, overrides and the final event. Rebuild intermediate samples with `Flight.run` and `traces:true`.

**Card CSV** contains the chosen cutoff in the middle row and ±10 on either side. `input_px_per_mm` is the minimum pixel length per mm over the four selected edges. `roi` identifies the full frame or four points. **Individual marks CSV** contains one row per accepted component at the chosen cutoff. Area is in mm² and height in mm. Neither file is a paired record.

## Independent local records

- [Blank paired template](../examples/blank.csv) has 12 rows. Use `bench` throughout. Use `trainer` or `flat` and one change code from the [protocol](PROTOCOL.md). Preserve pair, order and arm. Status is `ok`, `clip`, `bad` or `stop`. Each valid card has a count, area ≥0.25 mm² per component and top ≤360 mm, or three zeros. Outside is an optional count. Use a decimal point. Files have no free-text fields. Do not mix sources or contrasts.
- [Synthetic paired template](../examples/synthetic.csv) uses `demo`. Four pairs are complete, including a dry reading. One clip, a stop and an unusable image are present. The mean B − A is −2.5 marks, −10.5 mm² and −74.75 mm. Only three pairs have outside readings in both runs.
- [Observer template](../examples/observer.csv) uses `trip`. Copy its four rows per trip. Use broad local codes for surface, rain and hold. `minutes` is exposure time. `leg` and `face` distinguish sides. Specify the window, scale and units consistently in field notes. Use missing values for uncertain marks. This file belongs outside the bench parser.

The reader never appends to these templates. Enter readings into a working copy under an ignored local directory. Avoid sharing identifying details.
