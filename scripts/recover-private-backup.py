"""Decrypt a retained age artifact and verify recovery into a NEW private folder.

Requires Python >=3.12, Node >=22.13, the matching reviewed source, and age1.3.1.
Never restores to production. Never accepts archive-provided SQL or symlinks.
"""
import argparse,json,pathlib,subprocess
from private_archive import extract_archive

parser=argparse.ArgumentParser()
parser.add_argument('artifact',type=pathlib.Path)
parser.add_argument('identity',type=pathlib.Path)
parser.add_argument('directory',type=pathlib.Path)
parser.add_argument('--age',default='age')
args=parser.parse_args()
args.directory.mkdir(mode=0o700) # Refuse existing output, even when empty.
plain=args.directory/'decrypted.tar'
result=subprocess.run([args.age,'--decrypt','--identity',str(args.identity),'--output',str(plain),str(args.artifact)],capture_output=True)
if result.returncode: raise SystemExit('Decryption failed; original artifact retained unchanged.')
extract_archive(plain,args.directory)
snapshot=args.directory/'snapshot'
def verify(script,*arguments):
 result=subprocess.run(['node','--no-warnings',script,*map(str,arguments)],capture_output=True,text=True)
 try: report=json.loads(result.stdout)
 except (ValueError,TypeError): report={'verified':False,'failure':'verification-process-failed'}
 return result.returncode==0,report
database,db_report=verify('scripts/verify-private-backup.mjs',snapshot/'private-database-backup.json',args.directory/'recovered.sqlite')
objects,obj_report=verify('scripts/verify-private-objects.mjs',snapshot/'private-object-manifest.json',snapshot/'objects',snapshot/'checksums.json',snapshot/'private-database-backup.json')
report={'databasePassed':database,'objectsPassed':objects,'healthy':database and objects,'database':db_report,'objects':obj_report,'scope':'Decrypted off-host artifact; new local database and all downloaded objects. No production restore.'}
with (args.directory/'recovery-report.json').open('x',encoding='utf-8') as file: json.dump(report,file,indent=2)
print(json.dumps(report))
raise SystemExit(0 if report['healthy'] else 1)
