# How to test the idea

The first release contains no human or physical observations from this project. Two routes are available. An ordinary trip tells you which part of the trousers gets wet. A bench comparison tests a controlled change. Keep them in separate records.

[Blank bench record](../examples/blank.csv) · [Trip template](../examples/observer.csv) · [Page 7 of the fillable guide](../output/pdf/mud-tattoo.pdf) · [Offline reader](https://github.com/AlexYeh-Z/mud-tattoo/releases/download/v1.0.0/index.html)

## Route A. A trip you were making anyway

Before leaving, choose suitable, secure shoes. Check ordinary heel hold and fastening on a dry surface. Continue your normal safe gait. No deliberate puddles, loosened shoes, unusual stride or phone use while moving. The [fit and traction references](SOURCES.md) explain the precaution.

1. Start with known clean trousers, or record visible pre-existing spots separately. Use comparable fabric, length and footwear where practical. Both trainers and everyday flats are of interest. Choose only pairs you can safely wear.
2. Once safely indoors, record the trip ID, self-reported heel hold, broad surface type, rain, exposure minutes and any unusual event. Use local codes. Avoid names, addresses, precise routes or dates in public notes.
3. Inspect left and right, front and back. Record all four panels, including clear dry panels. Photograph away from faces and identifying backgrounds. For scale, lay a removed trouser leg flat with a ruler in the same plane. Use a common region from a consistent hem datum and a fixed delay. If the fabric hides moisture, boundaries cannot be identified or the scale is unknown, leave the relevant reading missing. Do not infer area from a curved leg.
4. Match similar routes, surfaces, weather and exposure afterward. Report actual exposure, missing sides and possible sources such as a passing vehicle. Keep the trip as the unit of observation. Four panels from a trip are related. A stained leg alone cannot identify the emitting shoe, let alone the release point.

The [trip sheet](../examples/observer.csv) is for descriptive notes. The paired reader rejects it by design. There is no requirement to run a fixture to contribute an observation.

## Route B. An enclosed clean-water test

Only use a secured, splash-contained fixture with dry surroundings and a means of safe operation. Use clean water, a fixed tray, light test parts, a catch surface and dry equipment outside the enclosure. Keep hands clear during motion. Stop for movement, interference, leaks, wet flooring, damaged materials or any unsafe condition. Never wear coupons, modify a working sole or test a person on a wetted path. A fixture that cannot reproduce a setting should record the setting it can safely achieve.

### Plan one comparison

Use one [coupon family](../models/README.md) per sheet. Predeclare A and B, target dimensions, material, wetting method, area threshold, rejection rule and photo delay. Use fresh paper and reset the rig each time. Fill the twelve rows in displayed order, AB, BA, BA, AB, AB, BA. The six pairs are a pilot for repeatability. The alternating sequence balances first position without claiming random assignment.

| Code | What stays fixed | Single intended change in B |
| --- | --- | --- |
| sham | Everything, including geometry | None. Independently remount A and repeat. |
| heel | Surface, water, pivot, forefoot motion | A gentler heel release on the fixture |
| forefoot | Heel motion and geometry | A gentler forefoot pulse |
| split | Geometry and source preparation | A predefined two-source motion profile |
| round | Substrate, straight grooves, motion | Square to 8 mm rear radius |
| groove | Radius 8 mm, material and motion | Straight to −24° grooves |

The **round** comparison needs square and round coupons. The **groove** comparison needs round and angled coupons. Comparing square directly with angled mixes two design changes. The numerical percentages apply to drop velocities, which a separate video measurement must verify. Slowing a pivot by a given fraction need not slow ejected water by that fraction. An isolated heel test cannot establish a full-shoe result.

### Set the reference

- Work in mm. Use the back edge of the flat sole as (0, 0, 0). Forward is +x, toward the opposite lane is +y and height is +z. Use a carrier pivot at x = 190 for the trainer or x = 170 for the flat. Keep carriers identical within the family, including the surface under the forefoot. Record actual dimensions.
- Place two light, matte rectangular cards **100 wide × 360 high**, upright and normal to x. Their lower edge midpoints are (115, 0, 100) and (385, 120, 100). Leave the rest of the near plane open so water can reach the second card. Do not let backing, brackets or the carrier occupy either sampling window. A full shoe may not clear it. Check the full range without liquid and use a thin surrogate or optical crossing measurement if needed. Report every geometry change separately.
- Add a larger witness sheet around and behind the far window so spray that leaves the rig can be noticed. Keep it outside both unobstructed paths. Record the size and position. Its count is a displacement warning. It cannot equal simulated high misses because the model ends at a plane and because physical drops merge.
- Mark specimen orientation and measure width, radius, groove depth and surface finish. Use a common batch, water temperature, dose or shallow film depth, wetting time, rest angle and drying interval. Record each in a notebook with the sheet ID. A simple zero-water cycle checks background contamination.
- Run a same-setup **sham** sheet before any change. Choose and record practical margins from repeatability before reading B. The published [margin sweep](../data/margins.csv) illustrates the idea only.

### Identify the release route

If equipment permits, use synchronized side and overhead views with scale references outside the wet region. Keep the camera fixed outside the enclosure. Record frame rate and exposure. With one camera, restrict interpretation to that projection. Track the earliest clear frames after detachment. Classify each visible source as heel, forefoot or unresolved. Count unresolved events and report the fraction tracked. Never claim all drops were visible.

Measure the heel distance to the pivot and angular motion independently of the drops. Use displacement over the calibrated time interval to estimate initial speed, with a range reflecting positional and frame uncertainty. Compare heading and elevation distributions at matched motion. If the rounded coupon does not shift the elevation in the predicted direction, the proposed steering law fails that test. A change in the number of departing drops is another result worth reporting. The main screen holds this number fixed.

### Read a target without sending a photo anywhere

![Clockwise corner order, a connected patch and the upper edge](../figures/field.svg)

1. Select material that darkens visibly under clean water. Verify a blank, test dot and scale first. Use even illumination, fixed focus, a near-normal view and an identical time after deposition. Remove shadows, marks on the backing and printed grid lines from the region of interest. Keep unaltered originals locally.
2. In **Measure**, choose a PNG, JPEG or WebP image of the card. Limits are 12 MB, 16 million pixels and 10,000 pixels per side. Aim for at least 400 × 1,440 real pixels **on the card**. If corners are visible in the photo, choose **Mark corners**. Select top left, top right, bottom right and bottom left. The numerical option accepts four x,y pairs in image-edge coordinates. A complete, precise crop uses **Whole frame**.
3. Inspect the outline and mask. Reject a rotated card, wrong scale, severe perspective or clipped outline. The reader maps four corners to 100 × 360 mm and samples at 4 pixels/mm. It cannot repair curvature, poor focus or low source resolution.
4. Choose a grayscale cutoff and minimum area on calibration images before inspecting A versus B. Default is brightness below 148 out of 255 and at least 0.5 mm² per accepted patch. Compare the rows at cutoff ±10. Freeze both settings across the test. Keep the uncertainty if the conclusion changes. Do not tune each trial to the expected result.
5. Save **Card CSV** per card. The middle reading is the chosen cutoff. **Individual marks CSV** includes areas and top edges. Never add areas for separate thresholds. Image content and file names stay out of downloads. Clear the card before passing a shared device to another person.

### Score every attempted run

The [paired template](../examples/blank.csv) and [fillable page](../output/pdf/mud-tattoo.pdf) use the same order. For each card record connected patch count, union area in mm² and height in mm above its bottom. A completely dry **observed** card takes three zeros. Border-touching marks are potentially clipped. Mark the entire row `clip`, keep both sets of readings and retain the images privately. If the trial stopped use `stop`. If a card or image is unusable use `bad`. Both of these leave the seven numerical fields empty. Unattempted rows retain their identifiers and blank cells.

Only complete `ok` pairs enter the primary means. Report the number of unmatched rows, clips, stops, missing and bad images by arm. A high clip rate can bias a complete-pair result. Inspect clips at the edge separately or repeat with a larger registered field. Keep the initial data. When comparing a secondary size, use independent sheets and retain the original 100 × 360 window in analysis.

Calculate B minus A within each pair. A negative difference favours B for that outcome. Check far and outside counts and the sensitivity to your repeatability margins. Report trade-offs, including zero results. Exclude a pair from the optional outside calculation only when either outside count is absent. No imputation. The reader reports the number of complete pairs for each quantity. See [data definitions](DATA.md) for input validation and [extraction](REPRODUCE.md) for saving a filled form.

A useful public contribution describes the setup, actual motion, water, substrate, threshold, paired values, failure counts and limitations. Share de-identified numbers. Keep photographs, location, device metadata and any identifiable details private.
