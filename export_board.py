"""Extract the HP-MAIN-R1 external layers and verify against the EasyEDA board."""
import json, pathlib, re, sys, zipfile

project, gerber = map(zipfile.ZipFile, sys.argv[1:])
records = project.read(next(n for n in project.namelist() if n.endswith('.epru')))
pcb = False
depth = 0
holes = []
for line in records.decode().splitlines():
    header, body = line.split('||', 1)
    kind = json.loads(header)['type']
    value = json.loads(body.rstrip('|') or '{}')
    if kind == 'DOCHEAD':
        pcb = value['docType'] == 'PCB'
    elif pcb and kind == 'LAYER_PHYS':
        depth += value['thickness'] * .0254
    elif pcb and kind == 'VIA':
        holes.append([value[k]*.0254 for k in ('centerX','centerY','holeDiameter')])
    elif pcb and kind == 'POLY' and value['layerId']==11:
        outline = value['path']

def read(extension):
    name = next(n for n in gerber.namelist() if n.endswith('.'+extension))
    return gerber.read(name).decode()

drill = read('DRL')
diameter = float(re.search(r'T01C([.0-9]+)', drill)[1])
vias = [[float(x),float(y),diameter] for x,y in re.findall(r'X([.0-9]+)Y([.0-9]+)', drill)]
assert len(vias)==len(holes)==181
assert all(any(max(abs(i-j) for i,j in zip(a,b))<.001 for b in holes) for a in vias)
w,h = [int(x)/1e5 for x in re.findall(r'G01X([1-9]\d*)Y([1-9]\d*)',read('GKO'))[0]]
assert abs(outline[5]*.0254-w)<.001 and abs(outline[4]*.0254-h)<.001

def layer(ext):
    raw = read(ext)
    assert '%FSLAX45Y45*%' in raw and '%MOMM*%' in raw
    commands = []
    for line in raw.splitlines():
        if line.startswith(('%ADD','G54','G01','G02','G03','G36','G37')):
            commands.append(line)
        elif line and not line.startswith(('G04','%FS','%MO','%AMRoundRect','G75','M02')):
            raise ValueError(line)
    return commands

data = dict(width=w,height=h,depth=depth,vias=vias,
            layers=[[layer('G'+side+k) for k in 'LSO'] for side in 'TB'])
pathlib.Path('assets/board.js').write_text('const boardData='+json.dumps(data,separators=(',',':'))+';\n',encoding='utf8')
print(w,h,depth,len(vias))

