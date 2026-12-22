"""Insert worked-example boxes at the end of a section's opening text.
Usage: python3 book/addworked.py <chapter.Rmd> <inserts.py>
inserts.py defines W = {"heading text (exact, without #)": "markdown", ...}"""
import sys, re
rmd, spec = sys.argv[1], sys.argv[2]
ns = {}; exec(open(spec).read(), ns); W = ns['W']
lines = open(rmd).read().split('\n')
heads = []; fence = False
for i, l in enumerate(lines):
    if l.startswith('```'): fence = not fence
    if not fence and re.match(r'^#{2,4} ', l): heads.append(i)
heads.append(len(lines))
out = list(lines); offset = 0; done = set()
for k, h in enumerate(heads[:-1]):
    title = re.sub(r'^#+ ', '', lines[h]).strip()
    key = title if title in W else title.split(':')[0]
    if key in W and key not in done:
        end = heads[k + 1]
        while end - 1 > h and lines[end - 1].strip() == '': end -= 1
        block = ['', '::: {.box .worked}', W[key].strip(), ':::']
        out[end + offset:end + offset] = block; offset += len(block); done.add(key)
missing = set(W) - done
if missing: sys.exit('NOT FOUND: ' + ' | '.join(missing))
if any('{.box .worked}' in l for l in lines): sys.exit('already has worked examples')
open(rmd, 'w').write('\n'.join(out)); print('inserted', len(done))
