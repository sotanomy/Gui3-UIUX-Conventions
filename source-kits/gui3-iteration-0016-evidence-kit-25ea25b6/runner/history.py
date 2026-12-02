"""Collect GUI3 Control outputs and render the next iteration's history. Python 3.10+."""
import argparse, datetime as dt, hashlib, html, json, os, re, sys
from collections import deque
from pathlib import Path
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen

ROOT='1bobiyPLX3F7b463e0b8hxltrBCM5hYi9'
FOLDER='application/vnd.google-apps.folder'
def stamp():
    return dt.datetime.now(dt.timezone.utc).isoformat()
def load(p):
    return json.loads(Path(p).read_text(encoding='utf-8'))
def dump(p,obj):
    p=Path(p);tmp=p.with_suffix(p.suffix+'.tmp')
    tmp.write_text(json.dumps(obj,indent=2,ensure_ascii=False)+'\n',encoding='utf-8');tmp.replace(p)
def slot_for(name):
    m=re.search(r'Executor\s+(0[1-4])\b|^(0[1-4])\s*[·—-]',name,re.I)
    return (m.group(1) or m.group(2)) if m else None
def role(f):
    n=f['name']
    if f['kind']=='folder': return 'folder'
    if f['depth']==1: return 'plan'
    if 'Work-Order' in n or re.search(r'(?:\bprompt\b|\bassignment\b)',n,re.I) and (f['depth']==3 or 'assignment and handoff' in n.lower()):return 'assignment / instructions'
    if re.search(r'(?:Executor [0-9]{2}\s*[·—-]\s*(?:Gemini|GPT|(?:Claude )?Opus)|^Iteration [0-9]+ +— Executor [0-9]+ +— (?:Freeze|Verify|Reconcile|Capture))',n,re.I):return 'assignment / instructions'
    if f['depth']==2 and re.search(r'Prompts|Start-Kit|Design-Review|START-HERE|Offline-Preview',n,re.I):return 'planner input'
    if re.search(r'\.png$|\.webp$|\.svg$',n,re.I):return 'visual artifact'
    if re.search(r'verdict|decision|hold|reconciliation|readback|acceptance|rehearsal|provenance|status',n,re.I):return 'decision / evidence'
    if re.search(r'handoff|receipt|preflight|matrix|evidence|report|result|replay|sha256|\.log$',n,re.I):return 'handoff / evidence'
    return 'filed artifact'
def drive_json(token,endpoint,params):
    req=Request('https://www.googleapis.com/drive/v3/'+endpoint+'?'+urlencode(params),
                headers={'Authorization':'Bearer '+token})
    with urlopen(req,timeout=60) as r:return json.load(r)
def normalize(f,parent,it,slot,depth):
    k='folder' if f['mimeType']==FOLDER else 'file'
    url=f.get('webViewLink') or ('https://drive.google.com/drive/folders/' if k=='folder' else 'https://drive.google.com/open?id=')+f['id']
    return {'id':f['id'],'parent':parent,'iteration':it,'slot':slot,'name':f['name'],'url':url,'mime':f['mimeType'],
            'size':int(f['size']) if 'size' in f else None,'modified':f.get('modifiedTime'),'kind':k,'depth':depth}
