from pathlib import Path
import hashlib,json,subprocess
ROOT=Path('/workspace/IndiaGames'); PRIVATE=Path('/workspace/visual-identity-bell-2026-12-03')
STUDY='docs/gamejam/visual-identity-2026-12-03/'
PUBLIC='design-studies/visual-identity-2026-12-03/'
CONFIG=[('small-hours','small-hours','memorable','SH-31','2bee2304d27bad0daeb80bcb86582ad7ebbfdcfa'),('keepers-frame','vivid','vivid','KF-38','04980b79d400add08ba74c718bf700bbe46f39c9'),('toms-notebook','notebook','notebook','TN-19','1eb5c6a7e2fd9a7973983b8addd1bcea4682c961')]
def git(repo,*args):return subprocess.check_output(['git','-C',str(repo),*args])
def sha(b):return hashlib.sha256(b).hexdigest()
manifest=json.loads((ROOT/'data/source-manifest.json').read_text())
records=[]
for slug,folder,lane,task_id,base in CONFIG:
 repo=Path('/workspace/indiagames-worktrees')/folder
 head=git(repo,'rev-parse','HEAD').decode().strip()
 assert head!=base and not git(repo,'status','--porcelain').strip(), (slug,'not clean/committed')
 changes=git(repo,'diff','--name-only',base,head).decode().splitlines()
 assert changes and all(p.startswith(STUDY) for p in changes),(slug,changes)
 names=git(repo,'ls-tree','-r','--name-only',head,'--',STUDY).decode().splitlines()
 dest=ROOT/PUBLIC/slug
 # A repeat integration may refresh only this new, unpublished directory.
 existing={str(p.relative_to(dest)) for p in dest.rglob('*') if p.is_file()} if dest.exists() else set()
 expected={name.removeprefix(STUDY) for name in names}
 assert not existing-expected,(slug,'stale or unexpected destination files',existing-expected)
 files={};total=0
 for name in names:
  rel=name.removeprefix(STUDY);content=git(repo,'show',head+':'+name)
  target=dest/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(content)
  files[rel]=sha(content);total+=len(content)
 assert all(name in files for name in ('index.html','styles.css','board.js','README.md','ASSETS.json'))
 rec={'game':slug,'lane':lane,'kind':'scripted-design-study','source_commit':head,'source_path':STUDY,'runtime_unchanged_against':base,'source_readme':f'https://github.com/PaperStrange/IndiaGames/blob/{head}/{STUDY}README.md','publication_path':PUBLIC+slug+'/','directions':['identity'],'stories':['iona','mara'] if lane=='vivid' else ['default'],'states_per_story':6,'locales':['en','ja','zh-Hans'],'translation_status':'draft_unreviewed','human_validation':False,'files':files,'file_count':len(files),'bytes':total,'inventory_sha256':sha(json.dumps(files,sort_keys=True,separators=(',',':')).encode())}
 records.append(rec)
 source=next(s for s in manifest['sources'] if s['lane']==lane)
 source['reviewed_head']=head
 source['visual_identity_study']={k:rec[k] for k in ('kind','source_commit','source_path','publication_path','directions','stories','states_per_story','locales','translation_status','human_validation','inventory_sha256')}
 path=ROOT/f'docs/games/{slug}/tasks.json';tasks=json.loads(path.read_text());task=next(t for t in tasks if t['id']==task_id)
 assert task['status']=='active' and not task['completion_evidence']
 task['progress_summary']='Distinct material, value, silhouette and composition study delivered in a new immutable directory. Earlier A/B concepts remain available. Runtime adoption and fresh human comprehension/preference remain pending.'
 task['progress_evidence']=[rec['source_readme'],'https://github.com/PaperStrange/IndiaGames/tree/main/docs/distinct-worlds-2026-12-03']
 path.write_text(json.dumps(tasks,ensure_ascii=False,indent=2)+'\n')
(ROOT/'docs/distinct-worlds-2026-12-03/studies.json').write_text(json.dumps({'schema_version':1,'date_utc':'2026-12-03','main_base':'2f6a8ef75c1c807e3f75e8b865a3286d8e7fbe04','scope':'Three revised visual studies; Bell is separately published as an actual0.4.0 development game. No new human evidence.','studies':records},ensure_ascii=False,indent=2)+'\n')
manifest['coordination_branch']='design/distinct-worlds-bell-2026-12-03';manifest['coordination_base']='2f6a8ef75c1c807e3f75e8b865a3286d8e7fbe04';manifest['publication_branch']=manifest['coordination_branch']
manifest['visual_identity_iteration']={'date_utc':'2026-12-03','plan_document':'docs/distinct-worlds-2026-12-03/PLAN.md','status':'source_integrated_final_verification_pending','gallery_path':PUBLIC,'studies_catalog':'docs/distinct-worlds-2026-12-03/studies.json','study_games':['small-hours','keepers-frame','toms-notebook'],'playable_game':'thirteenth-bell','playable_version':'0.4.0','human_validation':False,'official_release':False}
(ROOT/'data/source-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'studies':[{k:r[k] for k in ('game','source_commit','bytes','file_count')} for r in records]},indent=2))
