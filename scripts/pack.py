"""Publish only numeric display geometry from the local CAD cache."""
from pathlib import Path
import gzip
import struct
import numpy as np
import fast_simplification

def center(v):
    return (v.max(axis=0) + v.min(axis=0)) * 0.5

def pack():
    data = np.load('.work/assembly.npz')
    # Validate the assembly order before assigning semantic IDs.
    for index, key in {1:'5mm_main_board',2:'3mm_sec_board',16:'MN2806',80:'bat_board',
                       82:'MID-360_4_1',93:'D435i',100:'eBom-FreeParts'}.items():
        if key not in str(data['n'+str(index)]):
            raise ValueError(f'Check part {index}: expected {key}')
    origin = center(data['v1'])
    front = (center(data['v29']) + center(data['v46'])) / 2 - origin
    front[1] = 0
    front /= np.linalg.norm(front)
    up = np.array([0.,1.,0.])
    frame = np.array([np.cross(up, front), up, front]).T
    get = lambda i: (data[f'v{i}'] - origin) @ frame
    assert np.isclose(np.linalg.norm((center(get(29)) - center(get(63)))), 280, atol=.02)
    assert np.isclose(np.ptp(get(96)[:,2]), 153, atol=.02)
    # Only one motor and spacer are needed. The viewer instantiates their copies.
    keep = [0,1,2,3,16,17,18,19,20,21,80,81,82,83,84,89,90,93,94,95,100]
    raw = bytearray(b'DR01')
    for i in keep:
        v, f = get(i), data[f'f{i}'].astype(np.int32)
        if i in [16,17,18,19,20]:
            v -= center(get(4))*[1,0,1]
        if i == 21:
            v -= center(v)
        if i == 100:
            # Join coincident BREP boundaries before decimation to avoid open seams.
            v, ix = np.unique(np.round(v,3),axis=0,return_inverse=True)
            f = ix.reshape(-1)[f].astype(np.int32)
            v, f = fast_simplification.simplify(v, f, target_count=44000)
            n = np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
            n /= np.maximum(np.linalg.norm(n,axis=1)[:,None],1e-9)
            # Split normals on sharp corners.
            refs = [[] for _ in v]
            vertices = []
            indices = []
            for face,normal in zip(f,n):
                for old in face:
                    for key, prior in refs[old]:
                        if prior @ normal > .72:
                            break
                    else:
                        key = len(vertices)
                        vertices.append(v[old])
                        refs[old].append((key,normal))
                    indices.append(key)
            v, f = np.array(vertices), np.array(indices).reshape(-1,3)
        if len(v) >= 65536:
            raise ValueError('Index overflow')
        # 0.005 mm display grid, independent of CAD modelling tolerances.
        assert np.max(np.abs(v)) < 163.83
        raw.extend(struct.pack('<III', i, len(v), f.size))
        raw.extend(np.rint(v*200).astype('<i2').tobytes())
        raw.extend(f.astype('<u2').tobytes())
        print(f'{i:3} | {len(v):6} vertices | {len(f):6} faces')
    out = Path('assets/airframe.bin')
    out.parent.mkdir(exist_ok=True)
    out.write_bytes(gzip.compress(raw, compresslevel=9, mtime=0))
    print(out, out.stat().st_size, 'bytes')

if __name__ == '__main__':
    pack()
