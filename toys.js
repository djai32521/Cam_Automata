/* toys.js — 진열창의 장난감 아홉 개: 처음 상태, 손님의 주문, 판정, 까닭, 귀띔.
   판정은 모두 cam.js가 셈한 막대 높이(한 바퀴, 1도마다)에서만 나온다. */
import * as C from "./cam.js"; const { N, RMIN, ROLL, BEAT, mod, near } = C;
export const TOL = 2, SLIP = 6; // 춤 띠의 폭: 위아래 2mm, 앞뒤 6도(0.2박)
/** 본보기 춤 둘레의 띠 [아래, 위] */
export const band = (T, tol = TOL) => Array.from({ length: N }, (_, i) => { let a = 1e9, b = -1e9; for (let k = -SLIP; k <= SLIP; k++) { const v = T[mod(i + k)]; a = Math.min(a, v); b = Math.max(b, v); } return [a - tol, b + tol]; });
/** 띠에서 가장 많이 벗어난 자리 */
export const off = (L, B) => { let w = { i: 0, d: 0 }; for (let i = 0; i < N; i++) { const d = L[i] > B[i][1] ? L[i] - B[i][1] : L[i] < B[i][0] ? B[i][0] - L[i] : 0; if (d > w.d) w = { i, d, up: L[i] > B[i][1] }; } return w; };
const dent = (c, at, half, deep, wedge) => { for (let k = -half; k <= half; k++) { const u = 1 - Math.abs(k) / half, i = mod(at + k); c[i] = Math.max(RMIN, c[i] - deep * (wedge ? u : u * u * (3 - 2 * u))); } return c; };
const top = (i = 0, roll = ROLL, at = 0) => ({ cam: i, roll, at });

/* ---- 나무 조각들 ---- */
const S = C.shape, GOOSE = S([[2.2, 18], [4, 34], [6.5, 34], [8, 18]]), GOOSE0 = S([[1.5, 18], [1.8, 39], [8.5, 39], [8.8, 18]], "l");
export const BAND = { pear: S([[2, 17], [4, 37], [5, 37], [7, 17]]), two: S([[0, 17], [3, 37], [6, 17], [9, 37]]), three: S([[0, 18], [2, 36], [4, 18], [6, 36], [8, 18], [10, 36]]), slow: S([[0.6, 16], [10.6, 38], [11.9, 16]], "l"), quick: S([[0.1, 16], [1.5, 38], [11.4, 16]], "l"), wave: C.offset(27, 11, 90), rest: S([[1, 37], [5.4, 37], [6.8, 17], [11.6, 17]]) };
const BSET = [["wave", "slow", "quick", "two"], ["pear", "rest", "slow", "three"], ["two", "quick", "wave", "pear"], ["rest", "slow", "quick", "three"], ["three", "two", "pear", "rest"]], BORD = [[2, 0, 3, 1], [1, 3, 0, 2], [3, 2, 1, 0], [1, 2, 3, 0], [2, 3, 0, 1]];
const CROC = S([[10.9, 17], [11.7, 36], [0.3, 36], [1.1, 17]]), DUCK = S([[10.9, 36], [11.7, 17], [0.3, 17], [1.1, 36]]), BELL = S([[0.5, 17], [11.9, 36]], "l");
export const SEA = C.offset(27, 9, 90); const SEA0 = (() => { const c = Float64Array.from(SEA); dent(c, 20, 7, 12, true); dent(c, 236, 8, 11, true); return dent(c, 150, 32, 8); })();
const HEN = [[90, 212, 300, 12, 11, 3], [150, 30, 270, 12, 11, 6], [270, 40, 140, 10, 9.2, 3]].map(([w, a, b, g, d, e]) => { const c = C.round(34), m = mod(a + near(b - a) / 2); dent(c, w, 50, 14); dent(c, a, g, d, true); dent(c, b, g, d, true); for (const q of e > 5 ? [a + 36, b - 36] : [m, w + 66, b + 27]) dent(c, Math.round(q), e, e > 3 ? 7.5 : 8, true); return c; });
export const WHEELS = [1.2, 3, 5, 8, 11, 14];
export const DRAW = { wave: C.offset(27, 12, 0), slow: S([[0.6, 15], [11.4, 39]], "l"), two: S([[0, 16], [3, 38], [6, 16], [9, 38]]), pear: S([[6.4, 15], [8, 39], [9, 39], [10.6, 15]]), rest: S([[1.4, 15], [3, 39], [7, 39], [8.6, 15]]) }, DKEY = Object.keys(DRAW);
/** 하마의 주문 후보: [캠, 뒤집기] 두 장 */
const HSET = [[["slow", 0], ["pear", 0]], [["rest", 1], ["two", 0]], [["slow", 1], ["rest", 0]], [["wave", 0], ["pear", 1]]];

