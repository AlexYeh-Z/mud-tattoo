# From release to a visible mark

## The experiment we can calculate

We prescribe drops leaving two parts of a shoe. We follow their centres through still air and paint an idealised stain at first impact. The result is a virtual collector experiment. A moving pair of legs, the time history of water under the sole and the fluid mechanics of mud all lie outside it.

[Protocol constants](../study/protocol.json) · [Release and flight](../src/flight.js) · [Mask measurement](../src/marks.js) · [Independent checks](FLIGHT.md)

![Side and overhead view of the two target planes](../figures/mechanism.svg)

### Fixed geometry

Use metres and seconds in flight. The rear edge of the flat sole starts at the origin, x forward, y toward the other lane, z up. The screens face the launch, normal to x. Their dimensions stay fixed for the two shoes. Only a crossing in the positive x direction counts.

| Parameter | Trainer | Everyday flat |
| --- | ---: | ---: |
| Heel to pivot L | 190 mm | 170 mm |
| Width of heel source | 76 mm | 64 mm |
| Width of forefoot source | 98 mm | 86 mm |
| Near screen x, y centre | 115, 0 mm | 115, 0 mm |
| Far screen x, y centre | 385, 120 mm | 385, 120 mm |
| Width × height of each | 100 × 360 mm | 100 × 360 mm |
| Vertical window | 100–460 mm | 100–460 mm |

These are two reproducible fixture sizes. They do not estimate average shoes or leg positions. The side view collapses y, so an apparent intersection need not be a hit. The near card can intercept a heel drop. A forefoot drop starts beyond it. Neither card follows a calf, so the words *near* and *far* refer to locations throughout.

## Release distribution

Each case draws one cloud. The trainer and flat use the same random numbers. A and B replay the same drops with the same individual diameters, origin quantiles, start times and paper. Both sources receive new speed settings in the motion grid. Geometry affects heel direction only.

For the main sets, each continuous input below is independently uniform before rounding to 5 decimals. A triangular deviate T is the sum of two independent unit uniforms minus one. Every appearance of T uses a fresh draw. Lengths in this section are in mm unless otherwise stated.

| Case input | Main range | Interpretation |
| --- | --- | --- |
| n | 36–72 integers | Number launched before flight |
| fraction | 0.32–0.76 | Probability each drop belongs to the heel |
| angle α | 14–30° | Sole pitch at the assigned heel release |
| omega ω | 10–19 rad/s | Angular rate scale |
| pace | 1.85–3.45 m/s | Forefoot drop speed scale |
| heelYaw, toeYaw | −14 to 14°, 0 to 26° | Horizontal centres |
| size | 0.8–1.2 | Common multiplier on drop diameter |
| spread | 1.65–2.55 | Stain diameter divided by drop diameter |
| turn, guide | 0.35–0.95, 0.25–0.90 | Assumed response to pitch and groove |

A heel release has x = L(1 − cos α), z = L sin α. A forefoot release has x = L + 12, z = 18. The second source represents a lifted filament near the ball. In either case y is uniform over the corresponding width. The diameter is (0.5 + 1.35 U) × size with a fresh unit uniform U. Release times are uniform in 0–24 ms or 80–104 ms respectively. Position is a snapshot within each short pulse. There is no continuing contact, droplet collision or solid shoe in the flight domain.

Heel speed is ωL (with L in metres) times (0.98 + 0.4 T). Forefoot speed is pace times the same form of random factor. Heel elevation is min(84°, 90° − α + 17° T). Forefoot elevation is 46° + 24° T. Horizontal heading equals the appropriate yaw centre plus 57° T.

### Part I. Release speed

Multiply the two speed magnitudes by H/100 and F/100. Reduce each by 0–30 percentage points in steps of five, spending at most 30 points total. This gives 28 combinations, including the reference. Equal cost per point is an explicit comparison device. A percentage point of heel speed need not require the same effort as one at the forefoot. There is no conversion to walking pace, fastening tension or length of stride.

### Part II. Rear edge

The radius R is 0, 2, 4, 6 or 8 mm. Three parallel grooves have angle γ of −24°, −12°, 0°, 12° or 24° relative to +x. The square control has straight grooves. Positive γ points toward +y. Magnitude and starting position stay unchanged. Apply the two changes in consistent angle units.

    heel elevation change = −turn × atan(R / 16 mm)
    heel heading change   =  guide × γ

The 16 mm distance sets an angular scale. We chose it as an assumed response length. It does not specify a physical feature on the coupon. We neither resolve the liquid film nor claim the arc tangent follows this formula. Reverse or disable both gains in the reader. A shifted heading can send a drop out of the measured lanes. A reversed pitch past vertical can send a drop backward. Backward drops cannot hit either downstream card. Some apparent gains therefore move spray outside the measurement entirely. The [parts](../models/README.md) allow a bench test of the assumed signs.

