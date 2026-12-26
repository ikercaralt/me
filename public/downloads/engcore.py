#!/usr/bin/env python3
"""ENG-CORE TITAN v1.0 — Zero-Dependency Engineering Workstation (Python 3.10+)."""
from __future__ import annotations
import cmath, concurrent.futures, csv, datetime as dt, ipaddress, json, math, os
import platform, shutil, socket, statistics, struct, sys, time
from typing import Any, Sequence

VERSION = "1.0.0"
HISTORY: list[dict[str, Any]] = []
ANSI = bool(sys.stdout.isatty() and not os.environ.get("NO_COLOR"))
if ANSI and os.name == "nt":
    os.system("")

def col(code: str, text: str) -> str:
    return f"\033[{code}m{text}\033[0m" if ANSI else text

def term_width() -> int:
    return max(60, min(110, shutil.get_terminal_size((88, 28)).columns))

def fmt_si(value: float, unit: str = "", digits: int = 3) -> str:
    if not math.isfinite(value): return f"{value} {unit}".strip()
    if value == 0: return f"0 {unit}".strip()
    av = abs(value)
    for sc, sy in ((1e9,"G"),(1e6,"M"),(1e3,"k"),(1.0,""),(1e-3,"m"),(1e-6,"µ"),(1e-9,"n"),(1e-12,"p")):
        if av >= sc: return f"{f'{value/sc:.{digits}f}'.rstrip('0').rstrip('.')} {sy}{unit}".strip()
    return f"{value:.{digits}e} {unit}".strip()

def record(suite: str, title: str, data: dict[str, Any]) -> None:
    HISTORY.append({"ts": dt.datetime.now().isoformat(timespec="seconds"), "suite": suite, "title": title, "data": data})

def render_table(headers: Sequence[str], rows: Sequence[Sequence[Any]], title: str = "") -> str:
    srows = [[str(c) for c in r] for r in rows]
    w = [max([len(str(h))] + [len(r[i]) for r in srows if i < len(r)]) for i, h in enumerate(headers)]
    top = "┌" + "┬".join("─"*(x+2) for x in w) + "┐"
    mid = "├" + "┼".join("─"*(x+2) for x in w) + "┤"
    bot = "└" + "┴".join("─"*(x+2) for x in w) + "┘"
    out = ([col("1;38;5;111", f"▸ {title}")] if title else []) + [top, "│" + "│".join(f" {str(h):<{w[i]}} " for i, h in enumerate(headers)) + "│", mid]
    out += ["│" + "│".join(f" {(r[i] if i < len(r) else ''):<{w[i]}} " for i in range(len(w))) + "│" for r in srows]
    return "\n".join(out + [bot])

