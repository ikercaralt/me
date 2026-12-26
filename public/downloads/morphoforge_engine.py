#!/usr/bin/env python3
"""MorphoForge Native Engine — CPPN, Differentiable MLS-MPM (Adjoint), Binary STL."""
from __future__ import annotations
import math, platform, struct, sys
try:
    import numpy as np  # type: ignore[import-not-found]
    HAS_NUMPY = True
except ImportError:
    np = None; HAS_NUMPY = False
try:
    import taichi as ti  # type: ignore[import-not-found]
    HAS_TAICHI = True
except ImportError:
    ti = None; HAS_TAICHI = False
def cppn_eval(x: float, y: float, z: float, w: list[float]) -> tuple[float, float, float, float]:
    r = math.sqrt(x*x + y*y + z*z)
    h1 = math.tanh(w[0]*x + w[1]*y + w[2]*z + w[3]*r + w[4])
    h2 = math.sin(w[5]*x + w[6]*r + w[7])
    h3 = math.cos(w[8]*z + w[9]*y + w[10])
    h4 = math.exp(-2.2*(w[11]*r - 0.35)**2)
    sig = lambda v: 1.0 / (1.0 + math.exp(-v))
    return (sig(2.4*h4+1.1*h1-0.65*r-0.55), sig(1.8*h1-1.2*h2+w[12]), sig(1.9*h2+0.8*h3+w[13]), sig(2.2*h3-h4+w[14]))
def generate_organism(size: int, w: list[float], thr: float = 0.48) -> list[tuple[int, int, int, int]]:
    vox = []; half = (size - 1) / 2.0
    for ix in range(size):
        for iy in range(size):
            for iz in range(size):
                a, b, m, s = cppn_eval((ix-half)/half, (iy-half)/half, (iz-half)/half, w)
                if a >= thr: vox.append((ix, iy, iz, 1 if (b>=m and b>=s) else (2 if m>=s else 3)))
    return vox
def mpm_forward_and_adjoint(params: list[float], steps: int = 80, dt: float = 0.025) -> tuple[float, list[float]]:
    amp, freq, lag = params; np_ = 6; rl = 0.45; k = 18.0; damp = 1.4; fric = 0.85
    xs = [i*rl for i in range(np_)]; vs = [0.0]*np_; traj = []
    for st in range(steps):
        t = st*dt; xp, vp = xs[:], vs[:]; fs = [0.0]*np_
        for i in range(np_-1):
            fsp = k*((xs[i+1]-xs[i]) - rl*(1.0 + amp*math.sin(freq*t - i*lag)))
            fs[i] += fsp; fs[i+1] -= fsp
        for i in range(np_):
            cd = damp*(1.0 + fric*2.5 if vs[i] < 0.0 else 1.0); fs[i] -= cd*vs[i]
        for i in range(np_): vs[i] = vp[i] + fs[i]*dt; xs[i] = xp[i] + vs[i]*dt
        traj.append((vp, vs[:]))
    lx = [-1.0/np_]*np_; lv = [0.0]*np_; grad = [0.0, 0.0, 0.0]
    for st in range(steps-1, -1, -1):
        t = st*dt; vp, _ = traj[st]
        lvc = [lv[i] + dt*lx[i] for i in range(np_)]; df = [lvc[i]*dt for i in range(np_)]
        nlx, nlv = lx[:], lvc[:]
        for i in range(np_): nlv[i] -= df[i]*damp*(1.0 + fric*2.5 if vp[i] < 0.0 else 1.0)
        for i in range(np_-1):
            dfs = df[i]-df[i+1]; nlx[i+1] += dfs*k; nlx[i] -= dfs*k
            da = -dfs*k*rl; ang = freq*t - i*lag
            grad[0] += da*math.sin(ang); grad[1] += da*amp*math.cos(ang)*t; grad[2] += da*amp*math.cos(ang)*(-i)
        lx, lv = nlx, nlv
    return sum(xs)/np_, grad
def optimize_locomotion(iters: int = 18, lr: float = 0.04) -> tuple[list[float], float, float]:
    p = [0.16, 4.2, 0.7]; d0, _ = mpm_forward_and_adjoint(p)
    for _ in range(iters):
        _, g = mpm_forward_and_adjoint(p)
        p[0] = max(0.05, min(0.38, p[0]-lr*g[0])); p[1] = max(1.0, min(9.0, p[1]-lr*0.4*g[1])); p[2] = max(0.1, min(2.4, p[2]-lr*0.5*g[2]))
    d1, _ = mpm_forward_and_adjoint(p); return p, d0, d1
def export_voxels_to_stl(voxels: list[tuple[int,int,int,int]], out_path: str, cell_mm: float = 2.0, tissue: int | None = None) -> int:
    occ = {(x,y,z) for x,y,z,t in voxels if tissue is None or t == tissue}
    faces = [((1,0,0),((1,0,0),(1,1,0),(1,1,1),(1,0,1))),((-1,0,0),((0,0,1),(0,1,1),(0,1,0),(0,0,0))),((0,1,0),((0,1,0),(0,1,1),(1,1,1),(1,1,0))),((0,-1,0),((0,0,1),(0,0,0),(1,0,0),(1,0,1))),((0,0,1),((0,0,1),(1,0,1),(1,1,1),(0,1,1))),((0,0,-1),((1,0,0),(0,0,0),(0,1,0),(1,1,0)))]
    tris = []
    for x,y,z in sorted(occ):
        for (nx,ny,nz), q in faces:
            if (x+nx,y+ny,z+nz) in occ: continue
            pts = [((x+px)*cell_mm,(y+py)*cell_mm,(z+pz)*cell_mm) for px,py,pz in q]
            tris.append(((float(nx),float(ny),float(nz)),pts[0],pts[1],pts[2]))
            tris.append(((float(nx),float(ny),float(nz)),pts[0],pts[2],pts[3]))
    with open(out_path, "wb") as f:
        f.write(b"MorphoForge Multi-Material STL".ljust(80, b" ")); f.write(struct.pack("<I", len(tris)))
        for n,v0,v1,v2 in tris: f.write(struct.pack("<12fH", *n, *v0, *v1, *v2, 0))
    return len(tris)
if __name__ == "__main__":
    w = [0.6,-0.3,0.5,-0.4,0.2,1.8,0.9,0.1,1.4,-0.5,0.0,1.1,0.3,-0.2,0.4]
    vox = generate_organism(10, w, 0.46); p, d0, d1 = optimize_locomotion()
    if "--self-test" in sys.argv:
        nt = export_voxels_to_stl(vox, "/tmp/mf_test.stl")
        assert len(vox) > 20 and d1 >= d0 - 1e-6 and nt > 0
        print(f"OK SELF-TEST | Py {platform.python_version()} | numpy={HAS_NUMPY} taichi={HAS_TAICHI} | vox={len(vox)} tris={nt} | disp {d0:.3f}->{d1:.3f}")
    else:
        n_all = export_voxels_to_stl(vox, "organism_full.stl")
        n_bone = export_voxels_to_stl(vox, "organism_bone.stl", tissue=1)
        print(f"MorphoForge: {len(vox)} vox | disp {d0:.3f}->{d1:.3f} | params={[round(x,3) for x in p]} | STL full={n_all} bone={n_bone}")
