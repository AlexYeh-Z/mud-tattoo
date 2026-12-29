# Rear-edge specimens

**For a secured, enclosed, clean-water fixture only. Never wear these parts, attach them to shoes or use them to test traction.** They have no shoe interface. The three shapes isolate two comparisons. Test square against rounded for radius, then rounded against angled for groove direction.

![Side and underside views](../figures/design.svg)

| Family | Square, straight | R8, straight | R8, −24° |
| --- | --- | --- | --- |
| Trainer · 76 mm wide | [Control](trainer-control.stl) | [Rounded](trainer-round.stl) | [Angled](trainer-angled.stl) |
| Everyday flat · 64 mm wide | [Control](flat-control.stl) | [Rounded](flat-round.stl) | [Angled](flat-angled.stl) |

Binary STL has no embedded unit convention. Import as **mm** and verify the bounding box of 48 × width × 14. The rear is x = 0. The plane z = 14 faces the carrier. Increasing x points forward, +y toward the other lane. At the midline x = 24 the three channel centres are at y = −12, 0 and 12. For angle γ the lateral shift is (x − 24) tan γ. Each trapezoid is 4 mm across its opening, 2 mm across the floor and 2 mm deep, measured in y sections. An angled channel has a different width normal to its axis. Record that confound.

For x ≤ R the underside rises by R − √(R² − (x − R)²) above the straight underside. The profile is approximated with 24 equal angular subdivisions. The six supplied parts are closed surfaces with consistent winding. [The independent audit](../audit/review.py) checks the two directed uses of each edge, Euler characteristic, dimensions and signed volume against the analytic profile.

```sh
node tools/coupons.js
python3 audit/review.py
```

For a less common grid point, the generator can return a buffer without changing the released examples.

```sh
node -e "const fs=require('node:fs'),c=require('./tools/coupons');fs.mkdirSync('build',{recursive:true});fs.writeFileSync('build/flat-r4-p12.stl',c.make('flat',4,12))"
```

The flight model only uses the nominal radius and angle in its steering assumption. It does not solve liquid flow on the triangles. Texture, coating, wetting and material flexibility may dominate the two shape effects. [Test protocol](../docs/PROTOCOL.md)
