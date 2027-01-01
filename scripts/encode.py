"""Encode seven web loops and a single silent, forward-only product reel."""
from pathlib import Path
import subprocess
import argparse
import time

parser=argparse.ArgumentParser()
parser.add_argument('--ffmpeg', default='ffmpeg')
parser.add_argument('--wait', action='store_true', help='Encode each shot as the renderer finishes it')
args=parser.parse_args()
source=Path('.work/film')
dest=Path('assets/film')
dest.mkdir(parents=True,exist_ok=True)
shots=['hero','depth','radar','compute','drive','flight','thrust']
def encode(*argv):
    subprocess.run([args.ffmpeg,'-v','error','-y',*map(str,argv)],check=True)
quality=['-an','-c:v','libx264','-threads','6','-preset','slow','-crf','20',
         '-g','48','-sc_threshold','0','-pix_fmt','yuv420p','-movflags','+faststart',
         '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709']
for name in shots:
    if args.wait:
        deadline=time.time()+480
        while not (source/(name+'_0095.png')).is_file() and time.time()<deadline:
            time.sleep(3)
    first=source/(name+'_0000.png')
    poster=dest/(name+'.webp')
    clip=dest/(name+'.mp4')
    encode('-i',first,'-c:v','libwebp','-quality','92',poster)
    encode('-framerate','24','-i',source/(name+'_%04d.png'),'-filter_complex',
           'scale=out_color_matrix=bt709,format=yuv420p,hqdn3d=1.2:1.0:2.5:1.8,split[forward][mirror];'
           '[mirror]reverse[back];[forward][back]concat=n=2:v=1:a=0',
           *quality,clip)
    print(clip,clip.stat().st_size,flush=True)
# Hard cuts between optical, mechanical, and compute details, then a wide reveal.
inputs=[]
for name in ['depth','radar','compute','flight','thrust','drive','hero']:
    inputs.extend(['-t','4','-i',dest/(name+'.mp4')])
encode(*inputs,'-filter_complex',
    '[0:v][1:v][2:v][3:v][4:v][5:v][6:v]concat=n=7:v=1:a=0,fade=in:0:11,fade=out:653:19',
    *quality,dest/'explorer.mp4')
