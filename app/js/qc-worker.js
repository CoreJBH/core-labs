/* Core Labs quantum chemistry worker.
   Restricted Hartree-Fock over contracted Cartesian Gaussians (s, p, d),
   McMurchie-Davidson integrals, DIIS, Mulliken charges, grids and isosurfaces.
   Self contained classic worker; also loadable from Node for the checks in /checks. */
'use strict';
const A2B = 1.8897261246257702, HA2EV = 27.211386245988, AU2D = 2.541746473;
const CART = [[[0,0,0]], [[1,0,0],[0,1,0],[0,0,1]], [[2,0,0],[1,1,0],[1,0,1],[0,2,0],[0,1,1],[0,0,2]]];
const df = n => { let r = 1; for (; n > 1; n -= 2) r *= n; return r; };

/* ---------- basis ---------- */
function buildShells(Z, xyz, set) {
  const shells = []; let n = 0;
  Z.forEach((z, a) => {
    const el = set[z]; if (!el) throw new Error('이 기저에는 원자번호 ' + z + ' 원소가 없어요');
    for (const [l, ex, co] of el) {
      const N = ex.map(e => Math.pow(2 * e / Math.PI, .75) * Math.pow(4 * e, l / 2)); // without 1/sqrt((2i-1)!!...)
      const c = co.map((k, i) => k * N[i]);
      // normalise the contraction for the (l,0,0) component
      let s = 0; for (let i = 0; i < ex.length; i++) for (let j = 0; j < ex.length; j++) {
        const p = ex[i] + ex[j]; s += c[i] * c[j] * Math.pow(Math.PI / p, 1.5) * df(2 * l - 1) / Math.pow(2 * p, l); }
      const k = 1 / Math.sqrt(s);
      // every Cartesian component is normalised to one
      const f = CART[l].map(m => Math.sqrt(df(2 * l - 1) / (df(2 * m[0] - 1) * df(2 * m[1] - 1) * df(2 * m[2] - 1))));
      shells.push({ l, a, c: c.map(x => x * k), e: ex, f, R: [xyz[3*a], xyz[3*a+1], xyz[3*a+2]], o: n, n: CART[l].length });
      n += CART[l].length;
    }
  });
  return { shells, n };
}

/* ---------- Boys function ---------- */
const BM = 9, BT = 40, BS = 0.1, bt = new Float64Array((BT / BS + 2) * (BM + 7));
(() => { const M = BM + 7;
  for (let i = 0; i < BT / BS + 2; i++) { const T = i * BS; let s = 0, t = 1 / (2 * M - 1);
    for (let k = 0; k < 400; k++) { s += t; t *= 2 * T / (2 * M + 1 + 2 * k); if (t < 1e-17 * s) break; }
    let F = s * Math.exp(-T); bt[i * M + M - 1] = F;
    for (let m = M - 2; m >= 0; m--) { F = (2 * T * F + Math.exp(-T)) / (2 * m + 1); bt[i * M + m] = F; } } })();
const Fm = new Float64Array(BM + 7);
function boys(m, T) {
  if (T >= BT) { let F = .5 * Math.sqrt(Math.PI / T); Fm[0] = F; for (let i = 1; i <= m; i++) { F *= (2 * i - 1) / (2 * T); Fm[i] = F; } return; }
  const M = BM + 7, i = Math.round(T / BS), d = i * BS - T, o = i * M + m;
  let F = bt[o] + d * (bt[o+1] + d / 2 * (bt[o+2] + d / 3 * (bt[o+3] + d / 4 * (bt[o+4] + d / 5 * bt[o+5])))); Fm[m] = F;
  if (m) { const e = Math.exp(-T); for (let k = m - 1; k >= 0; k--) { F = (2 * T * F + e) / (2 * k + 1); Fm[k] = F; } }
}

/* ---------- Hermite bookkeeping ---------- */
const HL = 8, H = [], HI = {}; const NH = [];
for (let L = 0; L <= HL; L++) { for (let t = L; t >= 0; t--) for (let u = L - t; u >= 0; u--) { HI[t + ',' + u + ',' + (L - t - u)] = H.length; H.push([t, u, L - t - u]); } NH[L] = H.length; }
const hAx = new Int8Array(H.length), hP1 = new Int16Array(H.length), hP2 = new Int16Array(H.length), hF = new Float64Array(H.length);
H.forEach((h, i) => { if (!i) return; const ax = h[0] ? 0 : h[1] ? 1 : 2, p = h.slice(); p[ax]--; hAx[i] = ax; hP1[i] = HI[p]; hF[i] = p[ax]; if (p[ax] > 0) { p[ax]--; hP2[i] = HI[p]; } });
const NB = NH[4], hSum = new Int16Array(NB * NB); for (let i = 0; i < NB; i++) for (let j = 0; j < NB; j++) hSum[i * NB + j] = HI[[H[i][0] + H[j][0], H[i][1] + H[j][1], H[i][2] + H[j][2]]];
const hSg = H.map(h => (h[0] + h[1] + h[2]) & 1 ? -1 : 1);
let Rc = new Float64Array(H.length), Rn = new Float64Array(H.length); const XYZ = new Float64Array(3);
function hermR(L, al, x, y, z) { // -> Rc[0..NH[L])
  boys(L, al * (x * x + y * y + z * z)); XYZ[0] = x; XYZ[1] = y; XYZ[2] = z;
  let f = 1; const m2 = -2 * al; for (let n = 0; n <= L; n++) { Fm[n] *= f; f *= m2; }
  Rc[0] = Fm[L];
  for (let n = L - 1; n >= 0; n--) { const t = Rn; Rn = Rc; Rc = t; Rc[0] = Fm[n]; const m = NH[L - n];
    for (let i = 1; i < m; i++) { let v = XYZ[hAx[i]] * Rn[hP1[i]]; if (hF[i] > 0) v += hF[i] * Rn[hP2[i]]; Rc[i] = v; } }
  return Rc;
}
function E1(i, j, a, b, Q) { // 1D Hermite expansion table E[i][j][t] without the exponential prefactor
  const p = a + b, q = 1 / (2 * p), PA = -b / p * Q, PB = a / p * Q, E = [];
  for (let I = 0; I <= i; I++) { E.push([]); for (let J = 0; J <= j; J++) { const e = new Float64Array(I + J + 2);
    if (!I && !J) e[0] = 1; else { const up = I ? E[I-1][J] : E[0][J-1], X = I ? PA : PB, m = I + J - 1;
      for (let t = 0; t <= I + J; t++) e[t] = (t ? q * up[t-1] : 0) + (t <= m ? X * up[t] : 0) + (t + 1 <= m ? (t + 1) * up[t+1] : 0); }
    E[I].push(e); } } return E;
}
/* primitive pair data of two shells */
function pairData(A, B, cut) {
  const Q = [A.R[0] - B.R[0], A.R[1] - B.R[1], A.R[2] - B.R[2]], r2 = Q[0]**2 + Q[1]**2 + Q[2]**2, L = A.l + B.l, ca = CART[A.l], cb = CART[B.l], pr = [];
  for (let i = 0; i < A.e.length; i++) for (let j = 0; j < B.e.length; j++) {
    const a = A.e[i], b = B.e[j], p = a + b, K = Math.exp(-a * b / p * r2) * A.c[i] * B.c[j]; if (Math.abs(K) < cut) continue;
    const ex = E1(A.l, B.l, a, b, Q[0]), ey = E1(A.l, B.l, a, b, Q[1]), ez = E1(A.l, B.l, a, b, Q[2]);
    const st = [0], ix = [], co = []; let mx = 0;
    for (let u = 0; u < ca.length; u++) for (let v = 0; v < cb.length; v++) { const m = ca[u], n = cb[v], f = K * A.f[u] * B.f[v];
      for (let t = 0; t <= m[0] + n[0]; t++) for (let w = 0; w <= m[1] + n[1]; w++) for (let s = 0; s <= m[2] + n[2]; s++) {
        const c = f * ex[m[0]][n[0]][t] * ey[m[1]][n[1]][w] * ez[m[2]][n[2]][s]; if (Math.abs(c) > 1e-16) { ix.push(HI[[t, w, s]]); co.push(c); mx = Math.max(mx, Math.abs(c)); } }
      st.push(ix.length); }
    pr.push({ p, x: (a * A.R[0] + b * B.R[0]) / p, y: (a * A.R[1] + b * B.R[1]) / p, z: (a * A.R[2] + b * B.R[2]) / p, st: Int32Array.from(st), ix: Int32Array.from(ix), co: Float64Array.from(co), mx, ex, ey, ez, K, a, b, i, j });
  }
  return { A, B, L, n: A.n * B.n, pr };
}
function allPairs(S, cut = 1e-12) { const P = []; for (let i = 0; i < S.length; i++) for (let j = 0; j <= i; j++) { const d = pairData(S[i], S[j], cut); d.i = i; d.j = j; P.push(d); } return P; }