/* ---- 장난감 ---- kind: carve 깎기, fill 메우기, pick 고르기, turn 각도 돌리기 */
export const TOYS = [
  { id: "goose", kind: "carve", cams: () => [Float64Array.from(GOOSE0)], rods: () => [top()], want: () => [C.lifts(GOOSE)], sol: () => GOOSE },
  { id: "band", kind: "pick", pics: 5, cams: (v) => BSET[v].map((k) => BAND[k]), slots: 4, want: (v) => BORD[v].map((j) => C.lifts(BAND[BSET[v][j]])), ans: (v) => BORD[v] },
  { id: "mole", kind: "carve", cams: () => [C.round(34)], rods: () => [top()], sol: () => S([[0, 34], [3, 19], [6, 34], [9, 19]]) },
  { id: "pecker", kind: "carve", cams: () => [C.round(38)], rods: () => [top()], sol: () => S([[0.5, 17], [11.9, 37]], "l") },
  { id: "clap", kind: "turn", cams: () => [CROC, DUCK, BELL], rods: () => [top(0), top(1), top(2)], rot: () => [60, 195, 255], sol: () => [0, 0, 345] },
  { id: "boat", kind: "fill", cams: () => [Float64Array.from(SEA0)], rods: () => [top()], want: () => [C.lifts(SEA)], sol: () => SEA, putty: 150, guide: [[112, 188]] },
  { id: "hen", kind: "pick", pics: 3, cams: (v) => [HEN[v]], slots: 2, ans: (v) => [[5, 1], [5, 2], [4, 1]][v] },
  { id: "fish", kind: "carve", cams: () => [C.round(36)], rods: () => [top(0), top(0, ROLL, 90)], sol: () => S([[0.1, 31], [1.3, 17], [1.9, 17], [3.1, 31], [4.1, 31], [5.5, 17], [9.9, 17], [11.3, 31]]), gates: [[0, 3, 4, 1], [1, 3, 4, 0], [0, 8.5, 9.5, 0], [1, 8.5, 9.5, 1], [0, 1.4, 1.8, 0]], hi: 13, lo: 8 },
  { id: "hippo", kind: "pick", pics: 4, cams: () => DKEY.map((k) => DRAW[k]), slots: 2, flip: true, want: (v) => [mean(...HSET[v].map(([k, f]) => C.lifts(f ? C.flip(DRAW[k]) : DRAW[k])))], ans: (v) => HSET[v].map(([k, f]) => DKEY.indexOf(k) + (f ? 10 : 0)) },
];
export const toy = (id) => TOYS.find((t) => t.id === id), mean = (a, b) => Float64Array.from(a, (v, i) => (v + b[i]) / 2);
/** 처음 상태. v = 몇 번째 문제인가(고르기에서 틀리면 바뀐다) */
export const start = (t, v = 0) => ({ id: t.id, v: t.pics ? v % t.pics : 0, cams: t.cams(t.pics ? v % t.pics : 0).map((c) => Float64Array.from(c)), rot: t.rot?.() ?? [], pick: Array(t.slots ?? 0).fill(null), putty: t.putty ?? 0 });
export const ready = (t, st) => st.pick.every((p) => p != null);

/** 한 바퀴의 기록: 막대마다 높이, 바퀴 크기, 첫 걸림 */
export function record(t, st) { let R;
  if (t.id === "band") R = st.pick.map((p) => ({ c: st.cams[p], roll: ROLL, at: 0 })); else if (t.id === "hen") R = st.pick.map((p) => ({ c: st.cams[0], roll: WHEELS[p], at: 0 })); else if (t.id === "hippo") R = st.pick.map((p) => ({ c: p >= 10 ? C.flip(st.cams[p - 10]) : st.cams[p], roll: ROLL, at: 0 })); else R = t.rods().map((r) => ({ c: t.kind === "turn" ? C.turn(st.cams[r.cam], st.rot[r.cam]) : st.cams[r.cam], roll: r.roll, at: r.at }));
  const L = R.map((r) => (r.c ? C.lifts(r.c, r.roll, r.at) : new Float64Array(N))); let jam = null; for (const [j, l] of L.entries()) { const q = R[j].c && C.jam(l, R[j].roll); if (q && (!jam || q.i < jam.i)) jam = { j, ...q }; } return { R, L, jam, sum: t.id === "hippo" ? mean(L[0], L[1]) : null }; }
