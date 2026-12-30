"""Rebuild the illustrative jar GLB from the user-supplied front photograph.
Requires Python 3 and Pillow. No unseen label or nutrition data is invented."""
import io, json, math, struct, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]
source = Image.open(sys.argv[1]).convert('RGB')
# Coordinate mapping based on the square front photo. The original is retained in the poster.
photo = source.resize((900,900),Image.Resampling.LANCZOS)
poster = source.copy()
poster.thumbnail((700,700), Image.Resampling.LANCZOS)
poster.save(root/'assets/nutrabio-whey.jpg', quality=88, optimize=True)
# The visible half of the cylindrical label is mapped using the projected front photograph.
# Outside the photographed arc: neutral charcoal, explicitly marked as a demo.
w,h=1024,512
label=Image.new('RGB',(w,h),(20,21,25))
for x in range(w):
    theta=(x/(w-1)-.5)*2*math.pi
    if abs(theta)<=1.38:
        px=round(448+278*math.sin(theta))
        column=photo.crop((px,257,px+1,765)).resize((1,h),Image.Resampling.BICUBIC)
        label.paste(column,(x,0))
draw=ImageDraw.Draw(label)
font=ImageFont.truetype('DejaVuSans-Bold.ttf',17)
small=ImageFont.truetype('DejaVuSans.ttf',12)
# Wrap the back copy across seam by drawing it on temporary canvas, then split.
back=Image.new('RGB',(w,h),(20,21,25))
d=ImageDraw.Draw(back)
d.line((265,100,759,100),fill=(117,38,56),width=3)
d.text((512,230),'GYMFLOW · 3D DEMO',fill=(235,235,240),font=font,anchor='mm')
d.text((512,263),'BACK LABEL NOT PROVIDED',fill=(159,159,169),font=small,anchor='mm')
d.line((265,400,759,400),fill=(117,38,56),width=3)
label.paste(back.crop((512,0,772,h)),(0,0))
label.paste(back.crop((252,0,512,h)),(w-260,0))
# Restore front-facing label arc because the back patch may slightly overlap its edges.
for x in range(w):
    theta=(x/(w-1)-.5)*2*math.pi
    if abs(theta)<=1.38:
        px=round(448+278*math.sin(theta))
        label.paste(photo.crop((px,257,px+1,765)).resize((1,h),Image.Resampling.BICUBIC),(x,0))
encoded=io.BytesIO()
label.save(encoded,format='JPEG',quality=88,optimize=True)
buf=bytearray(); views=[]; access=[]
def append(data, target=None):
    while len(buf)%4:buf.append(0)
    offset=len(buf);buf.extend(data)
    view={'buffer':0,'byteOffset':offset,'byteLength':len(data)}
    if target:view['target']=target
    views.append(view)
    return len(views)-1
def floats(data,kind):
    vec=len(data[0]); flat=[n for row in data for n in row]
    index=append(struct.pack('<%sf'%len(flat),*flat),34962)
    a={'bufferView':index,'componentType':5126,'count':len(data),'type':kind}
    if kind=='VEC3':a.update(min=[min(row[i] for row in data) for i in range(vec)],max=[max(row[i] for row in data) for i in range(vec)])
    access.append(a);return len(access)-1
def indices(data):
    i=append(struct.pack('<%sH'%len(data),*data),34963)
    access.append({'bufferView':i,'componentType':5123,'count':len(data),'type':'SCALAR'})
    return len(access)-1
def lathe(profile,material,segments=64):
    positions=[];normals=[];uv=[];idx=[]
    for j,(y,r) in enumerate(profile):
        prev=profile[max(0,j-1)];nxt=profile[min(len(profile)-1,j+1)]
        dy=nxt[0]-prev[0]; dr=nxt[1]-prev[1];mag=math.hypot(dy,dr)
        for i in range(segments+1):
            u=i/segments; theta=(u-.5)*2*math.pi
            sn,cs=math.sin(theta),math.cos(theta)
            positions.append((r*sn,y,r*cs))
            normals.append((dy/mag*sn,-dr/mag,dy/mag*cs))
            uv.append((u,1-(y-profile[0][0])/(profile[-1][0]-profile[0][0])))
    for j in range(len(profile)-1):
        for i in range(segments):
            a=j*(segments+1)+i;b=a+1;c=a+segments+1;d=c+1
            idx.extend((a,b,c,b,d,c))
    return {'attributes':{'POSITION':floats(positions,'VEC3'),'NORMAL':floats(normals,'VEC3'),'TEXCOORD_0':floats(uv,'VEC2')},'indices':indices(idx),'material':material}
# Dimensions approximate the photographed container. Three individual lathed meshes.
body=[(-.73,0),(-.73,.38),(-.726,.44),(-.70,.48),(-.66,.499),(-.60,.50),(-.56,.50),(.36,.50),(.40,.504),(.45,.50),(.49,.475),(.53,.42),(.56,.35),(.58,.31),(.60,.305),(.61,0)]
cap=[(.57,0),(.57,.30),(.58,.322),(.60,.324),(.612,.31),(.627,.32),(.645,.322),(.75,.322),(.765,.311),(.77,.27),(.77,0)]
wrap=[(-.575,.501),(.37,.501)]
prims=[lathe(body,0),lathe(cap,1),lathe(wrap,2)]
image=append(encoded.getvalue())
while len(buf)%4:buf.append(0)
gltf={'asset':{'version':'2.0','generator':'GymFlow illustrative jar'},
      'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':'NutraBio jar · illustrative model'}],
      'meshes':[{'primitives':prims}], 'buffers':[{'byteLength':len(buf)}], 'bufferViews':views,'accessors':access,
      'materials':[{'name':'Black polymer','pbrMetallicRoughness':{'baseColorFactor':[.022,.024,.03,1],'metallicFactor':.12,'roughnessFactor':.27}},
       {'name':'Black cap','pbrMetallicRoughness':{'baseColorFactor':[.025,.027,.032,1],'metallicFactor':.12,'roughnessFactor':.26}},
       {'name':'Photographed label','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.75}}],
      'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':33071}],
      'textures':[{'sampler':0,'source':0}], 'images':[{'bufferView':image,'mimeType':'image/jpeg'}]}
j=json.dumps(gltf,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
output=struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(buf))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf
(root/'public/showcase/nutrabio-whey.glb').write_bytes(output)
print('GLB',len(output),'B; photo', (root/'assets/nutrabio-whey.jpg').stat().st_size,'B')
