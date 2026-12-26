from pathlib import Path
import numpy as np
from PIL import Image
root=Path(__file__).resolve().parent.parent/'assets'/'pbr';root.mkdir(exist_ok=True)
n=1024;rng=np.random.default_rng(412);u,v=np.meshgrid(np.linspace(0,2*np.pi,n,endpoint=False),np.linspace(0,2*np.pi,n,endpoint=False))
# Seamless directional wave ripples, braided by overlapping currents, subtle grain.
bend=.73*np.sin(2*v+u)+.34*np.sin(5*v-2*u)
rip=.52*np.sin(22*u+3*v+bend)+.19*np.sin(48*u+9*v+bend*1.1)
low=.24*np.sin(3*u+2*v)+.19*np.sin(6*v-4*u)+.09*np.sin(11*u+17*v)
grain=rng.normal(0,.09,(n,n));height=.45+.14*rip+.05*low+.021*grain
albedo=(np.stack([.61+.04*rip+.07*low+grain*.09,.60+.026*rip+.061*low+grain*.075,.50+.025*rip+.054*low+grain*.07],axis=-1)*255).clip(0,255).astype('uint8')
dx=(np.roll(height,-1,1)-np.roll(height,1,1))*1.6;dy=(np.roll(height,-1,0)-np.roll(height,1,0))*1.6
nz=np.ones_like(dx);length=np.sqrt(dx*dx+dy*dy+nz*nz);normal=np.stack([-dx/length,-dy/length,nz/length],axis=-1)
Image.fromarray(albedo).save(root/'sand-albedo.png')
Image.fromarray(((normal*.5+.5)*255).astype('uint8')).save(root/'sand-normal.png')
Image.fromarray((np.clip(.88+.033*low+.035*grain,0,1)*255).astype('uint8')).save(root/'sand-roughness.png')