def scan(args):
    token=os.environ.get('GUI3_DRIVE_READ_TOKEN')
    if not token:raise ValueError('Use the connected Drive listing instructions in START-HERE.md, or supply a locally held read-only Drive credential.')
    rows=[];visited=set();q=deque([(args.root,None,None,0)])
    fields='id,name,mimeType,size,modifiedTime,webViewLink'
    while q:
        fid,it,slot,depth=q.popleft()
        if fid in visited:continue
        visited.add(fid);page=None
        while True:
            opts={'q':"'"+fid+"' in parents and trashed=false",'fields':f'nextPageToken,incompleteSearch,files({fields})','pageSize':1000,'supportsAllDrives':'true','includeItemsFromAllDrives':'true'}
            if page:opts['pageToken']=page
            batch=drive_json(token,'files',opts)
            if batch.get('incompleteSearch'):raise ValueError('Incomplete Drive search for '+fid)
            for f in batch['files']:
                if depth==0:
                    match=re.search(r'\bIteration (\d{4})\b',f['name'],re.I)
                    if not match or not (f['mimeType']==FOLDER or f['name'].startswith('GUI3 Execution Plan')):continue
                    item_it=match.group(1)
                else:item_it=it
                item_slot=slot or (slot_for(f['name']) if depth==1 and f['mimeType']==FOLDER else None)
                row=normalize(f,fid,item_it,item_slot,depth+1);rows.append(row)
                if row['kind']=='folder':q.append((row['id'],item_it,item_slot,depth+1))
            page=batch.get('nextPageToken')
            if not page:break
    external=[]
    if args.previous:
        index=load(args.previous)
        ids={f['id'] for f in rows}
        for fid in sorted({s['id'] for ds in index['reviews'].values() for d in ds for s in d['sources']}-ids):
            raw=drive_json(token,'files/'+quote(fid,safe=''),{'fields':fields,'supportsAllDrives':'true'})
            external.append(normalize(raw,None,None,None,0))
    dump(args.out,{'schema':1,'observedAt':stamp(),'root':args.root,'folderReads':len(visited),'unread':[],'files':rows,'externalSources':external})
def signature(r):
    return (r.get('modified'),r.get('size'),r.get('parent'),r.get('name'))
def meaningful(row):
    return row['kind']=='file' and row.get('role',role(row)) not in {'plan','assignment / instructions','planner input'}
