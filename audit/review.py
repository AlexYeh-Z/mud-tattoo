"""Independent checks on the published summaries and triangle meshes. Python standard library."""
from collections import Counter, defaultdict
import csv
import json
from math import isclose, isfinite
from pathlib import Path
import statistics
import struct
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data'
OUTCOMES = ['count', 'area', 'high']
RULE = json.loads((ROOT/'study/protocol.json').read_text())
PICKS = json.loads((DATA/'selected.json').read_text())


def rows(name):
    with (DATA/(name+'.csv')).open(newline='', encoding='utf8') as f:
        return list(csv.DictReader(f))


def near(a, b):
    assert isclose(float(a), float(b), rel_tol=1e-9, abs_tol=1e-7), (a, b)


def score(trial, ref):
    return statistics.mean(float(trial[k])/float(ref[k]) for k in OUTCOMES)


def allowed(trial, ref):
    return all(float(trial[k])-float(ref[k]) <= margin+1.e-8 for k, margin in RULE['guard'].items())


def screen():
    candidates = rows('candidates')
    assert len(candidates) == 106
    for shoe, pick in PICKS.items():
        for line, size in [('motion', 28), ('design', 25)]:
            fits = [r for r in candidates if r['line'] == line and r['shoe'] == shoe]
            assert len(fits) == size
            params = list(pick[line])
            assert len({tuple(r[k] for k in params) for r in fits}) == size
            ref, = [r for r in fits if tuple(map(int, (r[k] for k in params))) == (100, 100, 0, 0)]
            for row in fits:
                near(score(row, ref), row['score'])
                near(allowed(row, ref), row['eligible'])
                dominated = any(all(float(o[k]) <= float(row[k]) for k in OUTCOMES)
                                and any(float(o[k]) < float(row[k]) for k in OUTCOMES) for o in fits)
                near(not dominated, row['pareto'])
            win = min((r for r in fits if allowed(r, ref)), key=lambda r: score(r, ref))
            assert win['picked'] == '1'
            assert {k: int(win[k]) for k in params} == pick[line]
            if line == 'design':
                unguarded = min(fits, key=lambda r: score(r, ref))
                assert {k: int(unguarded[k]) for k in params} == pick['free']


