"""Compare region captures in identical rendering profiles. Requires Pillow."""
import argparse, hashlib, itertools, json
from pathlib import Path
from PIL import Image, ImageChops

def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()

def read(directory):
    return json.loads((directory / 'regions.json').read_text())

def result(directory, row):
    name = row['file']
    if Path(name).name != name:
        raise ValueError('Image must be local to its manifest')
    p = directory / name
    if digest(p) != row['sha256']:
        raise ValueError('Image checksum differs from manifest: ' + name)
    with Image.open(p) as im:
        return im.convert('RGB')

def compare(reference_dir, actual_dir, output, profile, threshold):
    if not (0 <= threshold <= 100):
        raise ValueError('Threshold must be a percent from 0 through 100')
    output.mkdir(parents=True,exist_ok=True)
    plan=json.loads(profile.read_text())
    expected={'/'.join(map(str,x)) for x in itertools.product(plan['engines'],plan['widths'],plan['themes'],plan['regions'])}
    docs=[read(reference_dir),read(actual_dir)]
    maps=[]
    for d in docs:
        rows=d['captures']
        mapped={row['key']:row for row in rows}
        if len(mapped)!=len(rows) or set(mapped)!=expected:
            raise ValueError('Incomplete or duplicate region matrix; missing='+str(sorted(expected-set(mapped))[:8]))
        profile_ids=set(itertools.product(plan['engines'], plan['widths'], plan['themes']))
        run_ids=[(r.get('engine'),r.get('width'),r.get('theme')) for r in d['runs']]
        if set(run_ids)!=profile_ids or len(run_ids)!=len(profile_ids):
            raise ValueError('Incomplete or duplicate browser-profile run matrix')
        if any(r['status']!='PASS' or r.get('errors') or r.get('externalRequests') for r in d['runs']):
            raise ValueError('A browser journey did not pass')
        maps.append(mapped)
    if docs[0]['runtime']!=docs[1]['runtime']:
        raise ValueError('Rendering environment mismatch')
    results=[]
    for key in sorted(expected):
        ref,actual=[mapping[key] for mapping in maps]
        for row in (ref,actual):
            if row['status']!='CAPTURED' or '/'.join(map(str,[row['engine'],row['viewport'][0],row['theme'],row['region']]))!=key:
                raise ValueError('Capture profile or status disagrees with its key: '+key)
        for field in ['engine','engineVersion','dpr','theme','viewport','region','locator','caseId']:
            if ref[field]!=actual[field]: raise ValueError('Profile mismatch for '+key+' field '+field)
        if ref['sourceSha256']!=docs[0]['source']['sha256'] or actual['sourceSha256']!=docs[1]['source']['sha256']:
            raise ValueError('Input source binding is missing or inconsistent: '+key)
        left,right=result(reference_dir,ref),result(actual_dir,actual)
        size_changed=left.size!=right.size
        if size_changed:
            pair=(max(left.width,right.width),max(left.height,right.height))
            def pad(image):
                p=Image.new('RGB',pair,(255,0,255));p.paste(image);return p
            left,right=pad(left),pad(right)
        color_diff=ImageChops.difference(left,right)
        bands=color_diff.split()
        mask=ImageChops.lighter(ImageChops.lighter(bands[0],bands[1]),bands[2]).point(lambda n:255 if n else 0)
        changed=mask.histogram()[255]
        pct=100*changed/(left.width*left.height)
        visual='FAIL' if size_changed or pct>threshold else 'MATCH'
        diff=None
        if size_changed or changed:
            diff=actual['file'][:-4]+'-diff.png'
            highlight=Image.new('RGB',left.size,(210,0,100))
            Image.composite(highlight,actual_image_background(right),mask).save(output/diff)
        results.append({'key':key,'status':visual,'changedPixels':changed,'changedPercent':round(pct,5),
            'referenceSha256':ref['sha256'],'actualSha256':actual['sha256'],
            'reference':ref['file'],'actual':actual['file'],'diff':diff,'sizeChanged':size_changed})
    data={'kind':'pixel comparison','referenceSource':docs[0]['source'],'actualSource':docs[1]['source'],
          'thresholdPercent':threshold,'scope':'Same-profile visual comparison. No owner approval is implied.',
          'matched':sum(x['status']=='MATCH' for x in results),'count':len(results),'results':results}
    (output/'comparison.json').write_text(json.dumps(data,indent=2)+'\n')
    print(f"{data['matched']}/{len(results)} cropped images within {threshold}%")
    return int(data['matched']!=len(results))

def actual_image_background(img):
    return Image.blend(img,Image.new('RGB',img.size,'white'),0.55)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('reference',type=Path);p.add_argument('actual',type=Path);p.add_argument('out',type=Path)
    p.add_argument('--profile',type=Path,default=Path(__file__).with_name('required-regions.json'))
    p.add_argument('--threshold-percent',type=float,default=0)
    a=p.parse_args()
    try: code=compare(a.reference,a.actual,a.out,a.profile,a.threshold_percent)
    except (ValueError,KeyError,OSError) as e: print('Incomplete evidence:',e);code=2
    raise SystemExit(code)
