# Mud Tattoo

### Why the back of your trousers remembers the rain

*Two shoes, two paths for water and a stubborn row of spots.*

[Download the offline lab](https://github.com/AlexYeh-Z/mud-tattoo/releases/download/v1.0.0/index.html) · [Illustrated guide and fillable worksheet](output/pdf/mud-tattoo.pdf) · [中文摘要](docs/zh-CN.md) · [Reproduce the study](docs/REPRODUCE.md)

| [Part I · Change the motion](#part-i-change-the-motion) | [Part II · Change the heel](#part-ii-change-the-heel) |
| :---: | :---: |
| [![Trainer, case 73. The same heel drops leave at 70 percent speed on the right. All three measures fall.](media/trainer-motion.webp)](media/trainer-motion.webp) | [![Everyday flat, case 270. An eight millimetre radius lowers the top mark but produces more wet area.](media/flat-edge.webp)](media/flat-edge.webp) |
| Trainer · [Watch the flat](media/flat-motion.webp) | Everyday flat · [Watch the trainer](media/trainer-edge.webp) |

**What to try on a rainy day.** If your heel slips inside a shoe, check the fit and its normal fastening somewhere dry. Choose secure footwear and a clear route. Keep your usual gait. Once indoors, compare both legs, front and back. Never loosen shoes or modify a wearable sole for this experiment.

**What surprised us.** In a simulated trainer case, one fewer mark left **7.3 mm² more paper wet**. On both shoes a rounded heel lowered the average height of the spray while increasing both count and wet area.

This is an **open numerical study**. We did not collect new walking or bench measurements. The model begins with drops already leaving a shoe. Two fixed cards sample where those drops go. The drawings use enlarged symbols, clipped side views and a shared clock in milliseconds. Playback pauses at selected instants. Click either film to see it at full size.

## The short answer

We tested a trainer and an everyday flat with equal attention to **connected marks**, **wet area** and **the highest wet edge**. Each row is the mean of 512 held-out simulations for that shoe.

| Shoe and change | Marks | Area (mm²) | Top (mm) | All three lower |
| --- | ---: | ---: | ---: | ---: |
| Trainer · reference | 21.74 | 119.3 | 263.2 | — |
| Trainer · heel at 70% | 18.44 | 102.9 | 183.7 | 353 / 512 |
| Trainer · both sources at 85% | 19.55 | 108.7 | 225.8 | 377 / 512 |
| Trainer · 8 mm radius | 23.12 | 126.8 | 173.0 | 40 / 512 |
| Everyday flat · reference | 21.09 | 117.1 | 238.4 | — |
| Everyday flat · heel at 70% | 16.14 | 92.0 | 162.3 | 377 / 512 |
| Everyday flat · both sources at 85% | 18.11 | 101.8 | 193.6 | 426 / 512 |
| Everyday flat · 8 mm radius | 22.64 | 125.1 | 159.0 | 50 / 512 |

The percentages scale **drop launch speeds** in a virtual rig. There is no conversion to walking speed. The reference has a square rear edge and straight grooves. We sum counts and areas across cards, take the higher top edge above the card bottom, and give a dry case zero. Each comparison reuses its original cloud. The two shoes share random draws, so the rows should not be pooled as independent experiments.

[All settings at a glance](figures/outcomes.svg) · [Paired rows](data/holdout.csv) · [Cases where a measure or spill check worsened](data/holdout-exceptions.csv) · [Full findings](docs/FINDINGS.md)

## How does water reach the other leg?

A [preliminary wet-path study](https://journals.sagepub.com/doi/10.1177/1071181312561281) linked shoe fit with the number of splashes. A [separate high-speed video study, pp. 76–77](https://www.ergonomics.jp/official/wp-content/uploads/2020/12/2012_tokai.pdf#page=76) saw two routes in one selected participant wearing sandals.

- Water at the back edge can leave as the heel rises. Some of it can reach the other leg.
- Water moving toward the ball of the foot can be drawn forward and fly toward the opposite leg.

![The side view hides the gap between lanes. In the overhead view some paths miss the first card.](figures/mechanism.svg)

Those observations shaped the experiment. They leave the direction, speed and number of drops from a particular sole unknown. The two shoe sizes define the fixtures. They do not represent population averages. The model omits moving fabric, wind, mud cohesion and the formation of drops. [What the sources establish](docs/SOURCES.md) · [Equations and assumptions](docs/METHODS.md)

## Part I. Change the motion

Spend up to 30 percentage points of launch-speed reduction at the heel, the forefoot or both. We screened 28 choices on 128 clouds per shoe. We gave equal weight to the three mean outcomes relative to the reference. We also checked the far card and high misses. We then locked the choices and ran the fresh cases above.

**For the lowest average loss**, both shoes put the available reduction at the heel. **For more cases improving on all three measures**, splitting the reduction evenly beat that choice. This second result depends on what counts as improvement. Require at least three fewer marks, more than 5 mm² less wet area and more than 10 mm less height, and the heel-only setting leads again. [Check all three margins](data/margins.csv)

### What if the forefoot is doing the work?

![Loss against the assumed share of drops from the heel for the three speed settings.](figures/mix.svg)

Among these three settings, reducing forefoot speed leads at a 30% heel share and reducing heel speed leads at 40% for both fixtures. Those are two test points in an assumed mixture. A real shoe needs a source measurement before that choice is useful. [Wider speed map](figures/map.svg) · [Source sweep](data/mix.csv)

### Can fewer marks leave more paper wet?

![The trainer goes from 36 marks to 35 and from 250.9 to 258.2 square millimetres.](figures/trade.svg)

Yes. In case 283 the near card loses two marks and the far card gains one. Larger drops and overlapping stains also change how much paper a count represents. Across the held-out heel-only comparisons, **13 trainer cases and 11 flat cases** lose marks but gain wet area. Open the lab and choose **Show fewer marks, more area** to replay one on each shoe.

## Part II. Change the heel

We crossed five radii with five groove directions. Rounding is assumed to turn the heel release farther forward. Grooves can steer it across the lanes. These are testable assumptions. Switching steering off makes every shape equivalent in this model.

![Three test coupons showing side and bottom surfaces.](figures/design.svg)

There is a trap in optimising just the cards. A drop can cross a plane above the card bottom, miss both cards and go elsewhere. We call that a **high miss**.

- With no spill limits, the screen prefers an 8 mm radius and −24° grooves on both shoes. That setting improves the three held-out means, yet adds **2.29** and **2.69** high misses per case respectively.
- With limits, the trainer screen chooses 8 mm with straight grooves. On fresh cases it **fails the far-card check**. The flat screen keeps the square reference.
- Holding each spill measure to zero mean increase during selection retains the reference for both. We have no basis for recommending a heel modification.

[Screening map](figures/guard.svg) · [All 106 screening rows](data/candidates.csv) · [Weights and spill limits](data/preferences.csv) · [Six bench-only STL files](models/README.md)

## Measure your own card

[Save the offline reader](https://github.com/AlexYeh-Z/mud-tattoo/releases/download/v1.0.0/index.html) and open the file in a browser. It works in English and Chinese. The photo and records stay on the device. No server, account or installation is needed.

1. Choose **Measure → Try sample**. Six deposits make five connected marks. A threshold change can hide a faint spot.
2. For your own test, photograph a flat, pale **100 × 360 mm** card with dark marks. Use the whole frame only for an exact crop. Otherwise mark the corners clockwise from the upper left. Check the detected mask and neighbouring cutoffs.
3. Download the card totals or individual marks. Use the same cutoff, lighting and delay throughout a pair. The tool measures a flat target. Curved fabric, folds and patterned trousers can invalidate a measurement.
4. Keep [ordinary trip observations](examples/observer.csv) separate from the [six-pair bench sheet](examples/blank.csv). Read completed bench CSVs under **Log**. Clipped, failed and stopped trials remain visible.

![Select corners, inspect the mask and measure height from the lower edge.](figures/field.svg)

[Full comparison protocol](docs/PROTOCOL.md) · [Synthetic example](examples/synthetic.csv) · [Card tool checks](data/photo.csv) · [Field guide, with form on page 7](output/pdf/mud-tattoo.pdf)

## How much can we trust it?

![Published terminal speeds alongside two numerical solvers compared at the two cards.](figures/flight.svg)

A separate C++ solver checked **54,376 trajectories**. It agreed on which card was hit, including misses. The largest difference in height for matching hits was 0.0233 mm. The spherical drag model differed from published still-air fall speeds by up to 6.73% over twelve sizes. Those checks concern flight. The launch law and staining assumptions still need a physical test.

The [stress set](data/stress.json) varies source share, diameter, lane position and even the sign of steering. [Repeat draws](data/replicates.csv), [time-step checks](data/resolution.csv), [releases with more or fewer drops](data/release-count.csv) and [measurement margins](data/margins.csv) show where conclusions change.

## Reproduce or contribute

Node 20 or newer runs the core model without installing packages. Python 3.9+ and a C++17 compiler run independent checks.

```sh
npm test
npm run verify
python3 audit/review.py
python3 audit/flight.py --verify
```

[Rebuild instructions](docs/REPRODUCE.md) · [File and column guide](docs/DATA.md) · [Flight audit](docs/FLIGHT.md) · [How to contribute](CONTRIBUTING.md) · [v1.0.0 downloads](https://github.com/AlexYeh-Z/mud-tattoo/releases/tag/v1.0.0)

Inspired by the two-part study format of [Poseidon's Kiss](https://github.com/noclipepe/poseidons-kiss). The series also includes [Cold Water Sandwich](https://github.com/AlexYeh-Z/cold-water-sandwich), [Poseidon's Revenge](https://github.com/AlexYeh-Z/poseidons-revenge), [The Last Rain](https://github.com/AlexYeh-Z/the-last-rain) and [The Bin Trap](https://github.com/AlexYeh-Z/the-bin-trap). [MIT](LICENSE) · [Source Serif 4 license](site/OFL.txt)

## 中文摘要

下雨天裤腿背后的泥点，可能来自后跟，也可能来自前掌。运动鞋和日常平底鞋各用 512 组留出样本比较。只降低后跟水滴释放速度时，点数、沾湿面积和最高点的平均值都下降。换成 8 毫米圆角时，最高点降低，点数和面积却增加。以上均为模拟，尚无本项目的真人或台架实测。

日常先在干燥处检查是否跟脚，保持自然步态，优先考虑抓地和安全。不要为了防溅自行切削鞋底。[完整中文摘要](docs/zh-CN.md) · [下载离线实验室，打开后点右上角“中文”](https://github.com/AlexYeh-Z/mud-tattoo/releases/download/v1.0.0/index.html)