/* ---------- one electron integrals ---------- */
function oneE(bas, P, Z, xyz) {
  const n = bas.n, S = new Float64Array(n * n), T = S.slice(), V = S.slice(), D = [S.slice(), S.slice(), S.slice()];
  const put = (M, i, j, v) => { M[i * n + j] += v; if (i !== j) M[j * n + i] += v; };
  for (const q of P) { const { A, B, pr, L } = q, ca = CART[A.l], cb = CART[B.l], same = q.i === q.j;
    // kinetic needs angular momentum + 2 on B
    const Q = [0, 1, 2].map(k => A.R[k] - B.R[k]);
    for (const g of pr) { const w = Math.pow(Math.PI / g.p, 1.5), b = g.b, C = [g.x, g.y, g.z], e = [0, 1, 2].map(k => E1(A.l, B.l + 2, g.a, b, Q[k]));
      const s1 = (k, i, j) => j < 0 ? 0 : e[k][i][j][0];
      const t1 = (k, i, j) => -2 * b * b * s1(k, i, j + 2) + b * (2 * j + 1) * s1(k, i, j) - (j > 1 ? .5 * j * (j - 1) * s1(k, i, j - 2) : 0);
      for (let u = 0, ab = 0; u < ca.length; u++) for (let v = 0; v < cb.length; v++, ab++) { const I = A.o + u, J = B.o + v; if (same && J > I) continue; const m = ca[u], m2 = cb[v], f = g.K * A.f[u] * B.f[v] * w;
        const s = [0, 1, 2].map(k => s1(k, m[k], m2[k])), t = [0, 1, 2].map(k => t1(k, m[k], m2[k]));
        put(S, I, J, f * s[0] * s[1] * s[2]); put(T, I, J, f * (t[0] * s[1] * s[2] + s[0] * t[1] * s[2] + s[0] * s[1] * t[2]));
        for (let k = 0; k < 3; k++) { const E = e[k][m[k]][m2[k]], d = (m[k] + m2[k] > 0 ? E[1] : 0) + C[k] * E[0]; put(D[k], I, J, f * d * s[(k+1)%3] * s[(k+2)%3]); } }
      const f0 = 2 * Math.PI / g.p;
      for (let c = 0; c < Z.length; c++) { const R = hermR(L, g.p, g.x - xyz[3*c], g.y - xyz[3*c+1], g.z - xyz[3*c+2]);
        for (let ab = 0; ab < q.n; ab++) { const I = A.o + (ab / B.n | 0), J = B.o + ab % B.n; if (same && J > I) continue; let v = 0; for (let k = g.st[ab]; k < g.st[ab+1]; k++) v += g.co[k] * R[g.ix[k]]; put(V, I, J, -Z[c] * f0 * v); } } } }
  return { S, T, V, D };
}

/* ---------- two electron integrals ---------- */
const PRE = 2 * Math.pow(Math.PI, 2.5);
function eriBlock(p, q, out, tmp) {
  const nb = p.n, nk = q.n, L = p.L + q.L, nh = NH[p.L]; out.fill(0, 0, nb * nk);
  for (const g of p.pr) { tmp.fill(0, 0, nh * nk); let any = 0;
    for (const h of q.pr) { const pq = g.p * h.p, sm = g.p + h.p, f = PRE / (pq * Math.sqrt(sm)); if (f * g.mx * h.mx < 1e-13) continue; any = 1;
      const R = hermR(L, pq / sm, g.x - h.x, g.y - h.y, g.z - h.z), st = h.st, ix = h.ix, co = h.co;
      for (let cd = 0; cd < nk; cd++) { const a = st[cd], b = st[cd+1]; for (let i = 0; i < nh; i++) { let v = 0; for (let k = a; k < b; k++) v += co[k] * hSg[ix[k]] * R[hSum[i * NB + ix[k]]]; tmp[i * nk + cd] += f * v; } } }
    if (!any) continue;
    for (let ab = 0; ab < nb; ab++) for (let k = g.st[ab]; k < g.st[ab+1]; k++) { const c = g.co[k], o = g.ix[k] * nk; for (let cd = 0; cd < nk; cd++) out[ab * nk + cd] += c * tmp[o + cd]; } }
}
const tri = (i, j) => i >= j ? i * (i + 1) / 2 + j : j * (j + 1) / 2 + i;
function schwarz(P) { const o = new Float64Array(1296), t = new Float64Array(NB * 36); return P.map(p => { eriBlock(p, p, o, t); let m = 0; for (let i = 0; i < p.n; i++) m = Math.max(m, Math.abs(o[i * p.n + i])); return Math.sqrt(m); }); }
/* rows of the packed ERI matrix for a subset of bra pairs. A row is one AO pair (mn), holding all (kl) with kl <= mn by shell pair order */
function eriRows(bas, P, Q, part, parts, tick) {
  const n = bas.n, o = new Float64Array(1296), t = new Float64Array(NB * 36), idx = [], val = []; const chunk = []; let last = 0, done = 0, tot = 0;
  for (let a = part; a < P.length; a += parts) tot += a + 1;
  let I = new Uint32Array(1 << 20), V = new Float64Array(1 << 20), m = 0;
  for (let a = part; a < P.length; a += parts) { const p = P[a];
    for (let b = 0; b <= a; b++) { if (Q[a] * Q[b] < 1e-11) continue; const q = P[b]; eriBlock(p, q, o, t);
      for (let ab = 0; ab < p.n; ab++) { const i = p.A.o + (ab / p.B.n | 0), j = p.B.o + ab % p.B.n; if (j > i) continue; const ij = tri(i, j);
        for (let cd = 0; cd < q.n; cd++) { const k = q.A.o + (cd / q.B.n | 0), l = q.B.o + cd % q.B.n; if (l > k) continue; const kl = tri(k, l); if (a === b && kl > ij) continue; const v = o[ab * q.n + cd]; if (v < 1e-11 && v > -1e-11) continue;
          if (m === I.length) { chunk.push([I, V, m]); I = new Uint32Array(1 << 20); V = new Float64Array(1 << 20); m = 0; }
          I[m] = tri(ij, kl); V[m++] = v; } } }
    done += a + 1; const now = Date.now(); if (tick && now - last > 120) { last = now; tick(done / tot); } }
  chunk.push([I.slice(0, m), V.slice(0, m), m]); return chunk;
}
const eriSize = n => { const m = n * (n + 1) / 2; return m * (m + 1) / 2; };

