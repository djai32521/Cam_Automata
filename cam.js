/* cam.js — 캠 셈. 화면의 나무 조각, 인형의 움직임, 소리, 판정, 귀띔이 모두 이 파일의 숫자를 쓴다.
   길이는 mm. 캠은 1도마다 반지름 하나(360개)이고, 각도는 맨 위에서 시계 방향으로 잰다.
   캠은 시계 반대 방향으로 돈다. 그래서 φ도 돌리면 φ 자리의 나무가 맨 위, 바퀴 밑으로 온다(3시 자리 나무는 3박에 온다). */
export const N = 360, RMIN = 14, RMAX = 40, ROLL = 5, STEEP = 60, TIP = 2.5, BEAT = 30;
export const RAD = Math.PI / 180, mod = (a, n = N) => ((a % n) + n) % n, near = (d) => mod(d + 180) - 180;
const sin = (a) => Math.sin(a * RAD), cos = (a) => Math.cos(a * RAD), lid = (v, a = RMIN, b = RMAX) => Math.max(a, Math.min(b, v));
export const round = (r) => new Float64Array(N).fill(r);
/** 가운데에서 e만큼 비껴 끼운 둥근 판(at 쪽이 가장 높다) */
export const offset = (R, e, at = 0) => Float64Array.from({ length: N }, (_, i) => e * cos(i - at) + Math.sqrt(R * R - (e * sin(i - at)) ** 2));
/** 열쇠 점 [박, 반지름] 사이를 부드럽게(s) 또는 곧게(l) 이은 모양 */
export const shape = (K, kind = "s") => Float64Array.from({ length: N }, (_, i) => { const b = i / BEAT, n = K.length; for (let k = 0; k < n; k++) { const p = K[k], q = K[(k + 1) % n], w = mod(q[0] - p[0], 12) || 12, d = mod(b - p[0], 12); if (d <= w) { const u = d / w; return p[1] + (q[1] - p[1]) * (kind === "l" ? u : u * u * (3 - 2 * u)); } } return K[0][1]; });
export const turn = (c, deg) => Float64Array.from(c, (_, i) => c[mod(i - Math.round(deg))]), flip = (c) => Float64Array.from(c, (_, i) => c[mod(-i)]);
/** 다각형 넓이(mm²). 깎아 낸 톱밥과 바른 반죽의 양이 여기서 나온다 */
export const area = (c) => { let s = 0; for (let i = 0; i < N; i++) s += c[i] * c[(i + 1) % N]; return (s * Math.sin(RAD)) / 2; };

/* ---- 둥근 바퀴가 얹히는 높이 ----
   바퀴는 위에서 곧게 내려와 나무에 처음 닿는 자리에서 멈춘다. 모서리(점)와 변(선) 둘 다에 닿을 수 있다.
   바퀴보다 좁은 홈에서는 양쪽 어깨에 먼저 닿으므로 바닥까지 들어가지 못한다. */