def review(phase):
    summary = json.loads((DATA/(phase+'.json')).read_text())
    inputs = {int(r['id']): int(r['n']) for r in rows(phase+'-inputs')}
    count = RULE['cohorts'][phase]['n']
    assert len(inputs) == count
    grouped = defaultdict(dict)
    for row in rows(phase):
        shoe, run, arm = row.pop('shoe'), int(row.pop('id')), row.pop('arm')
        r = {k: float(v) for k, v in row.items()}
        assert all(isfinite(v) and v >= 0 for v in r.values())
        key = (shoe, arm)
        assert run not in grouped[key]
        grouped[key][run] = r
        assert r['hits']+r['ground']+r['exits'] == inputs[run]
        assert r['hits']+max(r['off'], r['barred']) <= inputs[run]
        assert r['hits'] == r['rear']+r['foreHits'] and r['cross'] <= r['rear']
        assert r['count'] == r['near']+r['far']
        assert r['area'] == r['nearArea']+r['farArea']
        assert r['high'] == max(r['nearHigh'], r['farHigh']) <= 360
        assert r['volume'] >= r['landed'] and r['area'] >= .5*r['count']
        assert bool(r['area']) == bool(r['count']) == bool(r['high'])
    assert len(grouped) == 22
    flagged = set()
    for (shoe, arm), records in grouped.items():
        assert set(records) == set(inputs)
        refs = grouped[shoe, 'reference']
        report = summary[shoe][arm]
        for field in records[1]:
            near(statistics.mean(r[field] for r in records.values()), report[field])
        check = Counter()
        for run, x in records.items():
            ref = refs[run]
            near(ref['volume'], x['volume'])
            d = [x[k]-ref[k] for k in OUTCOMES]
            check['allLess'] += max(d) < 0
            check['anyWorse'] += max(d) > 0
            check['lessButWetter'] += d[0] < 0 < d[1]
            check['lessButHigher'] += d[0] < 0 < d[2]
            check['dry'] += x['count'] == 0
            check['transfer'] += x['near'] < ref['near'] and x['far'] > ref['far']
            if arm in {'motion', 'both', 'design', 'open', 'round'} and (
                    max(d) > 0 or x['off'] > ref['off'] or x['far'] > ref['far']):
                flagged.add((shoe, str(run), arm))
        for key, val in check.items():
            assert report[key] == val, (phase, shoe, arm, key)
        near(report['loss'], score(report, summary[shoe]['reference']))
        assert report['passes'] == allowed(report, summary[shoe]['reference'])
        wet = [x['high'] for x in records.values() if x['count']]
        near(report['wetHigh'], statistics.mean(wet))
        for field in OUTCOMES:
            changes = [r[field]-refs[i][field] for i, r in records.items()]
            near(statistics.mean(changes), report[field+'Change'])
            assert report[field+'Better'] == sum(x < 0 for x in changes)
            assert report[field+'Worse'] == sum(x > 0 for x in changes)
    assert flagged == {(r['shoe'], r['id'], r['arm']) for r in rows(phase+'-exceptions')}
    if phase == 'holdout':
        for r in rows('margins'):
            d = grouped[r['shoe'], r['arm']]
            a = grouped[r['shoe'], 'reference']
            limits = tuple(float(r[k]) for k in ('count', 'area', 'height'))
            wins = sum(all(b[k]+v < a[i][k] for k, v in zip(OUTCOMES, limits)) for i, b in d.items())
            near(wins, r['allLess'])
    print(phase, count, 'clouds x 2 shoes x 11 labels,', len(flagged), 'flagged rows')


def mesh(path):
    data = path.read_bytes()
    triangles, = struct.unpack_from('<I', data, 80)
    assert len(data) == triangles*50+84
    edges = Counter()
    vertices = set()
    vol = 0
    for _, _, _, *tail in struct.iter_unpack('<12fH', data[84:]):
        a, b, c = [tuple(tail[i:i+3]) for i in (0, 3, 6)]
        vol += sum(a[i]*(b[(i+1)%3]*c[(i+2)%3]-b[(i+2)%3]*c[(i+1)%3]) for i in range(3))/6
        vertices.update((a, b, c))
        edges.update([(a, b), (b, c), (c, a)])
    assert all(a != b and n == edges[b, a] == 1 for (a, b), n in edges.items())
    assert len(vertices)-len(edges)//2+triangles == 2
    w = RULE['shoes'][path.stem.split('-')[0]]['width']*1000
    assert [max(x)-min(x) for x in zip(*vertices)] == [48, w, 14]
    # Three channels, 6 mm² per cross-section. A quarter-circle removes the rest.
    expected = 48*w*14-48*3*6
    if 'control' not in path.stem:
        expected -= (1-3.141592653589793/4)*64*w
    assert abs(vol-expected) < 4, (path.name, vol, expected)


def main():
    if not __debug__:
        raise RuntimeError('Use Python without -O')
    streams = [r['seed'] for tag in RULE['cohorts'] for r in rows(tag+'-inputs')]
    assert len(streams) == len(set(streams)) == 832
    screen()
    for name in ('holdout', 'stress'):
        review(name)
    models = list((ROOT/'models').glob('*.stl'))
    assert len(models) == 6
    for f in models:
        mesh(f)
    charts = list((ROOT/'figures').glob('*.svg'))
    assert len(charts) == 9
    for chart in charts:
        svg = ET.parse(chart).getroot()
        assert svg.find('{*}title').text and svg.find('{*}desc').text
    print('Selection, outcomes, exceptions, meshes and SVGs agree.')


if __name__ == '__main__':
    main()
