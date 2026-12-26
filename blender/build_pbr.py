"""Procedural physically motivated seamless materials inspired by the footage colors.
No external image or raw footage used. Generates albedo, normal, roughness maps."""
from pathlib import Path
import numpy as np
import zlib,struct
p=Path(__file__).resolve().parent.parent/'assets'/'pbr'
N=1024
def png(path,array):
    arr=np.clip(array*255+.5,0,255).astype(np.uint8)
    if arr.ndim==2:arr=np.repeat(arr[:,:,None],3,axis=2)
    def chunk(t,d):return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    raw=b''.join(b'\x00'+row.tobytes() for row in arr)
    data=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>2I5B',N,N,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(raw,6))+chunk(b'IEND',b'')
    path.write_bytes(data)
def smooth(x):return x*x*(3-2*x)
def field(g, f, seed):
    rng=np.random.default_rng(seed);grid=rng.random((f,f),dtype=np.float32)
    t=np.arange(g,dtype=np.float32)*f/g;i=np.floor(t).astype(int);s=smooth(t-i)
    j=(i+1)%f
    return (grid[i[:,None],i[None,:]]*(1-s[:,None])*(1-s[None,:])+grid[j[:,None],i[None,:]]*s[:,None]*(1-s[None,:])+grid[i[:,None],j[None,:]]*(1-s[:,None])*s[None,:]+grid[j[:,None],j[None,:]]*s[:,None]*s[None,:])
def fbm(seed, freqs, amps):
    return sum(a*field(N,f,seed+i*7) for i,(a,f) in enumerate(zip(amps,freqs)))/sum(amps)
def lerp(a,b,v):return np.array(a)[None,None,:]*(1-v[:,:,None])+np.array(b)[None,None,:]*v[:,:,None]
def run(name,seed,deck=False):
    coarse=fbm(seed,[5,11,23,47],[.45,.27,.16,.12])
    fine=fbm(seed+71,[18,43,97,211],[.3,.26,.25,.19])
    grains=np.random.default_rng(seed+902).random((N,N),dtype=np.float32)
    pits=np.maximum(0,(.31-fine)*4)**1.5
    rust=smooth(np.clip((coarse-.47)*5,0,1))
    incrust=smooth(np.clip((fine-.57)*7,0,1))*smooth(np.clip((coarse-.22)*2,0,1))
    if deck:
       color=lerp([.22,.28,.27],[.38,.39,.33],rust)
       color=color*(1-incrust[:,:,None]*.32)+np.array([.52,.50,.40])[None,None,:]*incrust[:,:,None]*.32
       height=.38*coarse+.44*fine-.20*pits+.11*grains+.07*incrust
    else:
       color=lerp([.12,.19,.19],[.37,.27,.18],rust)
       color=color*(1-incrust[:,:,None]*.60)+np.array([.36,.40,.30])[None,None,:]*incrust[:,:,None]*.6
       height=.28*coarse+.38*fine-.30*pits+.09*grains+.21*incrust
    color*=np.clip(.72+.58*fine-.30*pits+.12*(grains-.5),.4,1.25)[:,:,None]
    # Derivatives wrap at tile edges. A standard tangent-space normal map.
    dx=(np.roll(height,-1,1)-np.roll(height,1,1))*3.5;dy=(np.roll(height,-1,0)-np.roll(height,1,0))*3.5
    normal=np.stack([-dx,dy,np.ones_like(dx)],axis=-1);normal/=np.linalg.norm(normal,axis=-1,keepdims=True)
    rough=np.clip(.77+.16*incrust+.09*grains,.65,1.0)
    png(p/(name+'-albedo.png'),color);png(p/(name+'-normal.png'),normal*.5+.5);png(p/(name+'-roughness.png'),rough)
run('steel',31);run('deck',527,True)
print('Generated seamless PBR texture maps at',p)