export function height(c, phi, rho = ROLL, at = 0) {
  const d0 = phi + at, lim = rho >= RMIN ? 90 : Math.asin(rho / RMIN) / RAD + 1.5, a0 = Math.ceil(d0 - lim), a1 = Math.floor(d0 + lim); let h = -1e9, px = NaN, py = 0;
  for (let k = a0; k <= a1; k++) {
    const r = c[mod(k)], x = r * sin(k - d0), y = r * cos(k - d0);
    if (Math.abs(x) <= rho && y > 0) { const v = y + Math.sqrt(rho * rho - x * x); if (v > h) h = v; }
    if (px === px) { const ex = x - px, ey = y - py, l = Math.hypot(ex, ey); if (ex > 1e-9) { const nx = -ey / l, ny = ex / l, u = -(px + rho * nx) / ex; if (u > 0 && u < 1) { const v = py + u * ey + rho * ny; if (v > h) h = v; } } } // 변에 닿는 경우(바깥쪽 법선)
    px = x; py = y; }
  return h;
}
/** 한 바퀴 동안 막대가 오른 높이(바닥 0, 꼭대기 26). 1도마다 하나 */
export const lifts = (c, rho = ROLL, at = 0) => Float64Array.from({ length: N }, (_, i) => height(c, i, rho, at) - rho - RMIN);
export const look = (L, phi) => { const p = mod(phi), i = Math.floor(p), f = p - i; return L[i % N] + (L[(i + 1) % N] - L[i % N]) * f; };
/** 오르막이 얼마나 가파른가(도, 3도 동안의 평균). 막대가 위로 오르지 못하고 옆으로 밀리는 정도 */
export const steep = (L, i, rho = ROLL) => { const a = L[mod(i - 1)], b = L[mod(i + 2)]; return Math.atan2((b - a) / 3 / RAD, (a + b) / 2 + rho + RMIN) / RAD; };
/** 막대가 걸리는 첫 자리(없으면 null) */
export function jam(L, rho = ROLL, from = 0) { for (let k = 0; k < N; k++) { const i = mod(from + k), a = steep(L, i, rho); if (a > STEEP) return { i, a }; } return null; }
/** p보다 크게 오르내린 봉우리와 골짜기를 차례로. 잔떨림은 세지 않는다 */
export function zig(L, p) { let m = 0; for (let i = 1; i < N; i++) if (L[i] > L[m]) m = i; const out = []; let hi = { i: m, v: L[m] }, lo = { i: m, v: L[m] }, up = true; for (let k = 1; k <= N; k++) { const i = mod(m + k), v = L[i]; if (up) { if (v >= hi.v) hi = { i, v }; else if (hi.v - v >= p) { out.push({ k: "hi", ...hi }); up = false; lo = { i, v }; } } else { if (v < lo.v) lo = { i, v }; else if (v - lo.v >= p) { out.push({ k: "lo", ...lo }); up = true; hi = { i, v }; } } } return out; }
/** 골짜기마다 깊이 = 양옆 봉우리 가운데 낮은 쪽에서 잰 값 */
export function dips(L, p) { const z = zig(L, p), n = z.length; return z.map((e, j) => (e.k === "lo" ? { i: e.i, v: e.v, from: z[mod(j - 1, n)], to: z[mod(j + 1, n)], deep: Math.min(z[mod(j - 1, n)].v, z[mod(j + 1, n)].v) - e.v } : null)).filter(Boolean); }
/** 봉우리 끝(1mm 내려온 때)에서 바닥(1mm 남은 때)까지 걸린 각도 */
export function fall(L, hi, lo) { let i = hi; const a = L[hi] - 1, b = L[lo] + 1, w = mod(lo - hi) || N; let s = null; for (let k = 0; k <= w; k++) { const v = L[mod(i + k)]; if (v > a) s = k; if (v <= b) return k - (s ?? 0); } return w; }
/** 나무가 부딪는 순간: 내려가던(또는 쉬던) 막대가 갑자기 밀려 올라가는 자리. 세기는 빠르기가 바뀐 만큼(mm/도) */
export function knocks(L, min = 0.3) { const v = Array.from({ length: N }, (_, i) => L[(i + 1) % N] - L[i]), raw = []; for (let i = 0; i < N; i++) { const s = v[i] - v[mod(i - 2)]; if (s >= min) raw.push({ i, s, drop: -Math.min(0, v[mod(i - 2)], v[mod(i - 3)]) }); } const out = []; for (const r of raw) { const q = out.at(-1); if (q && r.i - q.i <= 5) { if (r.s > q.s) Object.assign(q, r); } else out.push({ ...r }); } if (out.length > 1 && out[0].i + N - out.at(-1).i <= 5) { const z = out.pop(); if (z.s > out[0].s) out[0] = z; } return out; }

/* ---- 깎기와 메우기 ---- 줄칼 끝은 반지름 2.5mm로 둥글다. 손가락이 가리키는 곳이 칼끝이고, 그 바깥 나무가 떨어져 나간다 */
export function cut(c, th, r, tip = TIP) { r = lid(r); const d = r + tip, w = Math.asin(tip / d) / RAD, a0 = Math.ceil(th - w), a1 = Math.floor(th + w); let hit = false; for (let k = a0; k <= a1; k++) { const a = k - th, e = tip * tip - (d * sin(a)) ** 2; if (e < 0) continue; const v = Math.max(RMIN, d * cos(a) - Math.sqrt(e)), i = mod(k); if (v < c[i] - 1e-9) { c[i] = v; hit = true; } } return hit; }
/** 톱밥 반죽. left는 남은 반죽(mm²), 쓴 양을 돌려준다 */
export function fill(c, th, r, left = Infinity, tip = TIP) { r = lid(r); const d = r - tip, w = Math.asin(tip / d) / RAD, a0 = Math.ceil(th - w), a1 = Math.floor(th + w), A = area(c), old = []; for (let k = a0; k <= a1; k++) { const a = k - th, e = tip * tip - (d * sin(a)) ** 2; if (e < 0) continue; const v = Math.min(RMAX, d * cos(a) + Math.sqrt(e)), i = mod(k); if (v > c[i] + 1e-9) { old.push([i, c[i], v]); c[i] = v; } } let use = area(c) - A; if (use > left) { const q = left / use; for (const [i, a, b] of old) c[i] = a + (b - a) * q; use = Math.min(left, area(c) - A); } return use; }
/** 칼끝을 (각도, 반지름)에서 다른 곳으로 끌기 */
export function stroke(c, a, b, f) { const dt = near(b[0] - a[0]), n = Math.max(1, Math.ceil(Math.max(Math.abs(dt) / 0.5, Math.abs(b[1] - a[1]) / 0.4))); for (let k = 0; k <= n; k++) f(c, a[0] + (dt * k) / n, a[1] + ((b[1] - a[1]) * k) / n); }
