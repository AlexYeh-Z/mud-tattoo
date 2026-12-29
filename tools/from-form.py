"""Turn a locally filled, still-interactive worksheet into the log format.

Only known worksheet values enter the CSV. Do not use untrusted PDFs.
"""
import argparse
import csv
import io
import json
from pathlib import Path
import subprocess
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]


def convert(filename):
    doc = PdfReader(filename)
    if len(doc.pages) != 8:
        raise ValueError("Use the complete, unflattened v1.0 worksheet.")
    fields = doc.get_form_text_fields()
    template = list(csv.reader((ROOT / "examples/blank.csv").read_text().splitlines()))
    head = template[0]
    required = {"shoe", "contrast", "cutoff", "min_mm2"}
    required.update(f"pair_{p}_{arm}_{k}" for _, _, _, p, _, arm, *_ in template[1:] for k in head[6:])
    if set(fields) != required:
        raise ValueError("The form needs its 100 original fields. Check that it was saved as a form.")
    # Each field in this edition is itself its page widget.
    widgets = {str(w.get_object()["/T"]): str(w.get_object().get("/V", ""))
               for w in doc.pages[6].get("/Annots", []) if w.get_object().get("/Subtype") == "/Widget"}
    if {k: v or "" for k, v in fields.items()} != widgets:
        raise ValueError("The visible annotations differ from the saved values.")
    values = {key: (v or "").strip() for key, v in fields.items()}
    t, m = values["cutoff"], values["min_mm2"]
    if not (t.isdecimal() and 40 <= int(t) <= 230 and m.replace('.', '', 1).isdecimal()
            and .25 <= float(m) <= 4 and float(m) * 4 == int(float(m)*4)):
        raise ValueError("Record a cutoff and minimum area from the reader.")
    out = io.StringIO()
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow(head)
    for _, _, _, p, order, arm, *_ in template[1:]:
        data = [values[f"pair_{p}_{arm}_{k}"] for k in head[6:]]
        writer.writerow(["bench", values["shoe"], values["contrast"], p, order, arm] + data)
    # Reuse the browser's whitelist before writing any user data to disk.
    script = """const s=require('node:fs').readFileSync(0,'utf8')
    try{const x=JSON.parse(s);const r=require('./src/log').analyze(x.csv)
        process.stdout.write(JSON.stringify({total:r.total,pairs:r.paired}))}
    catch(e){console.error(e.message);process.exit(1)}"""
    request = json.dumps(dict(csv=out.getvalue()))
    task = subprocess.run(["node", "-e", script], cwd=ROOT, input=request, capture_output=True, text=True)
    if task.returncode:
        raise ValueError(task.stderr.strip())
    return out.getvalue(), json.loads(task.stdout), (t, m)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("form", type=Path)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    if args.destination.suffix.lower() != ".csv":
        parser.error("Use a new .csv path.")
    text, counts, settings = convert(args.form)
    with args.destination.open("x", encoding="utf-8", newline="") as fh:
        fh.write(text)
    print(counts["total"], "attempts,", counts["pairs"], "complete pairs.")
    print("Keep these settings with the original sheet. Cutoff and minimum area (mm²)", *settings)
