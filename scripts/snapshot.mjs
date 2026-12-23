import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const root=path.resolve(process.argv[2]||'../reading-snapshots');
fs.mkdirSync(root,{recursive:true});
const dir=fs.mkdtempSync(path.join(root,new Date().toISOString().slice(0,10)+'-'));
const library=path.join(dir,'library');
execFileSync(process.execPath,['--import','./scripts/register-typescript.mjs','scripts/portable-library.mjs',library],{stdio:'inherit'});
execFileSync('python',['-c',`import sys,shutil,hashlib,json,pathlib
root=pathlib.Path(sys.argv[1])
z=shutil.make_archive(str(root/'reading'),'zip',root/'library')
target=root/'restore'
shutil.unpack_archive(z,target)
m=json.loads((target/'manifest.json').read_text(encoding='utf-8'))
if not m or not all(hashlib.sha256((target/k).read_bytes()).hexdigest()==v for k,v in m.items()): raise ValueError('Restore mismatch')
if not all((target/(a['slug']+'.html')).exists() for a in json.loads((target/'catalog.json').read_text(encoding='utf-8'))): raise ValueError('Missing article')
assert {p.relative_to(target).as_posix() for p in target.rglob('*') if p.is_file()}==set(m)|{'manifest.json'}
assert (target/'explore.html').exists() and len(list(target.glob('collection-*.html')))>=30
assert len(list((target/'markdown').glob('*.md')))==len(json.loads((target/'catalog.json').read_text(encoding='utf-8')))
assert all((target/k).read_bytes()==(root/'library'/k).read_bytes() for k in m)
print(json.dumps({'archive':z,'verified':len(m),'sha256':hashlib.sha256(pathlib.Path(z).read_bytes()).hexdigest()}))`,dir],{stdio:'inherit'});