/* ---------- linear algebra ---------- */
const mul = (A, B, n) => { const C = new Float64Array(n * n); for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const a = A[i*n+k]; if (a) for (let j = 0; j < n; j++) C[i*n+j] += a * B[k*n+j]; } return C; };
const tr = (A, n) => { const C = new Float64Array(n * n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) C[j*n+i] = A[i*n+j]; return C; };
function eigh(M, n) { // cyclic Jacobi, returns ascending values and rows = vectors
  const A = M.slice(), U = new Float64Array(n * n); for (let i = 0; i < n; i++) U[i*n+i] = 1;
  for (let sw = 0; sw < 60; sw++) { let off = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) off += A[i*n+j] ** 2; if (off < 1e-22 * n) break;
    for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) { const g = A[p*n+q]; if (Math.abs(g) < 1e-15) continue;
      const th = (A[q*n+q] - A[p*n+p]) / (2 * g), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const x = A[k*n+p], y = A[k*n+q]; A[k*n+p] = c * x - s * y; A[k*n+q] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = A[p*n+k], y = A[q*n+k]; A[p*n+k] = c * x - s * y; A[q*n+k] = s * x + c * y; const u = U[p*n+k], v = U[q*n+k]; U[p*n+k] = c * u - s * v; U[q*n+k] = s * u + c * v; } } }
  const o = [...Array(n).keys()].sort((a, b) => A[a*n+a] - A[b*n+b]), w = o.map(i => A[i*n+i]), V = new Float64Array(n * n); o.forEach((i, k) => V.set(U.subarray(i*n, i*n+n), k*n)); return { w, V };
}
function solve(A, b) { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; if (Math.abs(M[p][i]) < 1e-18) return null; [M[i], M[p]] = [M[p], M[i]]; for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } } return M.map((r, i) => r[n] / r[i]); }

/* ---------- RHF ---------- */
function rhf(job, eri, tick) {
  const { Z, xyz, set, small, charge = 0 } = job, bas = buildShells(Z, xyz, set), n = bas.n, P = allPairs(bas.shells), ints = oneE(bas, P, Z, xyz), { S, T, V, D } = ints;
  const ne = Z.reduce((a, b) => a + b, 0) - charge; if (ne % 2) throw new Error('전자 수가 홀수인 분자(라디칼)는 아직 계산할 수 없어요'); const no = ne / 2;
  let En = 0; for (let i = 0; i < Z.length; i++) for (let j = 0; j < i; j++) En += Z[i] * Z[j] / Math.hypot(xyz[3*i] - xyz[3*j], xyz[3*i+1] - xyz[3*j+1], xyz[3*i+2] - xyz[3*j+2]);
  const h = T.map((t, i) => t + V[i]), es = eigh(S, n), X = new Float64Array(n * n);
  for (let k = 0; k < n; k++) { const f = 1 / Math.sqrt(es.w[k]); for (let i = 0; i < n; i++) { const a = es.V[k*n+i] * f; for (let j = 0; j < n; j++) X[i*n+j] += a * es.V[k*n+j]; } }
  let Dm = new Float64Array(n * n);
  if (small) Dm = projectGuess(job, bas, X); else { // atomic occupations on a minimal basis
    const occ = z => { const s = {}; let r = z; for (const [k, c] of [['0a', 2], ['0b', 2], ['1a', 6], ['0c', 2], ['1b', 6], ['0d', 2], ['2a', 10], ['1c', 6]]) { s[k] = Math.min(c, r); r -= s[k]; } return s; };
    const seen = {}; for (const s of bas.shells) { const k = s.a + ':' + s.l, i = seen[k] = (seen[k] ?? -1) + 1, q = occ(Z[s.a])[s.l + 'abcd'[i]] || 0; for (let c = 0; c < s.n; c++) Dm[(s.o+c)*n+s.o+c] = q / s.n; } }
  const G = Dm => { const J = new Float64Array(n * n), K = new Float64Array(n * n); // from packed ERI
    let ij = 0; for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++, ij++) { let kl = 0; const base = ij * (ij + 1) / 2, Dij = Dm[i*n+j], in_ = i * n, jn = j * n; let jij = 0;
      for (let k = 0; k <= i; k++) { const lm = k === i ? j : k, kn = k * n; for (let l = 0; l <= lm; l++, kl++) { let v = eri[base + kl]; if (v === 0) continue;
        if (i === j) v *= .5; if (k === l) v *= .5; if (ij === kl) v *= .5; const v4 = 4 * v;
        jij += v4 * Dm[kn+l]; J[kn+l] += v4 * Dij;
        K[in_+k] += v * Dm[jn+l]; K[in_+l] += v * Dm[jn+k]; K[jn+k] += v * Dm[in_+l]; K[jn+l] += v * Dm[in_+k]; } }
      J[in_+j] += jij; }
    const F = new Float64Array(n * n); for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { const a = (J[i*n+j] + (i === j ? 0 : J[j*n+i])) * (i === j ? 1 : .5) , k = .5 * (K[i*n+j] + K[j*n+i]) * 2; F[i*n+j] = F[j*n+i] = a - .5 * k; } return F; };
  let E = 0, C, eps, it = 0; const Fs = [], Es = [], hist = [];
  for (it = 1; it <= 80; it++) {
    const g = G(Dm); let F = h.map((x, i) => x + g[i]); let e = 0; for (let i = 0; i < n * n; i++) e += .5 * Dm[i] * (h[i] + F[i]); e += En;
    const FDS = mul(mul(F, Dm, n), S, n), SDF = tr(FDS, n), err = mul(mul(X, FDS.map((x, i) => x - SDF[i]), n), X, n); let mx = 0; for (const x of err) mx = Math.max(mx, Math.abs(x));
    hist.push(e); tick && tick({ it, e, err: mx }); const dE = Math.abs(e - E); E = e; if (it > 1 && mx < 1e-6 && dE < 1e-9) break;
    Fs.push(F); Es.push(err); if (Fs.length > 8) { Fs.shift(); Es.shift(); }
    if (Fs.length > 1) { const m = Fs.length, B = []; for (let i = 0; i <= m; i++) { B.push([]); for (let j = 0; j <= m; j++) { let s = 0; if (i < m && j < m) for (let k = 0; k < n * n; k++) s += Es[i][k] * Es[j][k]; else s = i === j ? 0 : -1; B[i].push(s); } }
      const sc = 1 / Math.max(1e-300, B[m-1][m-1]); for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) B[i][j] *= sc; const c = solve(B, [...Array(m).fill(0), -1]); if (c && c.every(isFinite)) { F = new Float64Array(n * n); for (let i = 0; i < m; i++) for (let k = 0; k < n * n; k++) F[k] += c[i] * Fs[i][k]; } }
    const r = eigh(mul(mul(X, F, n), X, n), n); eps = r.w; C = mul(r.V, X, n); // rows are MOs
    Dm = new Float64Array(n * n); for (let k = 0; k < no; k++) for (let i = 0; i < n; i++) { const a = 2 * C[k*n+i]; for (let j = 0; j < n; j++) Dm[i*n+j] += a * C[k*n+j]; } }
  const conv = it <= 80, dip = [0, 1, 2].map(k => { let s = 0; for (let i = 0; i < n * n; i++) s -= Dm[i] * D[k][i]; Z.forEach((z, a) => s += z * xyz[3*a+k]); return s * AU2D; });
  const PS = mul(Dm, S, n), q = Z.slice(); for (const s of bas.shells) for (let c = 0; c < s.n; c++) q[s.a] -= PS[(s.o+c)*n+s.o+c];
  let ek = 0; for (let i = 0; i < n * n; i++) ek += Dm[i] * T[i];
  return { E, En, conv, it, hist, eps: eps.map(e => e * HA2EV), C, n, nocc: no, dip, q, Dm, virial: -(E - ek) / ek };
}
function projectGuess(job, bas, X) { const { small, Z, xyz } = job, b1 = buildShells(Z, xyz, small.set), n = bas.n, m = b1.n, S21 = new Float64Array(n * m);
  for (const A of bas.shells) for (const B of b1.shells) { const q = pairData(A, B, 1e-14); for (const g of q.pr) { const w = Math.pow(Math.PI / g.p, 1.5); for (let ab = 0; ab < q.n; ab++) for (let k = g.st[ab]; k < g.st[ab+1]; k++) if (!g.ix[k]) S21[(A.o + (ab / B.n | 0)) * m + B.o + ab % B.n] += g.co[k] * w; } }
  const Si = mul(X, X, n), no = small.nocc, C = new Float64Array(no * n); for (let k = 0; k < no; k++) { const v = new Float64Array(n); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) v[i] += S21[i*m+j] * small.C[k*m+j]; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) C[k*n+i] += Si[i*n+j] * v[j]; }
  const D = new Float64Array(n * n); for (let k = 0; k < no; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) D[i*n+j] += 2 * C[k*n+i] * C[k*n+j]; return D; }

