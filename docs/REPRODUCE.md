# Reproduce Mud Tattoo 1.0.0

## Read without installing anything

[Download index.html](https://github.com/AlexYeh-Z/mud-tattoo/releases/download/v1.0.0/index.html) and open it locally in a modern browser. Choose **中文** for Chinese. For a static introduction, open [the guide](../output/pdf/mud-tattoo.pdf). No uploads are needed to use the reader.

The [release](https://github.com/AlexYeh-Z/mud-tattoo/releases/tag/v1.0.0) includes a named source bundle and its SHA-256 file. Store them in the same directory. On macOS the following checks the bundle before extraction.

```sh
shasum -a 256 -c mud-tattoo-v1.0.0.zip.sha256
unzip mud-tattoo-v1.0.0.zip
cd mud-tattoo
```

Alternatively start from the tag.

```sh
git clone --branch v1.0.0 --depth 1 https://github.com/AlexYeh-Z/mud-tattoo.git
cd mud-tattoo
```

## Core checks

Use Node 20+ for the model and reader, Python 3.9+ for the independent checks and a C++17 compiler named `c++` or selected with `CXX`. Run commands from the project root. No packages are required here.

```sh
npm test
npm run verify
npm run example
python3 audit/review.py
python3 audit/flight.py --verify
```

- `npm test` checks solver limits, contact order, paired inputs, counterexamples, card segmentation, log handling, mesh edges, web assets, form counts and local documentation links.
- `npm run verify` builds the main study, SVGs, test geometry and offline HTML into a temporary directory. It compares the generated files byte for byte and leaves the repository untouched. It reads the committed C++ results as a plotting input. Verify that file separately.
- The Python review recalculates summary and screen statistics independently from the rows. It also checks STL volumes and SVG structure. Run with assertions enabled.
- The C++ audit compares 54,376 paths and checks the rounded CSV. No compiled binary is needed in the repository.

For a targeted replay in Node, pass a phase, one-based ID and shoe to the same functions the reader uses.

```js
const flight = require('./src/flight')
const s = flight.sample('holdout', 283)
for (const arm of [flight.ref, {heel: 70}]) {
  const r = flight.run(s, 'trainer', arm)
  console.log(r.count, r.area, r.high, r.far)
}
```

Expected rows are `36 250.875 327.75 7` and `35 258.1875 250.25 8`. For paths, set `{traces:true}` as the fourth argument. Trace points contain time in seconds and x, y, z in metres. Outcomes use card mm.

## Regenerate after editing

`npm run screen` only runs selection and writes screen files. `npm run reproduce` writes the main study and reader and runs tests. If physics, controls or assumptions change, regenerate the independent flight table before exporting figures and re-evaluate the documented findings. Generated outputs replace their repository copies. Use a clean working branch.

```sh
node study/run.js
python3 audit/flight.py --write
npm run build
python3 audit/review.py
npm test
```

Input order is part of the experiment. The 32-bit generator starts the case stream at phase seed + 1009 × ID. The first variate supplies its packet seed. Inputs and code are frozen in the tag. Floating-point library or runtime differences near a raster or threshold boundary can change the byte comparison. Report the first different file and reproduce with the reference versions before interpreting it.

## Optional publishing tools

Reference environment used Node 26.15.0, Python 3.12 with pypdf 6.21.4 for the guide, Playwright 1.62.1, sharp 0.35.5 and @napi-rs/canvas 0.1.100. Use a current Node version for these optional native packages. They are separate from the portable reader.

```sh
npm install --no-save --package-lock=false playwright@1.62.1 sharp@0.35.5 @napi-rs/canvas@0.1.100
npx playwright install chromium
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install pypdf==6.21.4
npm run test:browser
npm run movies
node tools/brief.js --proof
```

The browser scripts use `BROWSER_BIN` when set. On macOS they also recognise a local Microsoft Edge installation, otherwise they use Playwright Chromium. Use a machine with CJK fonts such as PingFang SC or Noto Sans CJK SC and a compatible Latin sans font. Headless Chromium must be able to run with its sandbox enabled. The browser tests create offline contexts with synthetic images and can write clean full-page captures when `SNAPSHOT_DIR` is set.

The films are generated from the same flight and drawing code as the reader. `node tools/movies.js --preview` writes representative stills under `build/`. Encoding embeds source credit and checks the WebP frame holds. The PDF measures page clearance, adds 100 fields, then fills and reopens a test copy. `--proof` retains that synthetic copy as `build/proof.pdf`. Font rasterisation and PDF metadata vary across machines. Visually check all eight pages and the filled worksheet before releasing replacements.

## From a saved worksheet to CSV

Use a trusted local copy of your own filled worksheet, with the 100 fields preserved. Fill shoe, change, cutoff and minimum area. Save the form with its fields active. The converter refuses to overwrite an existing file and checks all values through the same JS log validator. Keep the original worksheet alongside the CSV because the cutoff and minimum area are printed separately.

```sh
mkdir -p local
python3 tools/from-form.py local/saved.pdf local/pairs.csv
node tools/check-log.js local/pairs.csv
```

If a viewer flattened the form, manually transcribe your own sheet into a copy of [blank.csv](../examples/blank.csv). [Column definitions](DATA.md) · [Test protocol](PROTOCOL.md)
