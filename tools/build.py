"""Build one athlete from private Garmin MCP JSON exports, using only the standard library."""
import argparse, collections, datetime, json, re
from pathlib import Path
from html import escape

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
for field in ['name','slug','initials','through','activities','summaries']:
    parser.add_argument('--'+field, required=True)
parser.add_argument('--calories', help='Optional JSON map of activity ID to kcal')
parser.add_argument('--calorie-source',default='')
parser.add_argument('--flight-note',default='')
parser.add_argument('--crank-mm',type=float,help='Crank length for pedal travel in this edition')
parser.add_argument('--hide', nargs='*', choices=['turns','beats','bounce','flight','kwh','shifts','calories'],
                    help='Override hidden metrics. Omit to keep this edition’s existing exclusions.')
args = parser.parse_args()
end = datetime.date.fromisoformat(args.through)
assert re.fullmatch('[a-z0-9-]+',args.slug)
read = lambda path: json.loads(Path(path).read_text())
rows = read(args.activities)
fit = read(args.summaries)
cal = read(args.calories) if args.calories else {}
assert len({str(x['id']) for x in rows}) == len(rows)
values, counts, hours = (collections.Counter() for _ in range(3))
gear_time = collections.Counter()
front = peak = 0
runs = rides = 0
for w in rows:
    day = datetime.date.fromisoformat(w['local'][:10])
    assert day.year == end.year and day <= end
    key, sport, t = str(w['id']), w['sport'], w['seconds']
    run = 'running' in sport
    ride = sport in ('cycling','road_biking','indoor_cycling','virtual_ride','mountain_biking','gravel_cycling','track_cycling')
    runs += run
    rides += ride
    def add(k,v):
        if v and v > 0 and t > 0:
            values[k] += v
            counts[k] += 1
            hours[k] += t/3600
    add('beats',(w.get('avg_hr') or 0)*t/60)
    add('calories',cal.get(key) or w.get('calories'))
    if not (run or ride): continue
    f = fit.get(key,{})
    if ride:
        changes = [s['shifts'] for s in f.get('sessions',[]) if s.get('shifts')]
        if changes:
            n = sum(s['front']+s['rear'] for s in changes)
            add('shifts',n)
            peak = max(peak,n)
            front += sum(s['front'] for s in changes)
            for session in f.get('sessions',[]):
                times = session.get('shifts',{}).get('seconds_by_gear',{})
                timer = session.get('total_timer_time') or t
                # Round-off is normal for second-resolution FIT events. Exclude
                # inconsistent timelines from gear ranking, never from counts.
                if sum(times.values()) <= timer * 1.01:
                    gear_time.update(times)
    n = f.get('records',0)
    if not n: continue
    samples = f['samples']
    def mean(k): return samples.get(k,{}).get('sample_mean') or 0
    def fraction(k): return min(1,samples.get(k,{}).get('count',0)/n)
    if len(f['sessions']) == 1:
        t = f['sessions'][0].get('total_timer_time') or t
        assert abs(t-w['seconds']) < max(10,t*.01)
    if run and mean('steps_min') > 0:
        spm = mean('steps_min')
        steps = spm*t/60*fraction('steps_min')
        add('bounce',steps*mean('vertical_mm')/1000*fraction('vertical_mm'))
        flight = 1-spm*mean('contact_ms')/60000
        if 0 < flight < .65:
            add('flight',t*min(fraction('contact_ms'),fraction('steps_min'))*flight)
    if ride:
        add('turns',mean('cycles_min')*t/60*fraction('cycles_min'))
        add('kwh',mean('power_w')*t*fraction('power_w')/3600000)

folder = root/str(end.year)/args.slug
previous = folder/'data.js'
hidden = args.hide
if hidden is None:
    hidden = []
    if previous.exists():
        hidden = json.loads(previous.read_text().split('=',1)[1].strip().rstrip(';')).get('hidden',[])
stats = {}
for k,v in values.items():
    if k in hidden: continue
    total = runs if k in ('bounce','flight') else rides if k in ('turns','kwh','shifts') else len(rows)
    stats[k] = dict(value=round(v,6),count=counts[k],total=total,hours=round(hours[k],4))
if 'shifts' in stats:
    shifts = stats['shifts']
    shifts.update(front=front, rear=shifts['value']-front, peak=peak)
    if gear_time:
        combo, duration = gear_time.most_common(1)[0]
        shifts.update(favorite=combo, favoriteSeconds=duration, knownSeconds=sum(gear_time.values()))
if not stats: raise ValueError('No supported data')
profile = dict(name=args.name,slug=args.slug,initials=args.initials,year=end.year,
               asOf=end.strftime('%b %d, %Y'),activities=len(rows),stats=stats)
if 'turns' in stats:
    crank = args.crank_mm
    if crank is None and previous.exists():
        crank = json.loads(previous.read_text().split('=',1)[1].strip().rstrip(';')).get('crankMm')
    if crank is not None and crank > 0:
        profile['crankMm'] = crank
if 'shifts' in stats and previous.exists():
    prior = json.loads(previous.read_text().split('=',1)[1].strip().rstrip(';'))
    if prior.get('shiftCopy'): profile['shiftCopy'] = prior['shiftCopy']
if args.flight_note: profile['flightNote'] = escape(args.flight_note)
if args.calorie_source: profile['calorieSource'] = escape(args.calorie_source)
if hidden: profile['hidden'] = hidden
folder.mkdir(exist_ok=True,parents=True)
template = (root/'tools/template.html').read_text()
(folder/'index.html').write_text(template.replace('<title>',f'<title>{escape(args.name)} · {end.year} · '))
(folder/'data.js').write_text('const profile = '+json.dumps(profile,indent=2,allow_nan=False)+';\n')
print(stats)