/* ---------- fields on a grid ---------- */
function makeGrid(xyz, pad, max) { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < xyz.length; i++) { const k = i % 3; lo[k] = Math.min(lo[k], xyz[i] - pad); hi[k] = Math.max(hi[k], xyz[i] + pad); }
  const vol = (hi[0]-lo[0]) * (hi[1]-lo[1]) * (hi[2]-lo[2]), d = Math.max(.12, Math.cbrt(vol / max)); return { lo, d, n: [0, 1, 2].map(k => Math.ceil((hi[k] - lo[k]) / d) + 1) }; }
function field(job) { // MO or density. C rows, xyz bohr
  const { Z, xyz, set, C, mos, grid: g, dens } = job, bas = buildShells(Z, xyz, set), N = bas.n, [nx, ny, nz] = g.n, out = new Float32Array(nx * ny * nz), nm = mos.length;
  const rc = bas.shells.map(s => { const a = Math.min(...s.e); return (9.5 + s.l) / Math.sqrt(a) * .55 + s.l * .3; }); // beyond this the shell is negligible (< ~1e-5)
  const act = [], coef = mos.map(k => C.subarray(k * N, k * N + N)), psi = new Float64Array(nm); let o = 0;
  for (let i = 0; i < nx; i++) { const x = g.lo[0] + i * g.d; for (let j = 0; j < ny; j++) { const y = g.lo[1] + j * g.d; act.length = 0; bas.shells.forEach((s, k) => { const r = (x - s.R[0]) ** 2 + (y - s.R[1]) ** 2; if (r < rc[k] ** 2) act.push([s, rc[k] ** 2 - r, r]); });
    for (let k = 0; k < nz; k++, o++) { const z = g.lo[2] + k * g.d; psi.fill(0);
      for (const [s, m, rxy] of act) { const dz = z - s.R[2]; if (dz * dz > m) continue; const r2 = rxy + dz * dz; let R = 0; for (let e = 0; e < s.e.length; e++) R += s.c[e] * Math.exp(-s.e[e] * r2);
        if (s.l === 0) for (let q = 0; q < nm; q++) psi[q] += coef[q][s.o] * R;
        else { const dx = x - s.R[0], dy = y - s.R[1]; if (s.l === 1) for (let q = 0; q < nm; q++) { const c = coef[q]; psi[q] += R * (c[s.o] * dx + c[s.o+1] * dy + c[s.o+2] * dz); }
          else { const f = s.f[1], a = [dx*dx, f*dx*dy, f*dx*dz, dy*dy, f*dy*dz, dz*dz]; for (let q = 0; q < nm; q++) { const c = coef[q]; let v = 0; for (let t = 0; t < 6; t++) v += c[s.o+t] * a[t]; psi[q] += R * v; } } } }
      if (dens) { let r = 0; for (let q = 0; q < nm; q++) r += psi[q] * psi[q]; out[o] = 2 * r; } else out[o] = psi[0]; } } }
  return out;
}
function espAt(job, pts, tick) { // exact electrostatic potential at points (bohr) from an RHF density
  const { Z, xyz, set, Dm } = job, bas = buildShells(Z, xyz, set), n = bas.n, m = pts.length / 3, V = new Float32Array(m), pr = [];
  for (const p of allPairs(bas.shells, 1e-7)) for (const g of p.pr) { const h = new Float64Array(NH[p.L]); let mx = 0; for (let ab = 0; ab < p.n; ab++) { const i = p.A.o + (ab / p.B.n | 0), j = p.B.o + ab % p.B.n, d = Dm[i*n+j] * (p.i === p.j ? 1 : 2) * 2 * Math.PI / g.p; for (let k = g.st[ab]; k < g.st[ab+1]; k++) h[g.ix[k]] += d * g.co[k]; } for (const v of h) mx = Math.max(mx, Math.abs(v)); if (mx > 1e-7) pr.push([p.L, g.p, g.x, g.y, g.z, h]); }
  for (let i = 0; i < m; i++) { const x = pts[3*i], y = pts[3*i+1], z = pts[3*i+2]; let v = 0; for (let a = 0; a < Z.length; a++) v += Z[a] / Math.hypot(x - xyz[3*a], y - xyz[3*a+1], z - xyz[3*a+2]);
    for (const [L, p, X, Y, W, h] of pr) { const R = hermR(L, p, X - x, Y - y, W - z); for (let k = 0; k < h.length; k++) v -= h[k] * R[k]; } V[i] = v; if (tick && i % 200 === 0) tick(i / m); }
  return V;
}

/* ---------- hydrogen-like orbitals (exact) ---------- */
const fact = n => { let r = 1; for (; n > 1; n--) r *= n; return r; };
function radial(n, l, Z) { const N = Math.sqrt((2 * Z / n) ** 3 * fact(n - l - 1) / (2 * n * fact(n + l))), k = n - l - 1, a = 2 * l + 1; return r => { const x = 2 * Z * r / n; let L0 = 1, L1 = 1 + a - x, L = k === 0 ? 1 : L1; for (let i = 1; i < k; i++) { L = ((2 * i + 1 + a - x) * L1 - (i + a) * L0) / (i + 1); L0 = L1; L1 = L; } return N * Math.exp(-x / 2) * x ** l * L; }; }
function plm(l, m, x) { let p = 1; const s = Math.sqrt(Math.max(0, 1 - x * x)); for (let i = 1; i <= m; i++) p *= (2 * i - 1) * s; if (l === m) return p; let q = x * (2 * m + 1) * p; for (let i = m + 2; i <= l; i++) { const t = ((2 * i - 1) * x * q - (i + m - 1) * p) / (i - m); p = q; q = t; } return q; } // no Condon-Shortley phase
function ylm(l, m) { const a = Math.abs(m), N = Math.sqrt((2 * l + 1) / (4 * Math.PI) * fact(l - a) / fact(l + a)) * (m ? Math.SQRT2 : 1); return (x, y, z, r) => { if (r < 1e-12) return l ? 0 : N; const ph = Math.atan2(y, x); return N * plm(l, a, z / r) * (m >= 0 ? Math.cos(a * ph) : Math.sin(a * ph)); }; }
function orbField({ n, l, m, Z, N = 72 }) { const R = radial(n, l, Z), Y = ylm(l, m), ext = extent(R, n, Z), d = 2 * ext / (N - 1), out = new Float32Array(N ** 3); let o = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) { const x = -ext + i * d, y = -ext + j * d, z = -ext + k * d, r = Math.hypot(x, y, z); out[o++] = R(r) * Y(x, y, z, r); } return { f: out, grid: { lo: [-ext, -ext, -ext], d, n: [N, N, N] }, ext }; }
function extent(R, n, Z) { let s = 0; const dr = .02 * n / Z, mx = 6 * n * n / Z + 8 / Z; for (let r = dr / 2; r < mx; r += dr) { s += (R(r) * r) ** 2 * dr; if (s > .9985) return r * 1.04; } return mx; }
function orbCloud({ n, l, m, Z, count }) { const R = radial(n, l, Z), Y = ylm(l, m), ex = extent(R, n, Z) * 1.2, M = 4000, cdf = new Float64Array(M); let s = 0; for (let i = 0; i < M; i++) { const r = (i + .5) * ex / M; s += (R(r) * r) ** 2; cdf[i] = s; }
  let ymax = 0; for (let i = 0; i < 90; i++) for (let j = 0; j < 90; j++) { const c = -1 + 2 * i / 89, p = 2 * Math.PI * j / 89, q = Math.sqrt(1 - c * c); ymax = Math.max(ymax, Math.abs(Y(q * Math.cos(p), q * Math.sin(p), c, 1))); } ymax = ymax * ymax * 1.02;
  const pos = new Float32Array(count * 3), sg = new Float32Array(count); for (let i = 0; i < count; i++) { const u = Math.random() * s; let a = 0, b = M - 1; while (a < b) { const c = a + b >> 1; cdf[c] < u ? a = c + 1 : b = c; } const r = (a + Math.random()) * ex / M; let x, y, z, v; do { z = 2 * Math.random() - 1; const p = 2 * Math.PI * Math.random(), q = Math.sqrt(1 - z * z); x = q * Math.cos(p); y = q * Math.sin(p); v = Y(x, y, z, 1); } while (v * v < Math.random() * ymax); pos[3*i] = x * r; pos[3*i+1] = y * r; pos[3*i+2] = z * r; sg[i] = Math.sign(R(r) * v); } return { pos, sg }; }
