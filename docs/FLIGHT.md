# Independent checks

![Still-air speed comparison and flight audit](../figures/flight.svg)

## Trajectory solver

The production code works in the vertical plane along the horizontal heading. It uses 4 ms explicit midpoint integration and solves quadratic event times. The [C++ check](../audit/flight.cpp) instead advances the six Cartesian position and velocity components by fourth-order Runge–Kutta at 1 ms. It brackets each forward plane crossing and bisects the time interval 28 times. It implements the drag formula separately and tests both finite cards.

[The runner](../audit/flight.py) exports initial position, velocity and diameter to C++. It retains the JavaScript card, vertical coordinate and arrival time for comparison. These shared initial conditions isolate the numerical solution and event detection. They cannot test whether the release model represents a real shoe. The screen and the photo algorithm do not enter this audit.

- First 128 holdout IDs per shoe, 6,797 drops per shoe and condition.
- Reference, heel at 70%, straight 8 mm radius, and 8 mm with −24° grooves.
- 54,376 calculated paths. Zero differences in the three-way outcome near, far or neither.
- Maximum difference among matching hits of 0.023268 mm vertically and 0.016555 ms in elapsed flight time. [Per-arm results](../data/flight.csv)

The [time-step comparison](../data/resolution.csv) reruns the first 96 cases with a 1 ms midpoint step, also rerasterising stains. The maximum change in one cloud is one connected mark, 0.6875 mm² or 0.25 mm in top edge. A small shift can move the edge of a disc past a pixel centre, join two marks or separate them. Agreement on impact locations does not guarantee label stability.

## Does the drag law fit real water?

Solve k(v,d) v = G by bisection for a sphere at each diameter. Compare the result with twelve still-air measurements compiled in [NASA CR-156840, Table 3-1](https://ntrs.nasa.gov/api/citations/19790017494/downloads/19790017494.pdf#page=24). Between 0.4 and 3.0 mm the relative discrepancy ranges from −4.33% at 1 mm to +6.73% at 2 mm. The two studies supplying that table are identified in [Sources](SOURCES.md). [Measured and computed speeds](../data/terminal.csv)

A falling drop can deform. A short oblique flight need not reach terminal speed, and some stress droplets are outside the checked size range. This discrepancy describes the sphere approximation. It cannot provide an uncertainty interval on stain positions.

## Can the camera method recover a known pattern?

[The fixture generator](../study/validation.js) defines six rectangles in millimetres with one overlapping pair. Analytic union area is 142 mm², highest upper edge 320 mm, connected count five. It projects them onto independent synthetic rasters by inverting a known planar transform. The reader solver receives only the corner coordinates and image pixels. At cutoff 148 and with exact corners we obtain the following.

| Synthetic capture | Count | Area (mm²) | Top (mm) |
| --- | ---: | ---: | ---: |
| Front-facing, 4 px/mm | 5 | 142.0000 | 320 |
| Perspective, nominal 4 px/mm | 5 | 139.8750 | 320 |
| Perspective, nominal 6 px/mm | 5 | 138.3125 | 320 |
| Perspective, nominal 1 px/mm | 5 | 129.5625 | 320 |

Rectification does not recover lost source resolution. The non-monotonic result also shows how alignment with a pixel grid can matter. The tilted inputs compress detail near one end of the card. The [full test](../data/photo.csv) adds shifts of one and three pixels to the corners and varies the cutoff by ten. The straight, exact-corner pattern falls to four marks at 138. One of the five components is deliberately faint.

The offline **Try sample** illustration uses a different six-circle pattern. Its expected results at default settings are five connected marks, 234.3125 mm² and 318 mm. The browser test checks these values, a decoded PNG, projection entry and invalid input handling. Neither synthetic fixture can establish accuracy on a real photograph.

## What is checked elsewhere?

The [Python audit](../audit/review.py) independently recomputes screen choices, the three averages, paired outcome counts, selected exception membership and margin checks from exported rows. It checks the six STL meshes against analytic volume and edge pairing. [Tests](../test) also cover the no-drag parabola, the necessary-speed bound, area overlap, missing observations and offline packaging. [Reproduction commands](REPRODUCE.md)
