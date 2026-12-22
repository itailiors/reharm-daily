"""Writes src/whats-playing/bank.ts from bank.json. Keeps the type block at the top of the current file."""
import json,re,sys
P='../../src/whats-playing/bank.ts'
SHOWN={'Flute (VSCO)':'Flute','Harpsichord, lute stop':'Harpsichord'}
def main(src='bank.json',out=P):
    head=open(P).read().split("  { id: '")[0]; o=[head]
    for g in json.load(open(src)):
        names=[SHOWN.get(i,i) for i in g['ins']]
        if g['id']=='keys': names=[n.replace('Upright piano','Piano') for n in names]
        o.append(f"  {{ id: '{g['id']}', names: {json.dumps(names)}, phrase: {json.dumps(g['ph'])}, notes: [\n")
        for n in g['notes']:
            o.append(f"    {{ gap: {json.dumps(n['gap'])}, clips: [\n")
            for s in n['s']: o.append(f"      {{ mid: {s['m']}, full: {s['f']}, a: {s['a']}, b: {s['b']}, wave: '{s['pk']}' }},\n")
            o.append('    ] },\n')
        o.append('  ] },\n')
    open(out,'w').write(''.join(o)+'];\n')
main(*sys.argv[1:])
