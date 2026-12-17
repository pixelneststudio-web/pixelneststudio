(() => {
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tall = innerHeight > innerWidth, name = tall ? 'tall' : 'wide';

// Background video. Loaded as a blob so it loops smoothly on a simple local server.
const v = document.getElementById('bg');
v.poster = `assets/${name}.jpg`; v.muted = true;
const saved = () => { try { return +sessionStorage.getItem('vt') || 0; } catch { return 0; } };
v.addEventListener('loadedmetadata', () => { v.currentTime = saved() % v.duration; });
addEventListener('pagehide', () => { try { sessionStorage.setItem('vt', v.currentTime); } catch {} });
const play = () => { if (!still) v.play().catch(() => {}); };
fetch(`assets/${name}.mp4`).then(r => r.blob()).then(b => { v.src = URL.createObjectURL(b); play(); });
addEventListener('pointerdown', play, {passive:true});

const veil = document.getElementById('veil'), cv = document.getElementById('petals'), ctx = cv.getContext('2d');
const rnd = (a,b) => a + Math.random()*(b-a);
let w, h, petals = [], start = performance.now(), touch = {x:0,y:0,until:0};

// pre-drawn petals and small 4-petal blossoms, in the video's pinks
const sprites = ['#ff4d9a','#ff7ab8','#ffb3d5','#ffffff','#ff2f86'].flatMap(col => [1,4].map(n => {
  const c = document.createElement('canvas'); c.width = c.height = 40;
  const g = c.getContext('2d'); g.translate(20,20); g.fillStyle = col;
  for (let i=0;i<n;i++){ g.beginPath(); g.ellipse(0, n>1?-9:0, n>1?6:8, n>1?9:17, 0, 0, 7); g.fill(); g.rotate(Math.PI/2); }
  if (n>1){ g.fillStyle='#fff3b0'; g.beginPath(); g.arc(0,0,3,0,7); g.fill(); }
  return c;
}));

// one solid, readable name; petals are sampled from the same shape
function textPoints(){
  if (document.body.dataset.page !== 'home') return [];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', {willReadFrequently:true});
  const lines = w < 700 ? ['Pixel','Nest','Studio'] : ['PixelNest','Studio'];
  const font = z => `600 ${z}px Poppins, sans-serif`;
  g.font = font(100);
  if ('letterSpacing' in g) g.letterSpacing = '6px';
  const size = Math.min(w < 700 ? h*.125 : h*.22, 100 * w*.84 / Math.max(...lines.map(t => g.measureText(t).width)));
  g.font = font(size); g.textAlign = 'center'; g.textBaseline = 'middle';
  if ('letterSpacing' in g) g.letterSpacing = `${size*.07}px`;
  lines.forEach((t,i) => g.fillText(t, w/2, h*(w < 700 ? .17 : .22) + i*size*1.08));
  const data = g.getImageData(0,0,w,h).data, gap = Math.max(4, Math.round(size/23)), pts = [];
  for (let y=0;y<h;y+=gap) for (let x=0;x<w;x+=gap) if (data[(y*w+x)*4+3] > 160) pts.push({x,y,gap});
  return pts;
}
function build(){
  w = innerWidth; h = cv.clientHeight;
  const d = Math.min(devicePixelRatio||1, 2);
  cv.width = w*d; cv.height = h*d; ctx.setTransform(d,0,0,d,0,0);
  const make = p => ({tx:p.x, ty:p.y, gap:p.gap||6, x:rnd(-w,-20), y:rnd(0,h*.7),
    img:sprites[Math.random()*sprites.length|0], delay:p.x/w*1.2 + rnd(0,.8), rot:rnd(0,6), seed:rnd(0,6), vx:0, vy:0});
  petals = textPoints().map(make);
  for (let i=0;i<50;i++) petals.push({...make({x:0,y:0}), free:true, x:rnd(0,w), y:rnd(0,h)});
  start = performance.now();
}
// cycle (seconds): 0-4 gather, 4-8 hold the name, 8-11 blow away
const CYCLE = 13, ease = k => 1 - Math.pow(1 - Math.max(0, Math.min(1,k)), 3);
function draw(now){
  const t = still ? 6 : ((now - start)/1000) % CYCLE, s = now/1000;
  const fade = 1 - Math.min(1, scrollY/(h*.5));
  ctx.clearRect(0,0,w,h);
  // soft dark backdrop so the flower letters stand out from the video
  if (document.body.dataset.page === 'home'){
    const k = ease(t/3) * (1 - Math.max(0, Math.min(1, t-8))) * fade, cy = h*(w < 700 ? .29 : .3);
    const g = ctx.createRadialGradient(w/2,cy,0,w/2,cy,Math.max(w*.7,h*.28));
    g.addColorStop(0,`rgba(3,14,3,${.68*k})`); g.addColorStop(1,'rgba(3,14,3,0)');
    ctx.fillStyle = g; ctx.fillRect(0,0,w,h);
  }
  for (const p of petals){
    let x, y, size, a = 1;
    if (p.free){
      p.x += 1 + Math.sin(s+p.seed)*.6; p.y += Math.sin(s*1.4+p.seed)*.7 + .15;
      if (p.x > w+20) p.x = -20; if (p.y > h+20) p.y = -20;
      x = p.x; y = p.y; size = 12; a = .85;
    } else {
      const inK = ease((t - p.delay)/2.4), outK = Math.max(0, (t - 8 - p.delay*.6)/2.2);
      x = p.x + (p.tx - p.x)*inK; y = p.y + (p.ty - p.y)*inK;
      y += Math.sin(inK*Math.PI*2 + p.seed)*60*(1-inK) + Math.sin(s*2+p.seed)*1.2;
      x += outK*outK*w*1.3; y -= outK*(90 + Math.sin(p.seed*3)*120) + Math.sin(s*3+p.seed)*30*outK;
      size = p.gap*(1.75 + (1-inK)*2); a = Math.min(1, inK*3)*(1 - Math.max(0,outK-.6));
    }
    const dx = x + p.vx - touch.x, dy = y + p.vy - touch.y, m = Math.hypot(dx,dy) || 1;
    if (now < touch.until && m < 90){ p.vx += dx/m*5; p.vy += dy/m*5; }
    p.vx *= .9; p.vy *= .9;
    ctx.save(); ctx.globalAlpha = a * (p.free ? 1 - (1-fade)*.6 : fade);
    ctx.translate(x+p.vx, y+p.vy); ctx.rotate(p.rot + Math.sin(s*2+p.seed)*.6);
    ctx.drawImage(p.img, -size/2, -size/2, size, size); ctx.restore();
  }
  if (!still) requestAnimationFrame(draw);
}
const poke = (x,y) => { touch = {x, y, until:performance.now()+500}; };
addEventListener('pointerdown', e => poke(e.clientX,e.clientY), {passive:true});
addEventListener('pointermove', e => poke(e.clientX,e.clientY), {passive:true});
addEventListener('touchmove', e => poke(e.touches[0].clientX,e.touches[0].clientY), {passive:true});

// blur the video as the details scroll up
function onScroll(){ veil.style.opacity = Math.max(document.body.dataset.page === 'home' ? 0 : .75, Math.min(1, scrollY/(innerHeight*.55))); if (still) draw(performance.now()); }
addEventListener('scroll', onScroll, {passive:true});
addEventListener('resize', () => { if (innerWidth !== w){ build(); if (still) draw(0); } });
document.fonts.load('600 100px Poppins').catch(() => {}).then(() => { build(); onScroll(); requestAnimationFrame(draw); });

document.documentElement.classList.add('js');
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), {threshold:.05});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
document.querySelectorAll('[data-plan]').forEach(a => a.addEventListener('click', () => { try { sessionStorage.setItem('plan', a.dataset.plan); } catch {} }));
const sel = document.querySelector('[name=plan]');
if (sel) try { sel.value = sessionStorage.getItem('plan') || 'Business'; } catch {}
document.querySelectorAll('.reveal .card').forEach((el,i) => el.style.transitionDelay = `${i%4*.1}s`);
document.getElementById('form')?.addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const body = `Name: ${f.get('name')}\nBusiness: ${f.get('business')}\nPlan: ${f.get('plan')}\n\n${f.get('msg')}`;
  location.href = `mailto:studiopixelnest8@gmail.com?subject=${encodeURIComponent('Website enquiry')}&body=${encodeURIComponent(body)}`;
});
})();