/* isovalue that encloses a fraction of the probability */
function isoFor(f, frac, power) { const a = Float32Array.from(f, v => power === 2 ? v * v : Math.abs(v)); let tot = 0; for (const v of a) tot += v; const s = a.slice().sort(); let c = 0; for (let i = s.length - 1; i >= 0; i--) { c += s[i]; if (c > frac * tot) return power === 2 ? Math.sqrt(s[i]) : s[i]; } return s[0]; }

/* ---------- marching cubes ---------- */
// edge and triangle tables: three.js MarchingCubes (MIT)
const edgeTable = new Int32Array( [ 0x0, 0x109, 0x203, 0x30a, 0x406, 0x50f, 0x605, 0x70c, 0x80c, 0x905, 0xa0f, 0xb06, 0xc0a, 0xd03, 0xe09, 0xf00, 0x190, 0x99, 0x393, 0x29a, 0x596, 0x49f, 0x795, 0x69c, 0x99c, 0x895, 0xb9f, 0xa96, 0xd9a, 0xc93, 0xf99, 0xe90, 0x230, 0x339, 0x33, 0x13a, 0x636, 0x73f, 0x435, 0x53c, 0xa3c, 0xb35, 0x83f, 0x936, 0xe3a, 0xf33, 0xc39, 0xd30, 0x3a0, 0x2a9, 0x1a3, 0xaa, 0x7a6, 0x6af, 0x5a5, 0x4ac, 0xbac, 0xaa5, 0x9af, 0x8a6, 0xfaa, 0xea3, 0xda9, 0xca0, 0x460, 0x569, 0x663, 0x76a, 0x66, 0x16f, 0x265, 0x36c, 0xc6c, 0xd65, 0xe6f, 0xf66, 0x86a, 0x963, 0xa69, 0xb60, 0x5f0, 0x4f9, 0x7f3, 0x6fa, 0x1f6, 0xff, 0x3f5, 0x2fc, 0xdfc, 0xcf5, 0xfff, 0xef6, 0x9fa, 0x8f3, 0xbf9, 0xaf0, 0x650, 0x759, 0x453, 0x55a, 0x256, 0x35f, 0x55, 0x15c, 0xe5c, 0xf55, 0xc5f, 0xd56, 0xa5a, 0xb53, 0x859, 0x950, 0x7c0, 0x6c9, 0x5c3, 0x4ca, 0x3c6, 0x2cf, 0x1c5, 0xcc, 0xfcc, 0xec5, 0xdcf, 0xcc6, 0xbca, 0xac3, 0x9c9, 0x8c0, 0x8c0, 0x9c9, 0xac3, 0xbca, 0xcc6, 0xdcf, 0xec5, 0xfcc, 0xcc, 0x1c5, 0x2cf, 0x3c6, 0x4ca, 0x5c3, 0x6c9, 0x7c0, 0x950, 0x859, 0xb53, 0xa5a, 0xd56, 0xc5f, 0xf55, 0xe5c, 0x15c, 0x55, 0x35f, 0x256, 0x55a, 0x453, 0x759, 0x650, 0xaf0, 0xbf9, 0x8f3, 0x9fa, 0xef6, 0xfff, 0xcf5, 0xdfc, 0x2fc, 0x3f5, 0xff, 0x1f6, 0x6fa, 0x7f3, 0x4f9, 0x5f0, 0xb60, 0xa69, 0x963, 0x86a, 0xf66, 0xe6f, 0xd65, 0xc6c, 0x36c, 0x265, 0x16f, 0x66, 0x76a, 0x663, 0x569, 0x460, 0xca0, 0xda9, 0xea3, 0xfaa, 0x8a6, 0x9af, 0xaa5, 0xbac, 0x4ac, 0x5a5, 0x6af, 0x7a6, 0xaa, 0x1a3, 0x2a9, 0x3a0, 0xd30, 0xc39, 0xf33, 0xe3a, 0x936, 0x83f, 0xb35, 0xa3c, 0x53c, 0x435, 0x73f, 0x636, 0x13a, 0x33, 0x339, 0x230, 0xe90, 0xf99, 0xc93, 0xd9a, 0xa96, 0xb9f, 0x895, 0x99c, 0x69c, 0x795, 0x49f, 0x596, 0x29a, 0x393, 0x99, 0x190, 0xf00, 0xe09, 0xd03, 0xc0a, 0xb06, 0xa0f, 0x905, 0x80c, 0x70c, 0x605, 0x50f, 0x406, 0x30a, 0x203, 0x109, 0x0 ] ); const triTable = new Int32Array( [ - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 8, 3, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 1, 9, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 8, 3, 9, 8, 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 2, 10, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 8, 3, 1, 2, 10, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 2, 10, 0, 2, 9, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 2, 8, 3, 2, 10, 8, 10, 9, 8, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 3, 11, 2, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 11, 2, 8, 11, 0, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 9, 0, 2, 3, 11, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 11, 2, 1, 9, 11, 9, 8, 11, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 3, 10, 1, 11, 10, 3, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 10, 1, 0, 8, 10, 8, 11, 10, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 3, 9, 0, 3, 11, 9, 11, 10, 9, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 8, 10, 10, 8, 11, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 4, 7, 8, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 4, 3, 0, 7, 3, 4, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 1, 9, 8, 4, 7, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 4, 1, 9, 4, 7, 1, 7, 3, 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 2, 10, 8, 4, 7, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 3, 4, 7, 3, 0, 4, 1, 2, 10, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 2, 10, 9, 0, 2, 8, 4, 7, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 2, 10, 9, 2, 9, 7, 2, 7, 3, 7, 9, 4, - 1, - 1, - 1, - 1, 8, 4, 7, 3, 11, 2, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 11, 4, 7, 11, 2, 4, 2, 0, 4, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 0, 1, 8, 4, 7, 2, 3, 11, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 4, 7, 11, 9, 4, 11, 9, 11, 2, 9, 2, 1, - 1, - 1, - 1, - 1, 3, 10, 1, 3, 11, 10, 7, 8, 4, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 11, 10, 1, 4, 11, 1, 0, 4, 7, 11, 4, - 1, - 1, - 1, - 1, 4, 7, 8, 9, 0, 11, 9, 11, 10, 11, 0, 3, - 1, - 1, - 1, - 1, 4, 7, 11, 4, 11, 9, 9, 11, 10, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 5, 4, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 5, 4, 0, 8, 3, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 5, 4, 1, 5, 0, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 8, 5, 4, 8, 3, 5, 3, 1, 5, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 2, 10, 9, 5, 4, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 3, 0, 8, 1, 2, 10, 4, 9, 5, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 5, 2, 10, 5, 4, 2, 4, 0, 2, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 2, 10, 5, 3, 2, 5, 3, 5, 4, 3, 4, 8, - 1, - 1, - 1, - 1, 9, 5, 4, 2, 3, 11, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 11, 2, 0, 8, 11, 4, 9, 5, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 5, 4, 0, 1, 5, 2, 3, 11, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 2, 1, 5, 2, 5, 8, 2, 8, 11, 4, 8, 5, - 1, - 1, - 1, - 1, 10, 3, 11, 10, 1, 3, 9, 5, 4, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 4, 9, 5, 0, 8, 1, 8, 10, 1, 8, 11, 10, - 1, - 1, - 1, - 1, 5, 4, 0, 5, 0, 11, 5, 11, 10, 11, 0, 3, - 1, - 1, - 1, - 1, 5, 4, 8, 5, 8, 10, 10, 8, 11, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 7, 8, 5, 7, 9, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 3, 0, 9, 5, 3, 5, 7, 3, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 7, 8, 0, 1, 7, 1, 5, 7, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 5, 3, 3, 5, 7, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 7, 8, 9, 5, 7, 10, 1, 2, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 10, 1, 2, 9, 5, 0, 5, 3, 0, 5, 7, 3, - 1, - 1, - 1, - 1, 8, 0, 2, 8, 2, 5, 8, 5, 7, 10, 5, 2, - 1, - 1, - 1, - 1, 2, 10, 5, 2, 5, 3, 3, 5, 7, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 7, 9, 5, 7, 8, 9, 3, 11, 2, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 5, 7, 9, 7, 2, 9, 2, 0, 2, 7, 11, - 1, - 1, - 1, - 1, 2, 3, 11, 0, 1, 8, 1, 7, 8, 1, 5, 7, - 1, - 1, - 1, - 1, 11, 2, 1, 11, 1, 7, 7, 1, 5, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 5, 8, 8, 5, 7, 10, 1, 3, 10, 3, 11, - 1, - 1, - 1, - 1, 5, 7, 0, 5, 0, 9, 7, 11, 0, 1, 0, 10, 11, 10, 0, - 1, 11, 10, 0, 11, 0, 3, 10, 5, 0, 8, 0, 7, 5, 7, 0, - 1, 11, 10, 5, 7, 11, 5, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 10, 6, 5, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 8, 3, 5, 10, 6, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 0, 1, 5, 10, 6, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 8, 3, 1, 9, 8, 5, 10, 6, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 6, 5, 2, 6, 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 6, 5, 1, 2, 6, 3, 0, 8, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 6, 5, 9, 0, 6, 0, 2, 6, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 5, 9, 8, 5, 8, 2, 5, 2, 6, 3, 2, 8, - 1, - 1, - 1, - 1, 2, 3, 11, 10, 6, 5, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 11, 0, 8, 11, 2, 0, 10, 6, 5, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 1, 9, 2, 3, 11, 5, 10, 6, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 5, 10, 6, 1, 9, 2, 9, 11, 2, 9, 8, 11, - 1, - 1, - 1, - 1, 6, 3, 11, 6, 5, 3, 5, 1, 3, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 8, 11, 0, 11, 5, 0, 5, 1, 5, 11, 6, - 1, - 1, - 1, - 1, 3, 11, 6, 0, 3, 6, 0, 6, 5, 0, 5, 9, - 1, - 1, - 1, - 1, 6, 5, 9, 6, 9, 11, 11, 9, 8, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 5, 10, 6, 4, 7, 8, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 4, 3, 0, 4, 7, 3, 6, 5, 10, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 9, 0, 5, 10, 6, 8, 4, 7, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 10, 6, 5, 1, 9, 7, 1, 7, 3, 7, 9, 4, - 1, - 1, - 1, - 1, 6, 1, 2, 6, 5, 1, 4, 7, 8, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 2, 5, 5, 2, 6, 3, 0, 4, 3, 4, 7, - 1, - 1, - 1, - 1, 8, 4, 7, 9, 0, 5, 0, 6, 5, 0, 2, 6, - 1, - 1, - 1, - 1, 7, 3, 9, 7, 9, 4, 3, 2, 9, 5, 9, 6, 2, 6, 9, - 1, 3, 11, 2, 7, 8, 4, 10, 6, 5, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 5, 10, 6, 4, 7, 2, 4, 2, 0, 2, 7, 11, - 1, - 1, - 1, - 1, 0, 1, 9, 4, 7, 8, 2, 3, 11, 5, 10, 6, - 1, - 1, - 1, - 1, 9, 2, 1, 9, 11, 2, 9, 4, 11, 7, 11, 4, 5, 10, 6, - 1, 8, 4, 7, 3, 11, 5, 3, 5, 1, 5, 11, 6, - 1, - 1, - 1, - 1, 5, 1, 11, 5, 11, 6, 1, 0, 11, 7, 11, 4, 0, 4, 11, - 1, 0, 5, 9, 0, 6, 5, 0, 3, 6, 11, 6, 3, 8, 4, 7, - 1, 6, 5, 9, 6, 9, 11, 4, 7, 9, 7, 11, 9, - 1, - 1, - 1, - 1, 10, 4, 9, 6, 4, 10, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 4, 10, 6, 4, 9, 10, 0, 8, 3, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 10, 0, 1, 10, 6, 0, 6, 4, 0, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 8, 3, 1, 8, 1, 6, 8, 6, 4, 6, 1, 10, - 1, - 1, - 1, - 1, 1, 4, 9, 1, 2, 4, 2, 6, 4, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 3, 0, 8, 1, 2, 9, 2, 4, 9, 2, 6, 4, - 1, - 1, - 1, - 1, 0, 2, 4, 4, 2, 6, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 8, 3, 2, 8, 2, 4, 4, 2, 6, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 10, 4, 9, 10, 6, 4, 11, 2, 3, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 8, 2, 2, 8, 11, 4, 9, 10, 4, 10, 6, - 1, - 1, - 1, - 1, 3, 11, 2, 0, 1, 6, 0, 6, 4, 6, 1, 10, - 1, - 1, - 1, - 1, 6, 4, 1, 6, 1, 10, 4, 8, 1, 2, 1, 11, 8, 11, 1, - 1, 9, 6, 4, 9, 3, 6, 9, 1, 3, 11, 6, 3, - 1, - 1, - 1, - 1, 8, 11, 1, 8, 1, 0, 11, 6, 1, 9, 1, 4, 6, 4, 1, - 1, 3, 11, 6, 3, 6, 0, 0, 6, 4, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 6, 4, 8, 11, 6, 8, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 7, 10, 6, 7, 8, 10, 8, 9, 10, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 7, 3, 0, 10, 7, 0, 9, 10, 6, 7, 10, - 1, - 1, - 1, - 1, 10, 6, 7, 1, 10, 7, 1, 7, 8, 1, 8, 0, - 1, - 1, - 1, - 1, 10, 6, 7, 10, 7, 1, 1, 7, 3, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 2, 6, 1, 6, 8, 1, 8, 9, 8, 6, 7, - 1, - 1, - 1, - 1, 2, 6, 9, 2, 9, 1, 6, 7, 9, 0, 9, 3, 7, 3, 9, - 1, 7, 8, 0, 7, 0, 6, 6, 0, 2, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 7, 3, 2, 6, 7, 2, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 2, 3, 11, 10, 6, 8, 10, 8, 9, 8, 6, 7, - 1, - 1, - 1, - 1, 2, 0, 7, 2, 7, 11, 0, 9, 7, 6, 7, 10, 9, 10, 7, - 1, 1, 8, 0, 1, 7, 8, 1, 10, 7, 6, 7, 10, 2, 3, 11, - 1, 11, 2, 1, 11, 1, 7, 10, 6, 1, 6, 7, 1, - 1, - 1, - 1, - 1, 8, 9, 6, 8, 6, 7, 9, 1, 6, 11, 6, 3, 1, 3, 6, - 1, 0, 9, 1, 11, 6, 7, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 7, 8, 0, 7, 0, 6, 3, 11, 0, 11, 6, 0, - 1, - 1, - 1, - 1, 7, 11, 6, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 7, 6, 11, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 3, 0, 8, 11, 7, 6, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 1, 9, 11, 7, 6, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 8, 1, 9, 8, 3, 1, 11, 7, 6, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 10, 1, 2, 6, 11, 7, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 2, 10, 3, 0, 8, 6, 11, 7, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 2, 9, 0, 2, 10, 9, 6, 11, 7, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 6, 11, 7, 2, 10, 3, 10, 8, 3, 10, 9, 8, - 1, - 1, - 1, - 1, 7, 2, 3, 6, 2, 7, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 7, 0, 8, 7, 6, 0, 6, 2, 0, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 2, 7, 6, 2, 3, 7, 0, 1, 9, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 6, 2, 1, 8, 6, 1, 9, 8, 8, 7, 6, - 1, - 1, - 1, - 1, 10, 7, 6, 10, 1, 7, 1, 3, 7, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 10, 7, 6, 1, 7, 10, 1, 8, 7, 1, 0, 8, - 1, - 1, - 1, - 1, 0, 3, 7, 0, 7, 10, 0, 10, 9, 6, 10, 7, - 1, - 1, - 1, - 1, 7, 6, 10, 7, 10, 8, 8, 10, 9, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 6, 8, 4, 11, 8, 6, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 3, 6, 11, 3, 0, 6, 0, 4, 6, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 8, 6, 11, 8, 4, 6, 9, 0, 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 4, 6, 9, 6, 3, 9, 3, 1, 11, 3, 6, - 1, - 1, - 1, - 1, 6, 8, 4, 6, 11, 8, 2, 10, 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 2, 10, 3, 0, 11, 0, 6, 11, 0, 4, 6, - 1, - 1, - 1, - 1, 4, 11, 8, 4, 6, 11, 0, 2, 9, 2, 10, 9, - 1, - 1, - 1, - 1, 10, 9, 3, 10, 3, 2, 9, 4, 3, 11, 3, 6, 4, 6, 3, - 1, 8, 2, 3, 8, 4, 2, 4, 6, 2, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 4, 2, 4, 6, 2, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 9, 0, 2, 3, 4, 2, 4, 6, 4, 3, 8, - 1, - 1, - 1, - 1, 1, 9, 4, 1, 4, 2, 2, 4, 6, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 8, 1, 3, 8, 6, 1, 8, 4, 6, 6, 10, 1, - 1, - 1, - 1, - 1, 10, 1, 0, 10, 0, 6, 6, 0, 4, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 4, 6, 3, 4, 3, 8, 6, 10, 3, 0, 3, 9, 10, 9, 3, - 1, 10, 9, 4, 6, 10, 4, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 4, 9, 5, 7, 6, 11, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 8, 3, 4, 9, 5, 11, 7, 6, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 5, 0, 1, 5, 4, 0, 7, 6, 11, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 11, 7, 6, 8, 3, 4, 3, 5, 4, 3, 1, 5, - 1, - 1, - 1, - 1, 9, 5, 4, 10, 1, 2, 7, 6, 11, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 6, 11, 7, 1, 2, 10, 0, 8, 3, 4, 9, 5, - 1, - 1, - 1, - 1, 7, 6, 11, 5, 4, 10, 4, 2, 10, 4, 0, 2, - 1, - 1, - 1, - 1, 3, 4, 8, 3, 5, 4, 3, 2, 5, 10, 5, 2, 11, 7, 6, - 1, 7, 2, 3, 7, 6, 2, 5, 4, 9, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 5, 4, 0, 8, 6, 0, 6, 2, 6, 8, 7, - 1, - 1, - 1, - 1, 3, 6, 2, 3, 7, 6, 1, 5, 0, 5, 4, 0, - 1, - 1, - 1, - 1, 6, 2, 8, 6, 8, 7, 2, 1, 8, 4, 8, 5, 1, 5, 8, - 1, 9, 5, 4, 10, 1, 6, 1, 7, 6, 1, 3, 7, - 1, - 1, - 1, - 1, 1, 6, 10, 1, 7, 6, 1, 0, 7, 8, 7, 0, 9, 5, 4, - 1, 4, 0, 10, 4, 10, 5, 0, 3, 10, 6, 10, 7, 3, 7, 10, - 1, 7, 6, 10, 7, 10, 8, 5, 4, 10, 4, 8, 10, - 1, - 1, - 1, - 1, 6, 9, 5, 6, 11, 9, 11, 8, 9, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 3, 6, 11, 0, 6, 3, 0, 5, 6, 0, 9, 5, - 1, - 1, - 1, - 1, 0, 11, 8, 0, 5, 11, 0, 1, 5, 5, 6, 11, - 1, - 1, - 1, - 1, 6, 11, 3, 6, 3, 5, 5, 3, 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 2, 10, 9, 5, 11, 9, 11, 8, 11, 5, 6, - 1, - 1, - 1, - 1, 0, 11, 3, 0, 6, 11, 0, 9, 6, 5, 6, 9, 1, 2, 10, - 1, 11, 8, 5, 11, 5, 6, 8, 0, 5, 10, 5, 2, 0, 2, 5, - 1, 6, 11, 3, 6, 3, 5, 2, 10, 3, 10, 5, 3, - 1, - 1, - 1, - 1, 5, 8, 9, 5, 2, 8, 5, 6, 2, 3, 8, 2, - 1, - 1, - 1, - 1, 9, 5, 6, 9, 6, 0, 0, 6, 2, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 5, 8, 1, 8, 0, 5, 6, 8, 3, 8, 2, 6, 2, 8, - 1, 1, 5, 6, 2, 1, 6, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 3, 6, 1, 6, 10, 3, 8, 6, 5, 6, 9, 8, 9, 6, - 1, 10, 1, 0, 10, 0, 6, 9, 5, 0, 5, 6, 0, - 1, - 1, - 1, - 1, 0, 3, 8, 5, 6, 10, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 10, 5, 6, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 11, 5, 10, 7, 5, 11, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 11, 5, 10, 11, 7, 5, 8, 3, 0, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 5, 11, 7, 5, 10, 11, 1, 9, 0, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 10, 7, 5, 10, 11, 7, 9, 8, 1, 8, 3, 1, - 1, - 1, - 1, - 1, 11, 1, 2, 11, 7, 1, 7, 5, 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 8, 3, 1, 2, 7, 1, 7, 5, 7, 2, 11, - 1, - 1, - 1, - 1, 9, 7, 5, 9, 2, 7, 9, 0, 2, 2, 11, 7, - 1, - 1, - 1, - 1, 7, 5, 2, 7, 2, 11, 5, 9, 2, 3, 2, 8, 9, 8, 2, - 1, 2, 5, 10, 2, 3, 5, 3, 7, 5, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 8, 2, 0, 8, 5, 2, 8, 7, 5, 10, 2, 5, - 1, - 1, - 1, - 1, 9, 0, 1, 5, 10, 3, 5, 3, 7, 3, 10, 2, - 1, - 1, - 1, - 1, 9, 8, 2, 9, 2, 1, 8, 7, 2, 10, 2, 5, 7, 5, 2, - 1, 1, 3, 5, 3, 7, 5, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 8, 7, 0, 7, 1, 1, 7, 5, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 0, 3, 9, 3, 5, 5, 3, 7, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 8, 7, 5, 9, 7, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 5, 8, 4, 5, 10, 8, 10, 11, 8, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 5, 0, 4, 5, 11, 0, 5, 10, 11, 11, 3, 0, - 1, - 1, - 1, - 1, 0, 1, 9, 8, 4, 10, 8, 10, 11, 10, 4, 5, - 1, - 1, - 1, - 1, 10, 11, 4, 10, 4, 5, 11, 3, 4, 9, 4, 1, 3, 1, 4, - 1, 2, 5, 1, 2, 8, 5, 2, 11, 8, 4, 5, 8, - 1, - 1, - 1, - 1, 0, 4, 11, 0, 11, 3, 4, 5, 11, 2, 11, 1, 5, 1, 11, - 1, 0, 2, 5, 0, 5, 9, 2, 11, 5, 4, 5, 8, 11, 8, 5, - 1, 9, 4, 5, 2, 11, 3, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 2, 5, 10, 3, 5, 2, 3, 4, 5, 3, 8, 4, - 1, - 1, - 1, - 1, 5, 10, 2, 5, 2, 4, 4, 2, 0, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 3, 10, 2, 3, 5, 10, 3, 8, 5, 4, 5, 8, 0, 1, 9, - 1, 5, 10, 2, 5, 2, 4, 1, 9, 2, 9, 4, 2, - 1, - 1, - 1, - 1, 8, 4, 5, 8, 5, 3, 3, 5, 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 4, 5, 1, 0, 5, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 8, 4, 5, 8, 5, 3, 9, 0, 5, 0, 3, 5, - 1, - 1, - 1, - 1, 9, 4, 5, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 4, 11, 7, 4, 9, 11, 9, 10, 11, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 8, 3, 4, 9, 7, 9, 11, 7, 9, 10, 11, - 1, - 1, - 1, - 1, 1, 10, 11, 1, 11, 4, 1, 4, 0, 7, 4, 11, - 1, - 1, - 1, - 1, 3, 1, 4, 3, 4, 8, 1, 10, 4, 7, 4, 11, 10, 11, 4, - 1, 4, 11, 7, 9, 11, 4, 9, 2, 11, 9, 1, 2, - 1, - 1, - 1, - 1, 9, 7, 4, 9, 11, 7, 9, 1, 11, 2, 11, 1, 0, 8, 3, - 1, 11, 7, 4, 11, 4, 2, 2, 4, 0, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 11, 7, 4, 11, 4, 2, 8, 3, 4, 3, 2, 4, - 1, - 1, - 1, - 1, 2, 9, 10, 2, 7, 9, 2, 3, 7, 7, 4, 9, - 1, - 1, - 1, - 1, 9, 10, 7, 9, 7, 4, 10, 2, 7, 8, 7, 0, 2, 0, 7, - 1, 3, 7, 10, 3, 10, 2, 7, 4, 10, 1, 10, 0, 4, 0, 10, - 1, 1, 10, 2, 8, 7, 4, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 4, 9, 1, 4, 1, 7, 7, 1, 3, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 4, 9, 1, 4, 1, 7, 0, 8, 1, 8, 7, 1, - 1, - 1, - 1, - 1, 4, 0, 3, 7, 4, 3, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 4, 8, 7, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 10, 8, 10, 11, 8, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 3, 0, 9, 3, 9, 11, 11, 9, 10, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 1, 10, 0, 10, 8, 8, 10, 11, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 3, 1, 10, 11, 3, 10, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 2, 11, 1, 11, 9, 9, 11, 8, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 3, 0, 9, 3, 9, 11, 1, 2, 9, 2, 11, 9, - 1, - 1, - 1, - 1, 0, 2, 11, 8, 0, 11, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 3, 2, 11, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 2, 3, 8, 2, 8, 10, 10, 8, 9, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 9, 10, 2, 0, 9, 2, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 2, 3, 8, 2, 8, 10, 0, 1, 8, 1, 10, 8, - 1, - 1, - 1, - 1, 1, 10, 2, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 1, 3, 8, 9, 1, 8, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 9, 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, 0, 3, 8, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1, - 1 ] );
function march(f, g, iso) { // -> indexed mesh with gradient normals
  const [nx, ny, nz] = g.n, sx = ny * nz, sy = nz, pos = [], nor = [], idx = [], sgn = iso < 0 ? -1 : 1, t = Math.abs(iso), ex = new Int32Array(nx * ny * nz * 3).fill(-1); const val = o => sgn * f[o];
  const gr = (i, j, k) => { const o = i * sx + j * sy + k; return [(val(i < nx-1 ? o + sx : o) - val(i ? o - sx : o)), (val(j < ny-1 ? o + sy : o) - val(j ? o - sy : o)), (val(k < nz-1 ? o + 1 : o) - val(k ? o - 1 : o))]; };
  const V = (i, j, k, ax) => { const o = i * sx + j * sy + k, e = o * 3 + ax; if (ex[e] >= 0) return ex[e]; const I = i + (ax === 0), J = j + (ax === 1), K = k + (ax === 2), a = val(o), b = val(I * sx + J * sy + K), w = Math.max(0, Math.min(1, (t - a) / (b - a))), p = gr(i, j, k), q = gr(I, J, K);
    pos.push(g.lo[0] + (i + (ax === 0 ? w : 0)) * g.d, g.lo[1] + (j + (ax === 1 ? w : 0)) * g.d, g.lo[2] + (k + (ax === 2 ? w : 0)) * g.d); let x = p[0] + w * (q[0] - p[0]), y = p[1] + w * (q[1] - p[1]), z = p[2] + w * (q[2] - p[2]); const l = -(Math.hypot(x, y, z) || 1); nor.push(x / l, y / l, z / l); return ex[e] = pos.length / 3 - 1; };
  const c = new Float64Array(8), el = new Int32Array(12);
  for (let i = 0; i < nx - 1; i++) for (let j = 0; j < ny - 1; j++) for (let k = 0; k < nz - 1; k++) { const o = i * sx + j * sy + k; c[0] = val(o); c[1] = val(o + sx); c[2] = val(o + sy); c[3] = val(o + sx + sy); c[4] = val(o + 1); c[5] = val(o + sx + 1); c[6] = val(o + sy + 1); c[7] = val(o + sx + sy + 1);
    let b = 0; if (c[0] < t) b |= 1; if (c[1] < t) b |= 2; if (c[2] < t) b |= 8; if (c[3] < t) b |= 4; if (c[4] < t) b |= 16; if (c[5] < t) b |= 32; if (c[6] < t) b |= 128; if (c[7] < t) b |= 64; const m = edgeTable[b]; if (!m) continue;
    if (m & 1) el[0] = V(i, j, k, 0); if (m & 2) el[1] = V(i+1, j, k, 1); if (m & 4) el[2] = V(i, j+1, k, 0); if (m & 8) el[3] = V(i, j, k, 1); if (m & 16) el[4] = V(i, j, k+1, 0); if (m & 32) el[5] = V(i+1, j, k+1, 1); if (m & 64) el[6] = V(i, j+1, k+1, 0); if (m & 128) el[7] = V(i, j, k+1, 1); if (m & 256) el[8] = V(i, j, k, 2); if (m & 512) el[9] = V(i+1, j, k, 2); if (m & 1024) el[10] = V(i+1, j+1, k, 2); if (m & 2048) el[11] = V(i, j+1, k, 2);
    for (let q = b * 16; triTable[q] !== -1; q += 3) idx.push(el[triTable[q]], el[triTable[q+1]], el[triTable[q+2]]); }
  return { pos: Float32Array.from(pos), nor: Float32Array.from(nor), idx: Uint32Array.from(idx) };
}