def plot_ascii(series: Sequence[tuple[str, Sequence[float], Sequence[float], str]], title: str = "", xl: str = "x", yl: str = "y", width: int = 64, height: int = 13) -> str:
    width = min(width, max(36, term_width() - 14))
    ax = [x for _, xs, _, _ in series for x in xs if math.isfinite(x)]
    ay = [y for _, _, ys, _ in series for y in ys if math.isfinite(y)]
    if not ax or not ay: return "(sin datos)"
    x0, x1, y0, y1 = min(ax), max(ax), min(ay), max(ay)
    if math.isclose(x0, x1): x1 = x0 + 1.0
    if math.isclose(y0, y1): y0 -= 1.0; y1 += 1.0
    g = [[" "]*width for _ in range(height)]
    if y0 <= 0 <= y1:
        ry = int(round((y1/(y1-y0))*(height-1)))
        for c in range(width): g[ry][c] = "·"
    for _, xs, ys, ch in series:
        for x, y in zip(xs, ys):
            if math.isfinite(x) and math.isfinite(y):
                c = int(round((x-x0)/(x1-x0)*(width-1))); r = int(round((y1-y)/(y1-y0)*(height-1)))
                if 0 <= c < width and 0 <= r < height: g[r][c] = ch
    out = [col("1;38;5;209", f"◈ {title}")] if title else []
    for r, row in enumerate(g):
        lbl = f"{y1:8.3g}" if r==0 else (f"{y0:8.3g}" if r==height-1 else (f"{(y0+y1)/2:8.3g}" if r==height//2 else " "*8))
        out.append(f"{lbl} │{''.join(row)}")
    out += [" "*9 + "└" + "─"*width, " "*9 + f"{x0:<9.3g}{xl:^{max(6,width-18)}}{x1:>9.3g}", " "*9 + f"[{yl}] " + "  ".join(f"{ch}={n}" for n,_,_,ch in series)]
    return "\n".join(out)

def export_session(fmt: str, path: str) -> str:
    if not HISTORY: raise ValueError("Historial vacío.")
    fence = chr(96) * 3
    if fmt == "json":
        with open(path, "w", encoding="utf-8") as f: json.dump(HISTORY, f, indent=2, ensure_ascii=False, default=str)
    elif fmt == "md":
        lines = [f"# Informe ENG-CORE TITAN v{VERSION}", f"Fecha: {dt.datetime.now():%Y-%m-%d %H:%M}", ""]
        for i, it in enumerate(HISTORY, 1):
            lines += [f"## {i}. [{it['suite']}] {it['title']}", fence+"json", json.dumps(it["data"], indent=2, ensure_ascii=False, default=str), fence, ""]
        with open(path, "w", encoding="utf-8") as f: f.write("\n".join(lines))
    elif fmt == "csv":
        with open(path, "w", newline="", encoding="utf-8") as f:
            w = csv.writer(f); w.writerow(["ts","suite","title","data_json"])
            for it in HISTORY: w.writerow([it["ts"], it["suite"], it["title"], json.dumps(it["data"], ensure_ascii=False, default=str)])
    else: raise ValueError("Formato inválido (md/csv/json).")
    return path

def ask_s(p: str, d: str = "") -> str:
    r = input(f"{p}{f' [{d}]' if d else ''}: ").strip()
    return r if r else d
def ask_f(p: str, d: float) -> float:
    while True:
        try:
            v = float(ask_s(p, str(d)).replace(",", "."))
            if math.isfinite(v): return v
            print(col("38;5;204", "  Número no finito."))
        except ValueError:
            print(col("38;5;204", "  Número inválido."))
def ask_i(p: str, d: int, lo: int, hi: int) -> int:
    while True:
        try:
            v = int(ask_s(p, str(d)))
            if lo <= v <= hi: return v
            print(col("38;5;204", f"  Rango permitido: {lo}..{hi}."))
        except ValueError:
            print(col("38;5;204", f"  Entero entre {lo} y {hi}."))
def ask_fs(p: str, d: str) -> list[float]:
    while True:
        try:
            vs = [float(x) for x in ask_s(p, d).replace(",", " ").split()]
            if vs: return vs
            print(col("38;5;204", "  Lista vacía."))
        except ValueError:
            print(col("38;5;204", "  Números separados por espacio."))

def poly_eval(c: Sequence[float | complex], z: complex) -> complex:
    a = 0j
    for x in c: a = a * z + x
    return a

def poly_roots_aberth(coeffs: Sequence[float]) -> list[complex]:
    c = [float(x) for x in coeffs]
    while len(c) > 1 and abs(c[0]) < 1e-15: c.pop(0)
    deg = len(c) - 1
    if deg <= 0: return []
    if deg == 1: return [complex(-c[1]/c[0], 0.0)]
    if deg == 2:
        d = cmath.sqrt(c[1]*c[1] - 4*c[0]*c[2])
        return [(-c[1]+d)/(2*c[0]), (-c[1]-d)/(2*c[0])]
    mon = [x/c[0] for x in c]
    der = [mon[i]*(deg-i) for i in range(deg)]
    rad = 1.0 + max(abs(x) for x in mon[1:])
    roots = [rad*cmath.exp(1j*(2*math.pi*k/deg + 0.1234567)) for k in range(deg)]
    for _ in range(300):
        ms = 0.0
        for i in range(deg):
            p, dp = poly_eval(mon, roots[i]), poly_eval(der, roots[i])
            if abs(p) < 1e-14: continue
            if abs(dp) < 1e-15: roots[i] += 1e-6*cmath.exp(1j*(i+1)); continue
            nw = p/dp
            s = sum(1.0/(roots[i]-roots[j]) for j in range(deg) if j!=i and abs(roots[i]-roots[j])>1e-15)
            st = nw if abs(1-nw*s)<1e-15 else nw/(1-nw*s)
            roots[i] -= st; ms = max(ms, abs(st))
        if ms < 1e-12: break
    return sorted(roots, key=lambda z: (round(z.real,8), round(z.imag,8)))

def routh_hurwitz(coeffs: Sequence[float]) -> dict[str, Any]:
    c = [float(x) for x in coeffs]
    while len(c) > 1 and abs(c[0]) < 1e-15: c.pop(0)
    deg = len(c) - 1
    if not (1 <= deg <= 6): raise ValueError("Grado permitido: 1 a 6.")
    cols = (deg + 2) // 2
    r0 = (c[0::2] + [0.0]*cols)[:cols]
    r1 = (c[1::2] + [0.0]*cols)[:cols]
    rows = [r0, r1]; notes: list[str] = []; eps = 1e-9
    for k in range(2, deg + 1):
        p2, p1 = rows[k-2], rows[k-1]
        if all(abs(x) < 1e-12 for x in p1):
            order = deg - (k - 2)
            aux = [p2[j]*(order - 2*j) for j in range(len(p2)) if order - 2*j > 0]
            p1 = (aux + [0.0]*cols)[:cols]; rows[k-1] = p1
            notes.append(f"Caso singular 2 (fila s^{deg-(k-1)} nula): polinomio auxiliar derivado.")
        piv = p1[0]
        if abs(piv) < 1e-12:
            piv = eps; rows[k-1][0] = eps
            notes.append(f"Caso singular 1 (cero en col 1 en s^{deg-(k-1)}): ε={eps:.0e}.")
        rows.append([(piv*p2[j+1] - p2[0]*p1[j+1])/piv for j in range(cols-1)] + [0.0])
    sc = [1 if r[0]>1e-12 else (-1 if r[0]<-1e-12 else 0) for r in rows]
    nz = [s for s in sc if s != 0]
    chg = sum(1 for i in range(1, len(nz)) if nz[i] != nz[i-1])
    roots = poly_roots_aberth(c)
    mr = max(z.real for z in roots) if roots else 0.0
    verdict = "ESTABLE (asintótico)" if chg==0 and mr<-1e-7 else ("MARGINALMENTE ESTABLE" if chg==0 and abs(mr)<=1e-7 else f"INESTABLE ({chg} cambios de signo)")
    return {"degree": deg, "rows": rows, "sign_changes": chg, "roots": [f"{z.real:.5f}{z.imag:+.5f}j" if abs(z.imag)>1e-7 else f"{z.real:.5f}" for z in roots], "margin": -mr, "verdict": verdict, "notes": notes}

def second_order_response(wn: float, zeta: float, zero: float | None = None) -> dict[str, Any]:
    if wn <= 0 or zeta < 0: raise ValueError("ωn > 0 y ζ >= 0.")
    wd = wn * math.sqrt(max(0.0, 1.0 - zeta*zeta))
    mp = 100.0 * math.exp(-math.pi*zeta/math.sqrt(1-zeta*zeta)) if 0 <= zeta < 1 else 0.0
    tp = math.pi/wd if wd > 1e-12 else math.inf
    tr = (math.pi - math.acos(zeta))/wd if 0 <= zeta < 1 and wd > 1e-12 else math.inf
    ts2 = 4.0/(zeta*wn) if zeta > 1e-9 else math.inf
    ts5 = 3.0/(zeta*wn) if zeta > 1e-9 else math.inf
    tend = min(30.0/wn, 1.6*ts2) if math.isfinite(ts2) else 10.0/wn
    ts = [i*tend/119 for i in range(120)]
    def yb(t: float) -> float:
        if zeta < 1-1e-9: return 1.0 - (math.exp(-zeta*wn*t)/math.sqrt(1-zeta*zeta))*math.sin(wd*t + math.acos(zeta))
        if abs(zeta-1) <= 1e-9: return 1.0 - math.exp(-wn*t)*(1.0 + wn*t)
        s = math.sqrt(zeta*zeta-1); r1, r2 = -wn*(zeta-s), -wn*(zeta+s)
        return 1.0 + (r2*math.exp(r1*t) - r1*math.exp(r2*t))/(r1-r2)
    def dy(t: float) -> float:
        if zeta < 1-1e-9: return (wn/math.sqrt(1-zeta*zeta))*math.exp(-zeta*wn*t)*math.sin(wd*t)
        if abs(zeta-1) <= 1e-9: return wn*wn*t*math.exp(-wn*t)
        s = math.sqrt(zeta*zeta-1); r1, r2 = -wn*(zeta-s), -wn*(zeta+s)
        return r1*r2*(math.exp(r1*t)-math.exp(r2*t))/(r1-r2)
    ys = [yb(t) + (dy(t)/zero if zero and abs(zero)>1e-9 else 0.0) for t in ts]
    reg = "Subamortiguado" if zeta<1-1e-6 else ("Crítico" if abs(zeta-1)<=1e-6 else "Sobreamortiguado")
    return {"wn": wn, "zeta": zeta, "wd": wd, "Mp_pct": mp, "tr": tr, "tp": tp, "ts_2pct": ts2, "ts_5pct": ts5, "regime": reg, "t": ts, "y": ys}

def synthesize_pid(method: str, k: float, l_dt: float, t_c: float, ts: float, n_f: float = 10.0) -> dict[str, Any]:
    if ts <= 0: raise ValueError("Ts > 0.")
    if method == "zn_open":
        if k == 0 or l_dt <= 0 or t_c <= 0: raise ValueError("K!=0, L>0 y T>0.")
        kp, ti, td = 1.2*t_c/(k*l_dt), 2.0*l_dt, 0.5*l_dt
    elif method == "zn_ult":
        if t_c <= 0: raise ValueError("Tu > 0.")
        kp, ti, td = 0.6*k, 0.5*t_c, 0.125*t_c
    elif method == "cohen_coon":
        if k == 0 or l_dt <= 0 or t_c <= 0: raise ValueError("K!=0, L>0 y T>0.")
        r = l_dt/t_c; kp = (t_c/(k*l_dt))*(4/3+r/4); ti = l_dt*(32+6*r)/(13+8*r); td = l_dt*4/(11+2*r)
    elif method == "itae":
        if k == 0 or l_dt <= 0 or t_c <= 0: raise ValueError("K!=0, L>0 y T>0.")
        r = l_dt/t_c; kp = (0.965/k)*(r**-0.855); ti = t_c/(0.796-0.1465*r); td = t_c*0.308*(r**0.929)
    else: raise ValueError("Método inválido.")
    ki, kd = kp/ti, kp*td; tf = td/max(1.0, n_f)
    ih, db0, da1 = ki*ts*0.5, (2*kd)/(2*tf+ts), (ts-2*tf)/(2*tf+ts)
    c_code = "\n".join([
        "// ENG-CORE TITAN — Discrete Tustin PID + anti-windup clamping",
        "typedef struct { float kp, ki_h, db0, da1, min, max, prev, i, d; } TitanPID;",
        f"static inline TitanPID pid_init(void){{ return (TitanPID){{{kp:.6f}f,{ih:.6f}f,{db0:.6f}f,{da1:.6f}f,-100.f,100.f,0,0,0}}; }}",
        "static inline float pid_step(TitanPID*p,float sp,float y){float e=sp-y,ic=p->i+p->ki_h*(e+p->prev),d=p->db0*(e-p->prev)-p->da1*p->d,u0=p->kp*e+ic+d,u=u0<p->min?p->min:(u0>p->max?p->max:u0);if(u==u0)p->i=ic;p->prev=e;p->d=d;return u;}",
    ])
    m_code = f"Kp={kp:.6f}; Ki={ki:.6f}; Kd={kd:.6f}; N={n_f}; Ts={ts};\ns=tf('s'); Cd=c2d(Kp+Ki/s+Kd*s/(1+s*(Kd/(Kp*N))),Ts,'tustin'); disp(Cd);"
    return {"method": method, "Kp": kp, "Ki": ki, "Kd": kd, "Ti": ti, "Td": td, "Tf": tf, "c_code": c_code, "matlab_code": m_code}

def mat4_mul(a: list[list[float]], b: list[list[float]]) -> list[list[float]]:
    return [[sum(a[i][k]*b[k][j] for k in range(4)) for j in range(4)] for i in range(4)]

def fk_dh(joints: Sequence[tuple[float, float, float, float]]) -> dict[str, Any]:
    t = [[1.0 if i==j else 0.0 for j in range(4)] for i in range(4)]
    for a, al_d, d, th_d in joints:
        al, th = math.radians(al_d), math.radians(th_d)
        ct, st, ca, sa = math.cos(th), math.sin(th), math.cos(al), math.sin(al)
        t = mat4_mul(t, [[ct,-st*ca,st*sa,a*ct],[st,ct*ca,-ct*sa,a*st],[0,sa,ca,d],[0,0,0,1]])
    pitch = math.asin(max(-1.0, min(1.0, -t[2][0])))
    if abs(math.cos(pitch)) > 1e-6: roll, yaw = math.atan2(t[2][1], t[2][2]), math.atan2(t[1][0], t[0][0])
    else: roll, yaw = math.atan2(-t[1][2], t[1][1]), 0.0
    return {"T": t, "pos": [t[0][3], t[1][3], t[2][3]], "rpy_deg": [math.degrees(roll), math.degrees(pitch), math.degrees(yaw)]}

def ik_3dof(x: float, y: float, z: float, d1: float, l2: float, l3: float) -> dict[str, Any]:
    r, dz = math.hypot(x, y), z - d1; dist = math.hypot(r, dz)
    if dist > l2+l3+1e-9 or dist < abs(l2-l3)-1e-9: raise ValueError("Fuera del espacio de trabajo.")
    t1 = math.atan2(y, x); ct3 = max(-1.0, min(1.0, (dist*dist-l2*l2-l3*l3)/(2*l2*l3)))
    sols = {}
    for lbl, sgn in (("codo_abajo", 1.0), ("codo_arriba", -1.0)):
        t3 = sgn*math.acos(ct3); t2 = math.atan2(dz, r) - math.atan2(l3*math.sin(t3), l2+l3*math.cos(t3))
        det_j = r*l2*l3*math.sin(t3)
        sols[lbl] = {"t1": math.degrees(t1), "t2": math.degrees(t2), "t3": math.degrees(t3), "det_J": det_j, "singular": abs(det_j)<1e-3}
    return {"target": [x,y,z], "solutions": sols}

def actuator_sizing(jl: float, tl: float, n: float, eta: float, th_d: float, rpm: float, ta: float) -> dict[str, Any]:
    if n <= 0 or eta <= 0 or eta > 1 or rpm <= 0 or ta <= 0: raise ValueError("Parámetros inválidos.")
    wl = rpm*(2*math.pi/60); tr = math.radians(th_d); al = wl/ta; tc = tr/wl - ta
    if tc < 0: ta = math.sqrt(tr/al); wl = al*ta; tc = 0.0
    tt = 2*ta + tc; jeq = jl/(n*n); thm = tl/(n*eta); tam = thm + jeq*al*n; tdm = thm - jeq*al*n
    trms = math.sqrt((tam*tam*ta + thm*thm*tc + tdm*tdm*ta)/tt); wm = wl*n
    return {"j_eq": jeq, "t_total": tt, "torque_peak_Nm": tam, "torque_rms_Nm": trms, "motor_rpm": wm*60/(2*math.pi), "power_peak_W": abs(tam*wm), "power_rms_W": abs(trms*wm)}

SECS = [1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240]
AMP_CU = [15,21,27,36,50,66,84,104,125,160,194,225,260,297,350]
AMP_AL = [0,0,0,0,0,60,78,96,117,150,182,212,245,280,330]

def ac_3ph(vl: float, za: complex, zb: complex, zc: complex) -> dict[str, Any]:
    vp = vl/math.sqrt(3)
    va, vb, vc = cmath.rect(vp, 0), cmath.rect(vp, -2*math.pi/3), cmath.rect(vp, 2*math.pi/3)
    ia, ib, ic = va/za, vb/zb, vc/zc; ineu = ia+ib+ic
    st = va*ia.conjugate() + vb*ib.conjugate() + vc*ic.conjugate()
    return {"Ia": (abs(ia), math.degrees(cmath.phase(ia))), "Ib": (abs(ib), math.degrees(cmath.phase(ib))), "Ic": (abs(ic), math.degrees(cmath.phase(ic))), "In": (abs(ineu), math.degrees(cmath.phase(ineu))), "P_W": st.real, "Q_VAr": st.imag, "S_VA": abs(st), "fp": st.real/abs(st) if abs(st)>1e-12 else 0.0}

def line_rebt(pw: float, vl: float, lm: float, fp: float, ph: int, mat: str, dv_pct: float, ins: str = "XLPE") -> dict[str, Any]:
    if ph not in (1, 3) or pw <= 0 or vl <= 0 or lm <= 0 or not (0 < fp <= 1): raise ValueError("Datos de línea inválidos.")
    sig = (44.0 if ins.upper()=="XLPE" else 48.0) if mat.lower().startswith("c") else (28.0 if ins.upper()=="XLPE" else 30.0)
    cur = pw/(vl*fp) if ph==1 else pw/(math.sqrt(3)*vl*fp)
    kf = 2.0 if ph==1 else math.sqrt(3.0)
    sdv = (kf*lm*cur*fp)/(sig*vl*dv_pct/100.0)
    tab = AMP_CU if mat.lower().startswith("c") else AMP_AL
    pick = next(((s, a) for s, a in zip(SECS, tab) if a > 0 and s >= sdv and a >= cur), None)
    if not pick: raise ValueError("Sección > 240 mm².")
    return {"I_A": cur, "S_dU_mm2": sdv, "S_com_mm2": pick[0], "I_adm_A": pick[1], "dU_real_pct": (kf*lm*cur*fp)/(sig*pick[0]*vl)*100}

def pfc_bank(pkw: float, c1: float, c2: float, vl: float, f: float = 50.0) -> dict[str, Any]:
    if not (0 < c1 < c2 <= 1) or pkw <= 0 or vl <= 0: raise ValueError("0 < cos1 < cos2 <= 1 requerido.")
    qc = pkw*(math.tan(math.acos(c1)) - math.tan(math.acos(c2)))
    cd = (qc*1000/(3*2*math.pi*f*vl*vl))*1e6
    return {"Qc_kVAr": qc, "C_delta_uF": cd, "C_star_uF": cd*3}

E12 = [1.0,1.2,1.5,1.8,2.2,2.7,3.3,3.9,4.7,5.6,6.8,8.2]
E24 = [1.0,1.1,1.2,1.3,1.5,1.6,1.8,2.0,2.2,2.4,2.7,3.0,3.3,3.6,3.9,4.3,4.7,5.1,5.6,6.2,6.8,7.5,8.2,9.1]
E96 = [1.00,1.02,1.05,1.07,1.10,1.13,1.15,1.18,1.21,1.24,1.27,1.30,1.33,1.37,1.40,1.43,1.47,1.50,1.54,1.58,1.62,1.65,1.69,1.74,1.78,1.82,1.87,1.91,1.96,2.00,2.05,2.10,2.15,2.21,2.26,2.32,2.37,2.43,2.49,2.55,2.61,2.67,2.74,2.80,2.87,2.94,3.01,3.09,3.16,3.24,3.32,3.40,3.48,3.57,3.65,3.74,3.83,3.92,4.02,4.12,4.22,4.32,4.42,4.53,4.64,4.75,4.87,4.99,5.11,5.23,5.36,5.49,5.62,5.76,5.90,6.04,6.19,6.34,6.49,6.65,6.81,6.98,7.15,7.32,7.50,7.68,7.87,8.06,8.25,8.45,8.66,8.87,9.09,9.31,9.53,9.76]

def synth_resistor(target: float, series: str = "E24", v_app: float = 5.0) -> list[dict[str, Any]]:
    if target <= 0: raise ValueError("R > 0 requerido.")
    base = E12 if series=="E12" else (E24 if series=="E24" else E96)
    dec = int(math.floor(math.log10(target)))
    vals = sorted({round(v*(10**e), 6) for e in range(max(-1,dec-1), dec+2) for v in base})
    cands: list[tuple[float, str, float]] = [(abs(r-target)/target*100, fmt_si(r,"Ω"), r) for r in vals]
    for i, r1 in enumerate(vals):
        for r2 in vals[i:]:
            rs = r1+r2; rp = (r1*r2)/rs
            cands.append((abs(rs-target)/target*100, f"{fmt_si(r1,'Ω')} + {fmt_si(r2,'Ω')}", rs))
            cands.append((abs(rp-target)/target*100, f"{fmt_si(r1,'Ω')} || {fmt_si(r2,'Ω')}", rp))
    cands.sort(key=lambda x: x[0])
    if cands[0][0] > 0.05:
        near = sorted(vals, key=lambda v: abs(v - target))[:12]
        for r1 in near:
            for r2 in near:
                for r3 in near:
                    r3s = r1 + (r2*r3)/(r2+r3)
                    cands.append((abs(r3s-target)/target*100, f"{fmt_si(r1,'Ω')} + ({fmt_si(r2,'Ω')}||{fmt_si(r3,'Ω')})", r3s))
        cands.sort(key=lambda x: x[0])
    seen: set[str] = set(); out = []
    for err, desc, req in cands:
        if desc in seen: continue
        seen.add(desc); out.append({"topology": desc, "R_eq": req, "err_pct": err, "P_W": (v_app*v_app)/req})
        if len(out) >= 5: break
    return out

def filter_bode(topo: str, r: float, c: float, l_ind: float = 0.0) -> dict[str, Any]:
    if r <= 0 or c <= 0: raise ValueError("R y C > 0.")
    if topo == "RC": fc, q, bw = 1/(2*math.pi*r*c), 0.5, math.inf
    elif topo == "RL": fc, q, bw = r/(2*math.pi*l_ind), 0.5, math.inf
    else: fc = 1/(2*math.pi*math.sqrt(l_ind*c)); q = (1/r)*math.sqrt(l_ind/c) if topo=="RLC" else 0.7071; bw = fc/q
    lfs = [math.log10(fc/100) + i*(4.0/64) for i in range(65)]
    if topo in ("RC", "RL"):
        mags = [-10*math.log10(1+(10**lf/fc)**2) for lf in lfs]
        phs = [-math.degrees(math.atan(10**lf/fc)) for lf in lfs]
    else:
        mags = [20*math.log10(max(1e-9, 1/math.hypot(1-(10**lf/fc)**2, (10**lf/fc)/q))) for lf in lfs]
        phs = [-math.degrees(math.atan2((10**lf/fc)/q, 1-(10**lf/fc)**2)) for lf in lfs]
    return {"fc": fc, "Q": q, "BW": bw, "log_f": lfs, "mag_dB": mags, "phase_deg": phs}

def quine_mccluskey(nv: int, minterms: Sequence[int], dcs: Sequence[int] = ()) -> str:
    if not (1 <= nv <= 5): raise ValueError("1 a 5 variables.")
    names = "ABCDE"[:nv]
    mts = sorted({m for m in minterms if 0 <= m < (1<<nv)})
    if not mts: return "0"
    if len(mts) == (1<<nv): return "1"
    cur = {format(m, f"0{nv}b") for m in set(mts)|{d for d in dcs if 0<=d<(1<<nv)}}
    primes: set[str] = set()
    while cur:
        used: set[str] = set(); nxt: set[str] = set(); cl = sorted(cur)
        for i in range(len(cl)):
            for j in range(i+1, len(cl)):
                diffs = [k for k in range(nv) if cl[i][k]!=cl[j][k]]
                if len(diffs) == 1:
                    used.update((cl[i], cl[j])); nxt.add(cl[i][:diffs[0]]+"-"+cl[i][diffs[0]+1:])
        primes.update(cur-used); cur = nxt
    cov = {im: {m for m in mts if all(a=="-" or a==b for a,b in zip(im, format(m,f"0{nv}b")))} for im in sorted(primes)}
    unc = set(mts); sel: list[str] = []
    while unc:
        epi = next((next(iter(ow)) for m in sorted(unc) if len(ow:=[im for im,cv in cov.items() if m in cv])==1), None)
        if epi is None: epi = max(cov.keys(), key=lambda im: (len(cov[im]&unc), im.count("-")))
        sel.append(epi); unc -= cov[epi]; del cov[epi]
    return " + ".join(sorted("".join(names[i]+("'" if c=="0" else "") for i,c in enumerate(im) if c!="-") or "1" for im in sel))

def vlsm_plan(base_cidr: str, reqs: Sequence[tuple[str, int]]) -> list[dict[str, Any]]:
    net = ipaddress.IPv4Network(base_cidr, strict=False)
    cur = int(net.network_address); end = int(net.broadcast_address); out = []
    for name, need in sorted(reqs, key=lambda x: x[1], reverse=True):
        if need < 1: raise ValueError(f"Hosts >= 1 en {name}.")
        hb = max(2, math.ceil(math.log2(need+2))); bs = 1 << hb
        if cur % bs: cur = ((cur//bs)+1)*bs
        if cur + bs - 1 > end: raise ValueError(f"Espacio agotado en {net} para {name}.")
        sub = ipaddress.IPv4Network((cur, 32-hb))
        out.append({"name": name, "needed": need, "network": str(sub.network_address), "cidr": f"/{32-hb}", "mask": str(sub.netmask), "first": str(sub.network_address+1), "last": str(sub.broadcast_address-1), "broadcast": str(sub.broadcast_address), "util_pct": round(need/(sub.num_addresses-2)*100,1)})
        cur += bs
    return out

def inspect_ieee754(value: float, bits: int = 64) -> dict[str, Any]:
    fmt, ufmt, eb, mb, bias = (">f",">I",8,23,127) if bits==32 else (">d",">Q",11,52,1023)
    raw = struct.pack(fmt, value); iv = struct.unpack(ufmt, raw)[0]; st = struct.unpack(fmt, raw)[0]
    bs = format(iv, f"0{bits}b"); sign = int(bs[0]); es, ms = bs[1:1+eb], bs[1+eb:]; er = int(es,2)
    if er == (1<<eb)-1: kind, ulp = ("NaN" if int(ms,2) else ("+Inf" if not sign else "-Inf")), math.nan
    elif er == 0: kind, ulp = ("Zero" if not int(ms,2) else "Subnormal"), math.ldexp(1.0, 1-bias-mb)
    else: kind, ulp = "Normal", math.ldexp(1.0, (er-bias)-mb)
    return {"bits": bits, "kind": kind, "sign": sign, "exp_bin": es, "exp_unbiased": None if er in (0,(1<<eb)-1) else er-bias, "mantissa_bin": ms, "hex": "0x"+raw.hex().upper(), "stored": st, "ulp": ulp}

def tcp_audit(host: str, ports: Sequence[int], probes: int = 4, timeout: float = 0.7) -> dict[str, Any]:
    def chk(p: int) -> tuple[int, bool, float]:
        t0 = time.perf_counter()
        try:
            with socket.create_connection((host, p), timeout=timeout): return p, True, (time.perf_counter()-t0)*1000
        except OSError: return p, False, (time.perf_counter()-t0)*1000
    with concurrent.futures.ThreadPoolExecutor(max_workers=min(24, max(1, len(ports)))) as ex:
        res = sorted(ex.map(chk, ports))
    op = [p for p, ok, _ in res if ok]; lat = []
    if op:
        for _ in range(probes):
            _, ok, ms = chk(op[0])
            if ok: lat.append(ms)
    ls = sorted(lat)
    st = {"min_ms": min(lat), "mean_ms": statistics.fmean(lat), "jitter_ms": statistics.pstdev(lat), "p95_ms": ls[min(len(ls)-1, int(math.ceil(0.95*len(ls)))-1)]} if lat else None
    return {"host": host, "open_ports": op, "latency": st}

def gauss_solve(a: list[list[float]], b: list[float]) -> list[float]:
    n = len(b); m = [a[i][:]+[b[i]] for i in range(n)]
    for c in range(n):
        piv = max(range(c, n), key=lambda r: abs(m[r][c]))
        if abs(m[piv][c]) < 1e-12: raise ValueError("Matriz singular.")
        m[c], m[piv] = m[piv], m[c]
        for r in range(c+1, n):
            f = m[r][c]/m[c][c]
            for j in range(c, n+1): m[r][j] -= f*m[c][j]
    x = [0.0]*n
    for r in range(n-1, -1, -1): x[r] = (m[r][n] - sum(m[r][j]*x[j] for j in range(r+1,n)))/m[r][r]
    return x

def poly_regression(xs: Sequence[float], ys: Sequence[float], deg: int) -> dict[str, Any]:
    if len(xs) != len(ys) or len(xs) <= deg or not (1 <= deg <= 4): raise ValueError("Datos/grado inválidos.")
    k = deg+1
    a = [[sum(x**(i+j) for x in xs) for j in range(k)] for i in range(k)]
    b = [sum(y*(x**i) for x,y in zip(xs,ys)) for i in range(k)]
    cs = gauss_solve(a, b); pr = [sum(cs[i]*(x**i) for i in range(k)) for x in xs]
    my = statistics.fmean(ys); sr = sum((y-yh)**2 for y,yh in zip(ys,pr)); st = sum((y-my)**2 for y in ys)
    return {"coeffs": cs, "r2": 1.0-(sr/st) if st>1e-15 else 1.0, "rmse": math.sqrt(sr/len(ys))}

def spc_cap(samples: Sequence[float], lsl: float, usl: float) -> dict[str, Any]:
    if len(samples) < 2 or usl <= lsl: raise ValueError("USL > LSL y >=2 muestras.")
    mu = statistics.fmean(samples); ss = statistics.stdev(samples); ps = statistics.pstdev(samples)
    if ss < 1e-15: raise ValueError("Desviación cero.")
    cp = (usl-lsl)/(6*ss); cpk = min((usl-mu)/(3*ss), (mu-lsl)/(3*ss))
    return {"n": len(samples), "mean": mu, "s_std": ss, "p_std": ps, "cp": cp, "cpk": cpk, "sigma": 3*cpk, "oos_pct": sum(1 for x in samples if x<lsl or x>usl)/len(samples)*100}

def run_self_test() -> int:
    assert routh_hurwitz([1, 2, 1, 2])["notes"] and routh_hurwitz([1, 0, 1, 2])["notes"]
    assert 15 < second_order_response(4.0, 0.5)["Mp_pct"] < 17
    assert "pid_step" in synthesize_pid("zn_open", 1, 0.5, 5, 0.05)["c_code"]
    assert abs(fk_dh([(2,0,0,0),(1,0,0,90)])["pos"][1] - 1.0) < 1e-6
    assert "codo_arriba" in ik_3dof(2,1,1.5,0.5,2,1.5)["solutions"]
    assert actuator_sizing(0.05,2,10,0.85,180,60,0.25)["torque_peak_Nm"] > 0
    assert ac_3ph(400, 10+5j, 12+4j, 10+6j)["P_W"] > 0
    assert line_rebt(15000,400,35,0.85,3,"Cu",3.0)["S_com_mm2"] >= 2.5
    assert pfc_bank(100,0.72,0.95,400)["Qc_kVAr"] > 60
    assert synth_resistor(3333,"E24")[0]["err_pct"] < 1.0
    assert abs(filter_bode("RC",1000,1e-6)["fc"] - 159.155) < 0.2
    assert len(quine_mccluskey(4,[0,1,2,5,6,7,8,9,10,14])) > 2
    assert vlsm_plan("192.168.10.0/24",[("LAN",50),("P2P",2)])[0]["cidr"] == "/26"
    f32 = inspect_ieee754(0.1, 32); assert f32["hex"] == "0x3DCCCCCD" and abs(f32["ulp"] - 7.450580596923828e-9) < 1e-12
    assert poly_regression([0,1,2,3,4],[1,3,7,13,21],2)["r2"] > 0.99999
    assert spc_cap([10.0,10.1,9.9,10.05,9.95,10.02],9.7,10.3)["cp"] > 1.0
    print(col("38;5;79", f"✓ SELF-TEST OK — 6/6 Suites · 16/16 Engines · Python {platform.python_version()}"))
    return 0

def main_menu() -> None:
    while True:
        print(col("38;5;209", f"\n┌── ENG-CORE TITAN v{VERSION} · {platform.system()} · Python {platform.python_version()} ──┐"))
        print(render_table(["#", "Suite", "Herramientas"], [
            ["1","Control & Automática","Routh-Hurwitz · Polos · 2º Orden ASCII · PID Tustin C/MATLAB"],
            ["2","Robótica & Mecánica","DH N-DOF · IK 3-DOF + Jacobiano · Actuador/Reductora"],
            ["3","Electrotecnia (REBT)","Fasores 3Φ · ITC-BT-19 · Condensadores Y/Δ"],
            ["4","Electrónica & Digital","E12/E24/E96 (2/3R) · Bode ASCII · Quine-McCluskey"],
            ["5","Informática & Redes","VLSM/CIDR + CSV · IEEE-754 · TCP Audit"],
            ["6","Numérico & SPC","Regresión Polinómica + ASCII · Cp/Cpk/Sigma"],
            ["E","Exportar Informe","Historial (.md / .csv / .json)"],
            ["T","Auto-Diagnóstico","Verificar 16/16 motores"],
            ["0","Salir","Cerrar terminal"],
        ]))
        ch = ask_s("Opción", "1").upper()
        try:
            if ch == "0": return
            elif ch == "T": run_self_test()
            elif ch == "E":
                fm = ask_s("Formato (md/csv/json)", "md").lower()
                print(col("38;5;79", "✓ " + export_session(fm, ask_s("Archivo", f"engcore-report.{fm}"))))
            elif ch == "1":
                s = ask_s("1=Routh  2=2ºOrden  3=PID", "1")
                if s == "1":
                    r = routh_hurwitz(ask_fs("Coeficientes", "1 2 1 2"))
                    print(render_table(["s^k"]+[f"c{j}" for j in range(len(r["rows"][0]))], [[f"s^{r['degree']-i}"]+[f"{v:.4g}" for v in row] for i,row in enumerate(r["rows"])], r["verdict"]))
                    print("Polos:", ", ".join(r["roots"]))
                    for n in r["notes"]: print(col("38;5;221", "  ! " + n))
                    record("Control","Routh-Hurwitz",r)
                elif s == "2":
                    wn, z = ask_f("ωn", 4.0), ask_f("ζ", 0.45); zs = ask_s("Cero z (opcional)", "")
                    r = second_order_response(wn, z, float(zs) if zs else None)
                    print(render_table(["Métrica","Valor"],[["Régimen",r["regime"]],["Mp",f"{r['Mp_pct']:.2f}%"],["tp",fmt_si(r["tp"],"s")],["ts(2%)",fmt_si(r["ts_2pct"],"s")]]))
                    print(plot_ascii([("y(t)",r["t"],r["y"],"*"),("ref",[r["t"][0],r["t"][-1]],[1,1],"-")],"Step Response","t(s)","y(t)"))
                    record("Control","2do Orden",{k:v for k,v in r.items() if k not in ("t","y")})
                else:
                    r = synthesize_pid(ask_s("Método(zn_open/zn_ult/cohen_coon/itae)","zn_open"), ask_f("K/Ku",1.0), ask_f("L",0.5), ask_f("T/Tu",5.0), ask_f("Ts",0.05))
                    print(render_table(["Param","Valor"],[[k,f"{r[k]:.5f}"] for k in ("Kp","Ki","Kd","Ti","Td","Tf")]))
                    print(r["c_code"])
                    if ask_s("Guardar pid_controller.h/.m? (s/N)","n").lower()=="s":
                        with open("pid_controller.h","w",encoding="utf-8") as f: f.write(r["c_code"]+"\n")
                        with open("pid_verify.m","w",encoding="utf-8") as f: f.write(r["matlab_code"]+"\n")
                    record("Control","PID",{k:v for k,v in r.items() if not k.endswith("_code")})
            elif ch == "2":
                s = ask_s("1=DH  2=IK 3-DOF  3=Actuador", "1")
                if s == "1":
                    js = [tuple(ask_fs(f"J{i+1} a α° d θ°","1 0 0 0")[:4]) for i in range(ask_i("GDL",3,1,8))]
                    r = fk_dh(js); print(render_table(["R0","R1","R2","P"],[[f"{x:.4f}" for x in row] for row in r["T"]],"DH")); print("RPY°:", [round(x,2) for x in r["rpy_deg"]]); record("Robótica","DH",r)
                elif s == "2":
                    x,y,z = ask_fs("Objetivo x y z","2 1 1.5")[:3]; d1,l2,l3 = ask_fs("d1 l2 l3","0.5 2 1.5")[:3]
                    r = ik_3dof(x,y,z,d1,l2,l3); print(render_table(["Cfg","θ1°","θ2°","θ3°","Sing"],[[k,f"{v['t1']:.2f}",f"{v['t2']:.2f}",f"{v['t3']:.2f}","SÍ" if v["singular"] else "NO"] for k,v in r["solutions"].items()],"IK 3-DOF")); record("Robótica","IK",r)
                else:
                    r = actuator_sizing(ask_f("J_carga",0.05),ask_f("T_carga",2),ask_f("N",10),ask_f("η",0.85),ask_f("θ°",180),ask_f("RPM",60),ask_f("t_acc",0.25))
                    print(render_table(["Param","Valor"],[[k,f"{v:.4f}"] for k,v in r.items()],"Actuador")); record("Robótica","Actuador",r)
            elif ch == "3":
                s = ask_s("1=Fasores 3Φ  2=REBT  3=cos φ", "2")
                if s == "1":
                    vl = ask_f("V_linea",400); r = ac_3ph(vl, complex(*ask_fs("Za R X","10 5")[:2]), complex(*ask_fs("Zb R X","12 4")[:2]), complex(*ask_fs("Zc R X","10 6")[:2]))
                    print(render_table(["Fase","A","°"],[[k,f"{r[k][0]:.3f}",f"{r[k][1]:.1f}"] for k in ("Ia","Ib","Ic","In")], f"P={r['P_W']:.1f}W Q={r['Q_VAr']:.1f}VAr FP={r['fp']:.3f}")); record("Electrotecnia","3Φ",r)
                elif s == "2":
                    r = line_rebt(ask_f("P(W)",15000),ask_f("V",400),ask_f("L(m)",35),ask_f("cos φ",0.85),ask_i("Fases",3,1,3),ask_s("Cu/Al","Cu"),ask_f("ΔU%",3),ask_s("XLPE/PVC","XLPE"))
                    print(render_table(["Param","Valor"],[[k,f"{v:.3f}"] for k,v in r.items()],"REBT ITC-BT-19")); record("Electrotecnia","REBT",r)
                else:
                    r = pfc_bank(ask_f("P(kW)",100),ask_f("cos1",0.72),ask_f("cos2",0.95),ask_f("V",400),ask_f("Hz",50))
                    print(render_table(["Param","Valor"],[[k,f"{v:.3f}"] for k,v in r.items()],"Condensadores")); record("Electrotecnia","PFC",r)
            elif ch == "4":
                s = ask_s("1=Sintetizador R  2=Bode  3=Quine-McCluskey", "1")
                if s == "1":
                    rows = synth_resistor(ask_f("R(Ω)",3333), ask_s("E12/E24/E96","E24").upper(), ask_f("V",5))
                    print(render_table(["Topología","R_eq","Err%","P"],[[x["topology"],fmt_si(x["R_eq"],"Ω"),f"{x['err_pct']:.4f}%",fmt_si(x["P_W"],"W")] for x in rows],"Top 5 R")); record("Electrónica","R-Synth",rows[0])
                elif s == "2":
                    tp = ask_s("RC/RL/RLC","RC").upper(); r = filter_bode(tp, ask_f("R",1000), ask_f("C",1e-6), ask_f("L",0.01))
                    print(f"fc={fmt_si(r['fc'],'Hz')} Q={r['Q']:.3f} BW={fmt_si(r['BW'],'Hz')}")
                    print(plot_ascii([("dB",r["log_f"],r["mag_dB"],"#")],f"Bode {tp}","log10(f)","dB",60,10))
                    record("Electrónica","Bode",{"fc":r["fc"],"Q":r["Q"]})
                else:
                    nv = ask_i("Vars(1-5)",4,1,5); mts = [int(x) for x in ask_fs("Mintérminos","0 1 2 5 6 7 8 9 10 14")]
                    dcs = [int(x) for x in ask_s("Don't cares","").replace(","," ").split()]
                    ex = quine_mccluskey(nv, mts, dcs); print(col("38;5;79", f"F = {ex}")); record("Electrónica","QM",{"expr":ex})
            elif ch == "5":
                s = ask_s("1=VLSM  2=IEEE-754  3=TCP Audit", "1")
                if s == "1":
                    base = ask_s("Red CIDR","192.168.10.0/24"); reqs = [(p.split(":")[0].strip(), int(p.split(":")[1])) for p in ask_s("Subredes","LAN:50,IoT:12,P2P:2").split(",")]
                    pl = vlsm_plan(base, reqs)
                    print(render_table(["Subred","Req","Red","CIDR","Útil","Bcast","Uso%"],[[x["name"],x["needed"],x["network"],x["cidr"],f"{x['first']}-{x['last']}",x["broadcast"],f"{x['util_pct']}%"] for x in pl],base))
                    if ask_s("Exportar VLSM CSV? (s/N)","n").lower()=="s":
                        with open("vlsm-plan.csv","w",newline="",encoding="utf-8") as f:
                            w = csv.DictWriter(f, fieldnames=list(pl[0].keys())); w.writeheader(); w.writerows(pl)
                        print(col("38;5;79","✓ vlsm-plan.csv"))
                    record("Redes","VLSM",{"base":base,"plan":pl})
                elif s == "2":
                    r = inspect_ieee754(ask_f("Número",0.1), 32 if ask_i("Bits 32/64",64,32,64)==32 else 64)
                    print(render_table(["Campo","Valor"],[[k,str(v)] for k,v in r.items()],"IEEE-754")); record("Informática","IEEE754",r)
                else:
                    r = tcp_audit(ask_s("Host","127.0.0.1"), [int(x) for x in ask_fs("Puertos","22 80 443 5173 8080")])
                    print("Abiertos:", r["open_ports"] or "ninguno"); print("Latencia:", r["latency"]); record("Redes","TCP",r)
            elif ch == "6":
                s = ask_s("1=Regresión  2=SPC", "1")
                if s == "1":
                    xs = ask_fs("X","0 1 2 3 4 5"); ys = ask_fs("Y","1 2.9 7.2 13.1 20.8 31.2"); deg = ask_i("Grado",2,1,4)
                    r = poly_regression(xs, ys, deg); print("Coeffs:", [round(c,5) for c in r["coeffs"]], f"R²={r['r2']:.6f} RMSE={r['rmse']:.6f}")
                    cxs = [min(xs)+i*(max(xs)-min(xs))/56 for i in range(57)]; cys = [sum(r["coeffs"][p]*(x**p) for p in range(deg+1)) for x in cxs]
                    print(plot_ascii([("Datos",xs,ys,"o"),("Ajuste",cxs,cys,".")],f"Poly g={deg}","x","y")); record("Numérico","Regresión",r)
                else:
                    r = spc_cap(ask_fs("Muestras","10 10.1 9.9 10.04 9.96 10.02"), ask_f("LSL",9.7), ask_f("USL",10.3))
                    print(render_table(["KPI","Valor"],[[k,f"{v:.4f}" if isinstance(v,float) else str(v)] for k,v in r.items()],"SPC")); record("Estadística","SPC",r)
        except Exception as exc:
            print(col("38;5;204", f"[ERROR] {exc}"))

if __name__ == "__main__":
    if "--self-test" in sys.argv: raise SystemExit(run_self_test())
    try: main_menu()
    except (KeyboardInterrupt, EOFError): print("\nSalido.")
