"""Cross-check the first 128 holdouts per shoe and four arms with a separate solver."""
import argparse
import io
import os
import csv
from collections import defaultdict
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
# Share initial conditions and reference observations only. No JS time steps in the C++ path.
INPUT = """
const {F,arms,shoes,read}=require('./study/lib')
const pick=read('selected.json')
for(const shoe of shoes)for(const arm of ['reference','heel','round','open']){
  const variant=arms(pick[shoe])[arm]
  let buffer=''
  for(let i=1;i<=128;i++){
    const s=F.sample('holdout',i)
    for(const drop of F.packets(s,shoe)){
      const p=F.launch(drop,s,variant)
      const h=F.trace(p,F.geometry(s)).hit
      buffer+=[shoe,arm,i,p.id,p.x,p.y,p.z,p.vx,p.vy,p.vz,p.d,h?h.card:-1,h?h.v:0,h?1000*(h.t-p.delay):0].join(' ')+'\\n'
    }
  }
  process.stdout.write(buffer)
}
"""


def check():
    with TemporaryDirectory() as temp:
        exe = Path(temp)/'solve'
        run([os.environ.get('CXX', 'c++'), '-O2', '-std=c++17',
             str(ROOT/'audit/flight.cpp'), '-o', str(exe)], check=True)
        rows = run(['node', '-e', INPUT], cwd=ROOT, check=True,
                   capture_output=True, text=True).stdout.splitlines()
        lines = [row.split() for row in rows]
        cloud = ''.join(' '.join(row[4:11])+'\n' for row in lines)
        result = run([str(exe)], input=cloud, capture_output=True, text=True, check=True)
    solutions = result.stdout.splitlines()
    if len(solutions) != len(lines) or len(lines) < 40000:
        raise ValueError('Missing trajectories')
    groups = defaultdict(list)
    for row, solution in zip(lines, solutions):
        card, z, t = solution.split()
        match = card == row[11] and int(card) >= 0
        groups[tuple(row[:2])].append((int(card != row[11]), int(match),
                                      abs(float(row[12])-float(z)) if match else 0,
                                      abs(float(row[13])-float(t)) if match else 0))
    stream = io.StringIO()
    out = csv.writer(stream, lineterminator='\n')
    out.writerow('shoe arm drops different paired_hits mean_abs_mm max_abs_mm max_abs_ms'.split())
    for (shoe, arm), values in groups.items():
        diff, hits, z, t = zip(*values)
        out.writerow([shoe, arm, len(z), sum(diff), sum(hits), '%.6f' % (sum(z)/sum(hits)),
                      '%.6f' % max(z), '%.6f' % max(t)])
        if sum(diff) > len(z)*.001 or max(z) > .5 or max(t) > .5:
            raise ValueError('Check event disagreements before using the study')
    return stream.getvalue()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument('--verify', action='store_true')
    group.add_argument('--write', action='store_true')
    args = parser.parse_args()
    report = check()
    print(report, end='')
    path = ROOT/'data/flight.csv'
    if args.write:
        path.write_bytes(report.encode())
    elif report != path.read_text():
        raise SystemExit('flight.csv differs')
