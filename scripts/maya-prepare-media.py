#!/usr/bin/env python3
"""Optimize only exact changed capture outputs and create a 3:4 poster."""
import argparse, json, re
from pathlib import Path
from PIL import Image

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--slug',required=True)
    p.add_argument('--meta',required=True)
    args=p.parse_args()
    assert re.fullmatch(r'[a-z0-9-]+',args.slug)
    directory=Path('assets/story')/args.slug
    meta=json.loads(Path(args.meta).read_text())
    assert meta['slug']==args.slug
    files={}
    for item in meta['images']:
        name=item['src'].split('/')[-1]
        assert re.fullmatch(r'[a-z0-9-]+-(390|1280)\.png',name)
        assert item['src']==f'/assets/story/{args.slug}/{name}'
        assert name not in files and item['checks']>0
        assert item['viewport'] in (390,1280) and name.endswith(f"-{item['viewport']}.png")
        files[name]=item
    assert {'input-390.png','input-1280.png','result-390.png','result-1280.png'} <= files.keys()
    total=0
    for name,item in files.items():
        fn=directory/name
        assert fn.is_file() and not fn.is_symlink()
        with Image.open(fn) as im:
            im.load()
            assert im.size==(item['width'],item['height'])
            im.save(fn,'PNG',optimize=True,compress_level=9)
        size=fn.stat().st_size
        assert size<=450*1024, f'{name} exceeds 450 KiB'
        total+=size
    with Image.open(directory/'result-390.png') as image:
        image=image.convert('RGBA')
        image.thumbnail((680,900),Image.Resampling.LANCZOS)
        canvas=Image.new('RGBA',(720,960),(20,42,50,255))
        canvas.paste(image,((720-image.width)//2,(960-image.height)//2),image)
        poster=directory/'poster-portrait.png'
        assert not poster.is_symlink()
        canvas.convert('RGB').save(poster,'PNG',optimize=True)
    size=poster.stat().st_size
    assert size<=250*1024 and total+size<=1800*1024,'Selected media budget exceeded'
    print('CAPTURE MEDIA PASS, selected screenshots and poster only:',total+size,'bytes')
if __name__=='__main__': main()
