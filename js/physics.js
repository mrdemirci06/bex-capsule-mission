import { GRAVITY, ROPE } from './config.js';

// ---------- FİZİK: Verlet nokta + ip (çekim kirişi) ----------
// Her nokta: şimdiki konum (x,y), önceki konum (px,py), sabit mi (pinned)
export function makePoint(x, y, pinned=false) { return { x, y, px:x, py:y, pinned }; }

export class Rope {
  constructor(anchor, endPoint, length) {
    this.anchor = anchor;          // sabit kanca noktası
    this.end = endPoint;           // kapsül noktası (paylaşılır)
    this.restLen = length / ROPE.segments;   // parça uzunluğu
    this.points = [makePoint(anchor.x, anchor.y, true)];
    for (let i = 1; i < ROPE.segments; i++) {
      const t = i / ROPE.segments;
      this.points.push(makePoint(anchor.x + (endPoint.x-anchor.x)*t, anchor.y + (endPoint.y-anchor.y)*t));
    }
    this.points.push(endPoint);
    this.tension = 0;              // 0 = gevşek, 1 = çok gergin (görsel için)
    this.cutIndex = -1;            // -1 = sağlam; i = i ile i+1 arasındaki parça kesildi
    this.fade = 1;                 // kesilince 1 → 0 solar
  }
  get alive() { return this.cutIndex < 0; }
  integrate(dt) {
    for (const p of this.points) {
      if (p.pinned || p === this.end) continue;
      const vx = (p.x - p.px) * ROPE.damping, vy = (p.y - p.py) * ROPE.damping;
      p.px = p.x; p.py = p.y;
      p.x += vx; p.y += vy + GRAVITY * dt * dt;
    }
  }
  satisfy() {
    let total = 0;
    for (let i = 0; i < this.points.length - 1; i++) {
      if (i === this.cutIndex) continue;          // kesik parça: kısıt yok
      const a = this.points[i], b = this.points[i+1];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1e-6;
      const diff = (d - this.restLen) / d;
      total += Math.max(0, d / this.restLen - 1);
      const wa = a.pinned ? 0 : (a === this.end ? 0.25 : 1);
      const wb = b.pinned ? 0 : (b === this.end ? 0.25 : 1);
      const ws = wa + wb || 1;
      a.x += dx * diff * (wa/ws); a.y += dy * diff * (wa/ws);
      b.x -= dx * diff * (wb/ws); b.y -= dy * diff * (wb/ws);
    }
    this.tension = this.alive ? Math.min(1, Math.max(0, total - 0.12) * 2.2) : 0;   // asılı dururkenki doğal gerilme sayılmaz
  }
  // Sapan (elastik) etkisi: kanca–kapsül düz mesafesi ip uzunluğunu aşarsa, kapsüle kancaya doğru geri çekme hızı ver
  slingshot(dt) {
    if (!this.alive) return;
    const e = this.end, a = this.anchor;
    const dx = a.x - e.x, dy = a.y - e.y, d = Math.hypot(dx, dy) || 1e-6;
    const restTotal = this.restLen * ROPE.segments;
    const over = d - restTotal;
    if (over > 0.3) {   // küçük doğal esnemeler sayılmaz (yoksa sarkaç her salınımda enerji kazanır)
      const k = Math.min(over - 0.3, 1.2) * ROPE.elastic * dt;   // fazla gerilme kadar geri çekme
      e.px -= (dx / d) * k; e.py -= (dy / d) * k;           // Verlet'te "hız" = x - px → px'i azaltmak hız eklemek demek
    }
  }
  cut(i) {
    if (!this.alive) return false;
    this.cutIndex = i;
    // Kapsül tarafındaki uç artık kapsülü çekmesin: paylaşılan noktayı kopyayla değiştir
    const e = this.end; this.points[this.points.length-1] = makePoint(e.x, e.y); this.points[this.points.length-1].px = e.px; this.points[this.points.length-1].py = e.py;
    this.end = null;
    return true;
  }
}

export function integratePoint(p, dt) {
  const vx = (p.x - p.px) * 0.999, vy = (p.y - p.py) * 0.999;
  p.px = p.x; p.py = p.y;
  p.x += vx; p.y += vy + GRAVITY * dt * dt;
}
// İki doğru parçası kesişiyor mu? (p1-p2 ile p3-p4)
export function segIntersect(p1, p2, p3, p4) {
  const d = (p2.x-p1.x)*(p4.y-p3.y) - (p2.y-p1.y)*(p4.x-p3.x);
  if (Math.abs(d) < 1e-9) return false;
  const u = ((p3.x-p1.x)*(p4.y-p3.y) - (p3.y-p1.y)*(p4.x-p3.x)) / d;
  const v = ((p3.x-p1.x)*(p2.y-p1.y) - (p3.y-p1.y)*(p2.x-p1.x)) / d;
  return u >= 0 && u <= 1 && v >= 0 && v <= 1;
}
// Bir noktanın doğru parçasına uzaklığı (tolerans için)
export function segDist(p, a, b) {
  const dx = b.x-a.x, dy = b.y-a.y, l2 = dx*dx+dy*dy || 1e-9;
  const t = Math.max(0, Math.min(1, ((p.x-a.x)*dx + (p.y-a.y)*dy) / l2));
  return Math.hypot(p.x - (a.x+dx*t), p.y - (a.y+dy*t));
}