## Motion through air

Resolve the speed into Cartesian components using elevation φ above the horizontal and yaw ψ. Let q denote speed, d diameter in metres and ν air kinematic viscosity.

    v(0) = q (cos φ cos ψ, cos φ sin ψ, sin φ)
    dx/dt = v
    dv/dt = −G e_z − k v
    G = g (1 − ρ_air / ρ_water)
    Re = q d / ν
    C_D Re = 24 (1 + 0.15 Re^0.687)   for Re < 1000
           = 0.44 Re                  otherwise
    k = 3 ρ_air ν (C_D Re) / (4 ρ_water d²)

Use g = 9.80665 m/s², densities 1.204 and 998.2 kg/m³, and ν = 1.506 × 10⁻⁵ m²/s. The [Schiller–Naumann closure](SOURCES.md) treats a drop as an undeformed sphere. Buoyancy is included. There is no wind, evaporation, breakup, secondary spray or crosswind lift.

Horizontal heading stays constant. The production solver advances horizontal speed and vertical velocity by the explicit midpoint rule with a 4 ms step. Position inside a step follows the quadratic defined by initial acceleration. Solve the plane and ground crossings on that curve, considering the earlier event first. Stop on contact, at ground, or at a missed far plane. A first miss at the near plane can continue to the far one. Each drop has at most one hit.

**High miss** means the centre passed either plane at z ≥ 100 mm and hit neither card. This includes overflight above the upper edge. It is a subset of exits and ground endings. A return to the floor before reaching a plane, or a backward launch, does not enter this count. Misses cannot establish where the water ultimately went.

### An angle-independent exclusion check

For a plane ahead of a drop, take the shortest horizontal distance D to any point along its width and signed rise h to the lower edge. A necessary launch speed is

    v_min = sqrt(G (sqrt(D² + h²) + h)).

With no drag a projectile has z − z₀ = D tan φ − GD²(1 + tan² φ)/(2v²). Maximising over tan φ gives the expression above. With isotropic drag, horizontal speed u is nonincreasing. In distance along the horizontal track the curvature is −G/u², at least as downward as in vacuum. Possible height at distance D cannot increase. Using the shortest distance only weakens the exclusion. A speed below the minimum for both cards rules a hit out. A larger speed does not guarantee one. We test the bound on each simulated impact.

## From wet discs to three outcomes

A centre inside both face coordinates deposits a circular disc with diameter d × spread. Clip the disc to the target. Rasterise at pixel centres on a 400 × 1,440 binary grid per card. At 4 pixels/mm one pixel covers 1/16 mm². Union first. Label eight-connected regions and remove regions smaller than 0.5 mm². Two separate small discs can together qualify. A bridge can lower count while increasing area. The camera tool uses the same labelling code after thresholding.

- **Count** is the sum of the two accepted component counts.
- **Area** sums the two accepted unions in mm², with no double counting within a card.
- **Top** is the maximum distance from a card bottom to the upper edge of its highest retained pixel. A dry case contributes zero, and we report the conditional mean among wet cases too.

The top can reach 360 mm. A border component can be truncated. Model calculations include clipped stains on their defined windows. The field analysis excludes clipped pairs from its primary comparison and reports their number. A missed card never receives a disc from a centre just outside. This choice and the circular stain rule are idealisations.

## Selection and checks

Use a distinct 128-case screen for each shoe. Divide each candidate's mean by its own reference mean in count, area and top, then average these three ratios. Lower loss is better. Require the mean far count increase to be at most 0.25 and the mean high-miss increase to be at most 0.50 per case. These illustrative tolerances make displacement visible. They are not safety limits. A reference is always eligible. We retain the best unguarded heel and repeat the search with alternative weights and limits.

Freeze each selection, then compare it and predefined controls on 512 fresh cases per shoe. The same 512 seeds appear once per shoe, so pooling them as 1,024 independent clouds would overstate information. A further 192 cases per shoe vary heel probability to 0.12–0.92, size to 0.53–1.55, turn to −1–1.2, guide to −0.9–1.3, both x offsets by ±36 mm together and lateral gap to 75–175 mm.

Intervals resample whole paired differences with replacement 1,000 times per arm and outcome. Use nearest-rank 2.5th and 97.5th percentiles. They describe simulation sampling only. Cases, assumptions and variants came from this project. There was no external preregistration. [Sensitivity tables](FINDINGS.md) expose choices that affect the answer.