/* ---------- messages ---------- */
if (typeof self !== 'undefined' && typeof process === 'undefined') self.onmessage = ev => {
  const j = ev.data, tick = p => postMessage({ id: j.id, tick: p });
  try { let r, tf = [];
    if (j.op === 'eri') { const b = buildShells(j.Z, j.xyz, j.set), P = allPairs(b.shells), c = eriRows(b, P, schwarz(P), j.part, j.parts, tick); r = c; for (const [I, V] of c) tf.push(I.buffer, V.buffer); }
    else if (j.op === 'scf') { const n = buildShells(j.Z, j.xyz, j.set).n, e = new Float64Array(eriSize(n)); for (const ch of j.eri) for (const [I, V, m] of ch) for (let i = 0; i < m; i++) e[I[i]] = V[i]; r = rhf(j, e, tick); }
    else if (j.op === 'mesh') { const g = makeGrid(j.xyz, j.pad || 6, j.max || 180000), f = field({ ...j, grid: g }), iso = j.iso || isoFor(f, j.frac || .85, 2), M = [march(f, g, iso)]; if (!j.dens) M.push(march(f, g, -iso)); r = { M, iso }; }
    else if (j.op === 'esp') r = espAt(j, j.pts, tick);
    else if (j.op === 'orb') { const o = orbField(j), iso = isoFor(o.f, j.frac || .85, 2); r = { M: [march(o.f, o.grid, iso), march(o.f, o.grid, -iso)], iso, ext: o.ext, cloud: orbCloud(j) }; const R = radial(j.n, j.l, j.Z); r.rad = Array.from({ length: 160 }, (_, i) => { const x = (i + .5) * o.ext / 160; return [x, (R(x) * x) ** 2]; }); }
    postMessage({ id: j.id, r }, tf);
  } catch (e) { postMessage({ id: j.id, err: String(e.message || e) }); }
};
if (typeof module !== 'undefined') module.exports = { buildShells, allPairs, schwarz, eriRows, eriSize, rhf, field, makeGrid, march, isoFor, espAt, orbField, orbCloud, radial, ylm, oneE, A2B };