def build(snapshot,reviews,previous=None):
    if snapshot.get('unread'):raise ValueError('Incomplete folder inventory; retain prior published snapshot')
    files=snapshot['files']
    allids={f['id'] for f in files}
    if len(files)!=len(allids):raise ValueError('Duplicate Drive identity in the inventory')
    if any(f['parent']!=snapshot['root'] and f['parent'] not in allids for f in files):raise ValueError('A parent folder is missing')
    files=[{**f,'role':role(f)} for f in files]
    now={f['id']:f for f in files}
    for f in snapshot.get('externalSources',[]):now.setdefault(f['id'],f)
    old={f['id']:f for f in (previous or {}).get('files',[])}
    changed=[]
    if previous:
        if snapshot['root']!=previous['root']:raise ValueError('Control roots differ')
        for fid in sorted(set(old)|{f['id'] for f in files}):
            a,b=old.get(fid),now.get(fid)
            if b and not b.get('iteration'):b=None
            if not a or not b or signature(a)!=signature(b):
                row=b or a;changed.append({'change':'added' if not a else 'removed' if not b else 'updated',
                     'id':fid,'iteration':row['iteration'],'slot':row['slot'],'name':row['name'],'substantive':meaningful(row)})
    tombstones={f['id']:f for f in (previous or {}).get('missingFiles',[]) if f['id'] not in now}
    for fid in old.keys()-{f['id'] for f in files}:
        tombstones[fid]={**old[fid],'firstMissingAt':snapshot['observedAt']}
    prior_records={r['iteration']:r for r in (previous or {}).get('iterations',[])}
    prior_gates={g['key']:g for rec in (previous or {}).get('iterations',[]) for g in rec['decisions']}
    records=[];slots=[]
    for it in sorted({f['iteration'] for f in files if f['iteration']} | set(prior_records)):
        group=[f for f in files if f['iteration']==it]
        plans=[f for f in group if f['depth']==1 and f['kind']=='file']
        folders=[f for f in group if f['depth']==1 and f['kind']=='folder']
        if len(plans)>1 or len(folders)>1:raise ValueError('Ambiguous plan or workspace for '+it)
        prior=prior_records.get(it,{})
        workspace=folders[0]['url'] if folders else prior.get('workspace')
        plan=plans[0]['url'] if plans else prior.get('plan')
        objective=(folders[0]['name'].split(it,1)[-1].strip(' —') if folders else prior.get('objective') or 'Awaiting workspace')
        location='CURRENT' if plans and folders else 'MISSING_PLAN_OR_WORKSPACE'
        owned=[f for f in group if f['kind']=='folder' and f['depth']==2 and f['slot']]
        if len(owned)!=len({f['slot'] for f in owned}):raise ValueError('Duplicate slot folder in '+it)
        for f in sorted(owned,key=lambda a:a['slot']):
            entries=[e for e in group if e['slot']==f['slot'] and e['kind']=='file']
            outputs=[e['id'] for e in entries if meaningful(e)]
            slots.append({'iteration':it,'slot':f['slot'],'folderId':f['id'],'url':f['url'],'delivery':'FILES_PRESENT' if outputs else 'ASSIGNMENT_ONLY' if entries else 'EMPTY','outputIds':outputs,'instructionIds':[e['id'] for e in entries if e['id'] not in outputs]})
        gates=[]
        for d in reviews.get(it,[]):
            stale=[s['id'] for s in d['sources'] if s['id'] not in now or s.get('modified') and now[s['id']].get('modified')!=s['modified']]
            ack={s['id'] for s in d['sources']} | set(d.get('reviewedOutputIds',[]))
            carry=prior_gates.get(d['key'],{}).get('newOutputIds',[])
            new=sorted(({c['id'] for c in changed if c['iteration']==it and c['substantive']} | set(carry)) - ack)
            gates.append({**d,'freshness':'RECHECK_SOURCE' if stale else 'REVIEW_NEW_OUTPUT' if new else 'RECORDED','changedSourceIds':stale,'newOutputIds':new})
        records.append({'iteration':it,'workspace':workspace,'plan':plan,'objective':objective,'location':location,'assignedSlots':len(owned),'fileCount':sum(x['kind']=='file' for x in group),'decisions':gates,'reviewStatus':'REVIEW_REQUIRED' if location!='CURRENT' or not gates or any(g['freshness']!='RECORDED' for g in gates) else 'RECORDED'})
    return {'schema':'gui3.iteration-history/v1','observedAt':snapshot['observedAt'],'root':snapshot['root'],'scope':'Numbered Control workspaces, their plans and recursively listed Drive files, with cited external owner decisions. ZIP members are represented by the archive.',
            'missingFiles':list(tombstones.values()),'folderReads':snapshot['folderReads'],'iterations':records,'slots':slots,'reviews':reviews,'files':files,'externalSources':snapshot.get('externalSources',[]),'changesSincePrevious':changed}
def render(data,output):
    template=Path(__file__).with_name('history-template.html').read_text(encoding='utf-8')
    output.write_text(template.replace('__HISTORY__',json.dumps(data,ensure_ascii=False).replace('<','\\u003c')),encoding='utf-8')
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);sub=p.add_subparsers(dest='action',required=True)
    sc=sub.add_parser('scan');sc.add_argument('--root',default=ROOT);sc.add_argument('--previous',type=Path);sc.add_argument('--out',type=Path,required=True)
    b=sub.add_parser('build');b.add_argument('inventory',type=Path);b.add_argument('--reviews',type=Path);b.add_argument('--previous',type=Path);b.add_argument('--json',type=Path,required=True);b.add_argument('--html',type=Path,required=True)
    ns=p.parse_args()
    try:
        if ns.action=='scan':scan(ns)
        else:
            previous=load(ns.previous) if ns.previous else None
            review=load(ns.reviews) if ns.reviews else (previous or {}).get('reviews',{})
            data=build(load(ns.inventory),review,previous)
            render(data,ns.html);dump(ns.json,data)
            print(len(data['iterations']),'iterations,',len(data['slots']),'assigned slots,',sum(f['kind']=='file' for f in data['files']),'files,',len(data['changesSincePrevious']),'changes.')
    except (OSError,ValueError,KeyError) as err:print(str(err),file=sys.stderr);sys.exit(2)
