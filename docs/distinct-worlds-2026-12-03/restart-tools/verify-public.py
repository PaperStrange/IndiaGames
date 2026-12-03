import argparse,concurrent.futures,datetime,hashlib,json,pathlib,subprocess,urllib.parse
p=argparse.ArgumentParser();p.add_argument('--commit',required=True);p.add_argument('--output',required=True);a=p.parse_args()
R=pathlib.Path('/workspace/IndiaGames');O=pathlib.Path(a.output);O.mkdir(parents=True,exist_ok=False)
BASE='2f6a8ef75c1c807e3f75e8b865a3286d8e7fbe04'
def git(*args):return subprocess.check_output(['git',*args],cwd=R)
def blob(ref,name):return git('show',ref+':'+name)
def sha(b):return hashlib.sha256(b).hexdigest()
commit=git('rev-parse',a.commit+'^{commit}').decode().strip();assert len(commit)==40
changed=git('diff','--name-only',BASE,commit).decode().splitlines()
oldfiles=git('ls-tree','-r','--name-only',BASE,'--','development','release-candidates','design-studies/ui-art-2026-12-03','data/releases.json').decode().splitlines()
for name in oldfiles:assert blob(BASE,name)==blob(commit,name),('historical changed',name)
m=json.loads(blob(commit,'data/source-manifest.json'));studies=json.loads(blob(commit,'docs/distinct-worlds-2026-12-03/studies.json'))['studies']
files=set(changed)|{'index.html','app.js','styles.css','data/source-manifest.json','data/tasks.json','data/hub-presentation.json','data/releases.json'}
for s in m['sources']:
 for name,h in s['development_build_files'].items():
  target=s['development_preview_path']+name;assert sha(blob(commit,target))==h
  files.add(target)
for s in studies:
 for name,h in s['files'].items():assert sha(blob(commit,s['publication_path']+name))==h
entries=[{'kind':'file','path':f,'expected_file':f} for f in sorted(files)]
entries.append({'kind':'root','path':'','expected_file':'index.html'})
for s in m['sources']:
 entries.append({'kind':'game_entry','path':s['development_preview_path']+s.get('development_preview_query',''),'expected_file':s['development_preview_path']+'index.html'})
bell=next(s for s in m['sources'] if s['lane']=='bell')['development_preview_path']
entries.append({'kind':'original_entry','path':bell+'?mode=original','expected_file':bell+'index.html'})
for s in studies:
 for story in s['stories']:
  entries.append({'kind':'study_entry','path':s['publication_path']+'?step=4&lang=en'+('' if story=='default' else '&story='+story),'expected_file':s['publication_path']+'index.html'})
entries.append({'kind':'gallery','path':'design-studies/visual-identity-2026-12-03/','expected_file':'design-studies/visual-identity-2026-12-03/index.html'})
mime={'.html':['text/html'],'.css':['text/css'],'.js':['application/javascript','text/javascript'],'.svg':['image/svg+xml'],'.png':['image/png'],'.json':['application/json']}
base='https://paperstrange.github.io/IndiaGames/'
for e in entries:
 b=blob(commit,e['expected_file']);e.update(expected_bytes=len(b),expected_sha256=sha(b),allowed_mime=mime.get(pathlib.Path(e['expected_file']).suffix,[]))
(O/'responses').mkdir()
def verify(pair):
 i,e=pair;e=dict(e);target=O/'responses'/f'{i:03}.bin'
 url=base+urllib.parse.quote(e['path'],safe='/?=&')
 result=subprocess.run(['curl','--fail-with-body','--silent','--show-error','--location','--max-time','45','--output',str(target),'--write-out','%{http_code}\n%{content_type}\n%{url_effective}',url],capture_output=True,text=True)
 fields=result.stdout.splitlines();e.update(url=url,exit_code=result.returncode,http_status=fields[0] if fields else '',content_type=fields[1].split(';')[0].strip() if len(fields)>1 else '',error=result.stderr.strip())
 b=target.read_bytes() if target.exists() else b'';e.update(actual_bytes=len(b),actual_sha256=sha(b));e['pass']=result.returncode==0 and e['http_status']=='200' and e['actual_sha256']==e['expected_sha256'] and e['actual_bytes']==e['expected_bytes'] and (not e['allowed_mime'] or e['content_type'] in e['allowed_mime']);return e
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:rows=list(pool.map(verify,enumerate(entries)))
report={'method':'Normal-TLS public curl readback against immutable main Git bytes; not browser gameplay, human evidence or physical-device approval. No certificate bypass.','main_commit':commit,'baseline':BASE,'observed_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'historical_files_unchanged':len(oldfiles),'status':'pass' if all(r['pass'] for r in rows) else 'fail','requests':rows}
(O/'report.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({k:report[k] for k in ('status','main_commit','historical_files_unchanged')}));print(json.dumps({'requests':len(rows),'passed':sum(r['pass'] for r in rows),'failed':[r['path'] for r in rows if not r['pass']]}))
raise SystemExit(0 if report['status']=='pass' else 1)