const beat = (i) => mod(i) / BEAT, peak = (L) => { let m = 0; for (let i = 1; i < N; i++) if (L[i] > L[m]) m = i; return m; };
/** 손뼉: 두 손이 함께 가장 높은 때. 손 높이는 0~1, 오리 팔은 지렛대라 막대가 내려갈수록 올라간다 */
export function hands(L) { const A = norm(L[0]), B = norm(L[1]).map((v) => 1 - v); let m = 0, v = -1; for (let i = 0; i < N; i++) { const q = Math.min(A[i], B[i]); if (q > v + 1e-9) { v = q; m = i; } } let z = m; while (Math.min(A[mod(z + 1)], B[mod(z + 1)]) > v - 0.02 && z - m < 90) z++; return { A, B, i: mod(Math.round((m + z) / 2)), v }; }
const norm = (L) => { const a = Math.min(...L), b = Math.max(...L); return Float64Array.from(L, (v) => (v - a) / (b - a || 1)); };
/** 판정. bad는 [이름, 값…] 목록이고, 글은 i18n이 붙인다. i는 그 일이 일어난 각도 */
export function judge(t, rec) { const bad = [], L = rec.L[0]; if (rec.jam) bad.push({ k: "jam", i: rec.jam.i, j: rec.jam.j, a: rec.jam.a });
  if (t.want && t.id !== "band") { const w = t.want(rec.v ?? 0)[0], l = rec.sum ?? L, o = off(l, band(w)); if (o.d > 0) bad.push({ k: o.up ? "high" : "low", i: o.i, got: l[o.i], want: w[o.i] }); }
  if (t.id === "band") { const W = t.want(rec.v); let n = 0, f = null; rec.L.forEach((l, j) => { const o = off(l, band(W[j])); if (o.d > 0) { f ??= { j, i: o.i, got: l[o.i], want: W[j][o.i] }; } else n++; }); if (f) bad.push({ k: "mate", n, ...f }); }
  if (t.id === "mole") { const d = C.dips(L, 3), raw = C.dips(rec.R[0].c, 9), deep = d.filter((q) => q.deep >= 9), tight = raw.find((q) => !deep.some((e) => Math.abs(near(e.i - q.i)) < 25)); if (deep.length !== 2 || d.length !== 2) { if (tight && deep.length < 2) bad.push({ k: "tight", i: tight.i, cut: tight.deep, got: Math.max(0, Math.min(tight.from.v, tight.to.v) - RMIN - L[tight.i]) }); else bad.push({ k: "nods", n: deep.length, m: d.length - deep.length, i: (d.find((q) => q.deep < 9) ?? d[0])?.i ?? 0 }); } else { const g = mod(d[1].i - d[0].i) / BEAT; if (g < 5 || g > 7) bad.push({ k: "gap", i: d[1].i, a: Math.min(g, 12 - g), b: Math.max(g, 12 - g) }); } }
  if (t.id === "pecker") { const d = C.dips(L, 2.5); if (d.length !== 1) bad.push({ k: "pecks", n: d.length, i: d[1]?.i ?? 0 }); else { const q = d[0], f = C.fall(L, q.from.i, q.i); if (q.deep < 14) bad.push({ k: "shallow", i: q.i, got: q.deep }); else if (f > BEAT) bad.push({ k: "lazy", i: q.i, b: f / BEAT, got: q.deep }); } }
  if (t.id === "clap") { const h = hands(rec.L), k = C.knocks(rec.L[2], 0.6).sort((a, b) => b.s - a.s)[0]; if (h.v < 0.9) bad.push({ k: "miss", i: peak(h.A), a: beat(peak(h.A)), b: beat(peak(h.B)) }); else { const d = near(k.i - h.i); if (Math.abs(d) > 21) bad.push({ k: "bell", i: k.i, d: d / BEAT, a: beat(h.i), b: beat(k.i) }); } }
  if (t.id === "hen") for (const [j, want] of [[0, 1], [1, 3]]) { const d = C.dips(rec.L[j], 3), n = d.filter((q) => q.deep >= 5.5).length, m = d.length - n; if (n !== want || m) bad.push({ k: j ? "chick" : "hen", j, n, m, i: (d.find((q) => q.deep < 5.5) ?? d.at(-1))?.i ?? 0 }); }
  if (t.gates) for (const [g, [j, a, b, up]] of t.gates.entries()) { const l = rec.L[j]; let w = null; for (let i = Math.round(a * BEAT); i <= b * BEAT; i++) { const v = l[mod(i)], d = up ? t.hi - v : v - t.lo; if (d > 0 && (!w || d > w.d)) w = { i: mod(i), d, got: v }; } if (w) bad.push({ k: "gate", g, j, up, a, b, i: w.i, got: w.got }); }
  return { ok: !bad.length, bad }; }
export const check = (t, st) => { const r = record(t, st); r.v = st.v; return { ...judge(t, r), rec: r }; };
/** 답을 그대로 놓은 상태(검사와 마지막 귀띔이 쓴다) */
export function solved(t, st) { const s = { ...st, cams: st.cams.map((c) => Float64Array.from(c)), rot: [...st.rot], pick: [...st.pick] }; if (t.kind === "pick") s.pick = [...t.ans(st.v)]; else if (t.kind === "turn") s.rot = [...t.sol()]; else { const g = t.sol(), c = s.cams[0]; for (let i = 0; i < N; i++) c[i] = t.kind === "fill" ? Math.max(c[i], g[i]) : Math.min(c[i], g[i]); } return s; }
