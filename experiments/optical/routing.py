"""Derive unlabeled street engravings for the twelve answering markets.

Contains information licensed under the Open Government Licence – Canada.
https://open.canada.ca/en/open-government-licence-canada/
See the asset register for source editions. No network or address lookup.
Only street geometry, road class and the left/right community names are read.
"""

from argparse import ArgumentParser
import json
from math import cos, radians
from pathlib import Path
from sqlite3 import connect
from statistics import median
from struct import unpack_from
from zipfile import ZipFile
from shutil import copyfileobj

raw = Path('references/captures/encore/streets')
work = Path('cook/checkpoints/local/street')
work.mkdir(parents=True, exist_ok=True)

# The public page names and the National Road Network spellings differ.
# Lloydminster has segments on both sides of the provincial boundary.
provinces = {
    'bc': {'Kamloops':'kamloops','Fort St John':'fort-st-john',
           'Prince George':'prince-george','Vernon':'vernon'},
    'sk': {'Saskatoon':'saskatoon','Regina':'regina','Estevan':'estevan',
           'Swift Current':'swift-current','Kindersley':'kindersley',
           'Lloydminster':'lloydminster'},
    'ab': {'Edmonton':'edmonton','Lloydminster':'lloydminster'},
    'on': {'Town of Cobourg':'cobourg','Municipality of Port Hope':'cobourg'}
}
parser=ArgumentParser()
parser.add_argument('places',nargs='*')
args=parser.parse_args()
places=set(args.places or [key for items in provinces.values() for key in items.values()])

def geometry(blob):
    """Read the 2D lines in EPSG 4617 from the English NRN releases."""
    assert blob[:2]==b'GP' and blob[3]&1 and unpack_from('<i',blob,4)[0]==4617
    n=(0,4,6,6,8)[(blob[3]>>1)&7]
    pos=8+8*n
    endian,kind,count=unpack_from('<BII',blob,pos)
    if endian!=1 or kind!=2:
        raise ValueError('This illustration expects a little endian LineString')
    return [unpack_from('<dd',blob,pos+9+16*i) for i in range(count)]

def streets(id,names):
    filename=raw/(id+'-en.gpkg')
    if not filename.exists():
        with ZipFile(raw/(id+'.zip')) as archive:
            name=next(k for k in archive.namelist() if k.endswith('_en.gpkg'))
            with archive.open(name) as source, filename.open('wb') as output:
                copyfileobj(source,output)
    db=connect('file:'+filename.as_posix()+'?mode=ro&immutable=1',uri=True)
    table=db.execute("select table_name from gpkg_geometry_columns where table_name like '%ROADSEG'").fetchone()[0]
    assert table.replace('_','').isalnum()
    q=','.join(['?']*len(names))
    sql=f'select geom,ROADCLASS,L_PLACENAM,R_PLACENAM from "{table}" where L_PLACENAM in ({q}) or R_PLACENAM in ({q})'
    counts={}
    for geom,category,left,right in db.execute(sql,list(names)*2):
        if category in ['Alleyway / Lane','Service Lane','Resource / Recreation']:
            continue
        city=left if left in names else right
        counts[city]=counts.get(city,0)+1
        yield names[city],(category,geometry(geom))
    db.close()
    assert set(names)==set(counts), (id,counts)
    print(table,counts,flush=True)

rows={id:[] for id in places}
for province,items in provinces.items():
    selected={key:value for key,value in items.items() if value in places}
    if selected:
        for key,line in streets(province, selected):
            rows[key].append(line)

# Extents are for a circular decorative detail, in kilometres at its centre.
# They do not describe a service boundary or a customer location.
crops={
 'kamloops':(7.8,0,0),'vernon':(5.9,0,0),'prince-george':(7.8,0,0),'fort-st-john':(5,0,0),
 'edmonton':(12,0,-1.25),'lloydminster':(5.4,0,0),'regina':(10.2,0,0),'saskatoon':(10,0,0),
 'swift-current':(4.7,0,0),'estevan':(4.4,0,0),'kindersley':(2.75,-.15,.12),'cobourg':(21,4.6,0.4)
}
for name,data in rows.items():
    lng=median(pts[0][0] for _,pts in data)
    lat=median(pts[0][1] for _,pts in data)
    span,dx,dy=crops[name]
    east=111.32*cos(radians(lat))
    paths=[[] for _ in range(4)]
    for category,points in data:
        coords=[((x-lng)*east-dx,(y-lat)*111.2-dy) for x,y in points]
        if min(max(abs(x),abs(y)) for x,y in coords) > span*.82:
            continue
        if category in ['Freeway','Expressway / Highway','Arterial']:
            rank=3
        elif category=='Collector':
            rank=2
        elif category in ['Ramp','Local / Street','Local / Strata']:
            rank=1
        else:
            rank=0
        line='M'+' '.join('%.2f %.2f'%(1000+2000*x/span,1000-2000*y/span) for x,y in coords)
        paths[rank].append(line)
    (work/(name+'.json')).write_text(json.dumps([''.join(p) for p in paths]),encoding='ascii')
    print(name, 'detail', [len(p) for p in paths])
