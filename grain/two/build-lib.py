# Copies the drawing and trait helpers out of ../index.html so both pages share one look.
# Run after changing them there: python3 build-lib.py
import re
L=open('../index.html').read().split('\n')
def block(start,end=None):
    i=next(k for k,l in enumerate(L) if l.startswith(start))
    if end is None: return L[i]
    j=next(k for k in range(i,len(L)) if L[k]==end); return '\n'.join(L[i:j+1])
out=['/* Made by build-lib.py from ../index.html. Edit there, not here. */']
out+=[block('const ORDER'),block('const COL'),block('const TINT'),block('const ARCH = {','};'),block('const MOD = {','};'),block('const FPOLE')]
out+=[block('const r1'),block('function hsh'),block('function mixHex','}'),block('const GLYPH = {','};'),block('function glyph','}'),block('function archColor'),block('function archTint'),block('function grainArt','}')]
F=block('const F = {','};'); names=re.findall(r'^\s*([NEOAC]\d): \["([^"]+)"',F,re.M); out.append('const FNAME = {'+', '.join(f'{k}: "{v}"' for k,v in names)+'};'); out.append('const FORDER = ORDER.flatMap(d => Object.keys(FNAME).filter(f => f[0] === d));')
out.append(block('const esc') if any(l.startswith('const esc') for l in L) else block('function esc'))
open('lib.js','w').write('\n'.join(out)+'\n'); print(len(names),'traits')
