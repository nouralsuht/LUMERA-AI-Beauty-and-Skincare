import type { Mesh, LookSettings } from "./face";
import { BROW, COVERAGE, LASH, LINER } from "./look-styles";
import { buildLashFibers, fiberOutline, sampleCurve, type Pt } from "./lash-geometry";

const pts = (ids: number[]): Pt[] => ids.map(i => [xy[i*2], xy[i*2+1]] as Pt);

const OVAL = [10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
const LEFT_EYE = [33,246,161,160,159,158,157,173,133,155,154,153,145,144,163,7];
const RIGHT_EYE = [263,466,388,387,386,385,384,398,362,382,381,380,374,373,390,249];
const MOUTH = [61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146];
const FEATURES = [LEFT_EYE, RIGHT_EYE, MOUTH];
const LIDS = [[33,246,161,160,159,158,157,173,133], [263,466,388,387,386,385,384,398,362]];
const LOWERS = [[33,7,163,144,145,153,154,155,133], [263,249,390,373,374,380,381,382,362]];
const CHEEK_CONTOURS = [[234,93,132,187], [454,323,361,411]];
const JAWS = [[172,136,150,149,176], [397,365,379,378,400]];
const NOSE_SIDES = [[193,122,196,3], [417,351,419,248]];
// Brow landmarks, outer -> inner: upper edge, lower edge.
const BROWS = [
  { up: [70,63,105,66,107], low: [46,53,52,65,55] },
  { up: [300,293,334,296,336], low: [276,283,282,295,285] },
];
const HIGHLIGHTS = [[116,111,117,118], [345,340,346,347], [6,197,195,5]];

// Reuse backing stores and coordinate buffers across video frames.
const xy = new Float32Array(478 * 2);
let surface: HTMLCanvasElement | undefined;
function layer(w: number, h: number) {
  surface ??= document.createElement("canvas");
  if (surface.width !== w || surface.height !== h) { surface.width = w; surface.height = h; }
  const c = surface.getContext("2d")!;
  c.setTransform(1,0,0,1,0,0);
  c.globalAlpha = 1;
  c.globalCompositeOperation = "source-over";
  c.filter = "none";
  c.clearRect(0,0,w,h);
  return c;
}
function ring(c: CanvasRenderingContext2D, ids: number[]) {
  c.moveTo(xy[ids[0]*2], xy[ids[0]*2+1]);
  for (let j=1;j<ids.length;j++) c.lineTo(xy[ids[j]*2], xy[ids[j]*2+1]);
  c.closePath();
}
function skinClip(c: CanvasRenderingContext2D) {
  c.beginPath();
  ring(c, OVAL); ring(c, LEFT_EYE); ring(c, RIGHT_EYE); ring(c, MOUTH);
  c.clip("evenodd");
}
function blend(c: CanvasRenderingContext2D, alpha: number, mode: GlobalCompositeOperation = "source-over") {
  c.save();
  c.globalAlpha = alpha;
  c.globalCompositeOperation = mode;
  c.drawImage(surface!,0,0);
  c.restore();
}
function stroke(c: CanvasRenderingContext2D, ids: number[], width: number, color: string | CanvasGradient) {
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; c.lineJoin = "round";
  c.beginPath();
  c.moveTo(xy[ids[0]*2],xy[ids[0]*2+1]);
  for (let j=1;j<ids.length-1;j++) {
    const a=ids[j]*2, b=ids[j+1]*2;
    c.quadraticCurveTo(xy[a],xy[a+1],(xy[a]+xy[b])/2,(xy[a+1]+xy[b+1])/2);
  }
  const last=ids[ids.length-1]*2;
  c.lineTo(xy[last],xy[last+1]); c.stroke();
}
function contourStroke(c: CanvasRenderingContext2D, ids: number[], width: number, color: string, strength: string) {
  const first = ids[0] * 2, last = ids[ids.length - 1] * 2;
  const tint = c.createLinearGradient(xy[first], xy[first + 1], xy[last], xy[last + 1]);
  tint.addColorStop(0, color + "00");
  tint.addColorStop(.3, color + strength);
  tint.addColorStop(.58, color + strength);
  tint.addColorStop(1, color + "00");
  stroke(c, ids, width, tint);
}

function browPath(c: CanvasRenderingContext2D, up: number[], low: number[]) {
  c.moveTo(xy[up[0]*2],xy[up[0]*2+1]);
  for (let j=1;j<up.length;j++) c.lineTo(xy[up[j]*2],xy[up[j]*2+1]);
  for (let j=low.length-1;j>=0;j--) c.lineTo(xy[low[j]*2],xy[low[j]*2+1]);
  c.closePath();
}
function unit(ax: number, ay: number): [number, number] { const l=Math.hypot(ax,ay)||1; return [ax/l,ay/l]; }
// Deterministic jitter so live video hairs don't shimmer frame to frame.
const hash=(n: number)=>{ const v=Math.sin(n*127.1+311.7)*43758.5453; return v-Math.floor(v); };
function prepare(mesh: Mesh, w: number, h: number) {
  for (let j=0;j<mesh.length;j++) { xy[j*2]=mesh[j].x*w; xy[j*2+1]=mesh[j].y*h; }
  return Math.max(1,Math.hypot(xy[454*2]-xy[234*2],xy[454*2+1]-xy[234*2+1]));
}

/** Skin layers go below lipstick, blush and shadow. No image pixels leave Canvas. */
export function drawBaseEffects(ctx: CanvasRenderingContext2D, w: number, h: number, mesh: Mesh, look: LookSettings) {
  const fd=look.foundationEnabled&&look.foundationIntensity>0, cc=look.concealerEnabled&&look.concealerIntensity>0;
  const ct=look.contourEnabled&&look.contourIntensity>0, hl=look.highlighterEnabled&&look.highlighterIntensity>0;
  if (!fd && !cc && !ct && !hl) return;
  const fw=prepare(mesh,w,h);
  ctx.save(); skinClip(ctx);
  if (fd) {
    const I=look.foundationIntensity, c=layer(w,h);
    const cov=COVERAGE[look.foundationCoverage]??COVERAGE.medium;
    c.filter=`blur(${Math.max(1,fw*cov.blur)}px)`;
    c.fillStyle=look.foundationColor;
    c.beginPath(); ring(c,OVAL); c.fill();
    // Fade *inside* the oval before clipping. Blurring a filled oval alone leaves
    // half-opacity at its boundary, which the final clip turns into a hard band.
    c.globalCompositeOperation="destination-out";
    c.filter=`blur(${Math.max(2,fw*.025)}px)`;
    c.strokeStyle="#000"; c.lineWidth=fw*cov.feather;
    c.beginPath(); ring(c,OVAL); c.stroke();
    // Feather feature boundaries too, leaving a clear rim around eyes and lips.
    c.filter=`blur(${Math.max(1,fw*.008)}px)`;
    c.fillStyle="#000"; c.strokeStyle="#000"; c.lineWidth=fw*.025;
    for (const ids of FEATURES) {
      c.beginPath(); ring(c,ids); c.fill(); c.stroke();
    }
    // Keep brows out of the base so foundation never paints over hair.
    c.lineWidth=fw*.03;
    for (const b of BROWS) { c.beginPath(); browPath(c,b.up,b.low); c.fill(); c.stroke(); }
    // Tint the skin while retaining the light, shadows and texture in the photo.
    blend(ctx,cov.alpha*I,"color");
    blend(ctx,cov.alpha*.33*I);
    // Full coverage: extra soft-light evening pass (texture stays visible underneath).
    if (cov.evenPass>0) blend(ctx,cov.evenPass*I,"soft-light");
  }
  if (cc) {
    const I=look.concealerIntensity, c=layer(w,h);
    c.filter=`blur(${Math.max(1,fw*.022)}px)`;
    c.fillStyle=look.concealerColor;
    // Offset lower eyelid arcs along the face's vertical axis, including head roll.
    const dx=xy[152*2]-xy[10*2], dy=xy[152*2+1]-xy[10*2+1];
    const len=Math.hypot(dx,dy)||1, ux=dx/len, uy=dy/len;
    for (const ids of LOWERS) {
      const outer = ids[0] * 2, inner = ids[ids.length - 1] * 2;
      const eyeWidth = Math.hypot(xy[inner] - xy[outer], xy[inner + 1] - xy[outer + 1]);
      c.beginPath();
      for (let j=0;j<ids.length;j++) {
        const a=ids[j]*2, offset=eyeWidth*.09;
        const x=xy[a]+ux*offset,y=xy[a+1]+uy*offset;
        if(j===0)c.moveTo(x,y); else c.lineTo(x,y);
      }
      for (let j=ids.length-1;j>=0;j--) {
        const a=ids[j]*2, t=j/(ids.length-1);
        const offset=eyeWidth*(.09+.30*Math.sin(t*Math.PI));
        c.lineTo(xy[a]+ux*offset,xy[a+1]+uy*offset);
      }
      c.closePath();c.fill();
    }
    blend(ctx,.22*I,"color");
    blend(ctx,.22*I);
  }
  if (ct) {
    const I=look.contourIntensity, c=layer(w,h);
    c.filter=`blur(${Math.max(2,fw*.035)}px)`;
    for (const ids of CHEEK_CONTOURS) contourStroke(c,ids,fw*.055,look.contourColor,"ff");
    for (const ids of JAWS) contourStroke(c,ids,fw*.034,look.contourColor,"9e");
    for (const ids of NOSE_SIDES) contourStroke(c,ids,fw*.016,look.contourColor,"70");
    blend(ctx,.50*I,"multiply");
  }
  if (hl) {
    const I=look.highlighterIntensity, c=layer(w,h);
    c.filter=`blur(${Math.max(1,fw*.018)}px)`;
    for (const ids of HIGHLIGHTS) stroke(c,ids,fw*.025,look.highlighterColor);
    blend(ctx,.32*I,"screen");blend(ctx,.18*I);
  }
  ctx.restore();
}

/** Brows follow brow landmarks; strength is browsIntensity only. */
function drawBrows(ctx: CanvasRenderingContext2D, w: number, h: number, look: LookSettings, fw: number) {
  const p=BROW[look.browsStyle]??BROW.natural, S=look.browsIntensity;
  if (S<=0) return;
  const [ux,uy]=unit(xy[10*2]-xy[152*2],xy[10*2+1]-xy[152*2+1]);
  const c=layer(w,h);
  c.save();c.beginPath();ring(c,OVAL);c.clip();
  c.fillStyle=look.browsColor;c.strokeStyle=look.browsColor;
  c.filter=`blur(${Math.max(.5,fw*p.blur)}px)`;
  c.globalAlpha=p.fill;
  for (const b of BROWS) { c.beginPath(); browPath(c,b.up,b.low); c.fill(); }
  if (p.outline>0) {
    c.globalAlpha=p.outline;c.lineWidth=Math.max(.6,fw*.0028);c.lineJoin="round";
    for (const b of BROWS) { c.beginPath(); browPath(c,b.up,b.low); c.stroke(); }
  }
  c.filter=`blur(${Math.max(.3,fw*.0008)}px)`;
  c.lineCap="round";c.lineWidth=Math.max(.6,fw*.0024);
  const count=Math.round(26*p.hairs);
  BROWS.forEach((b,side)=>{
    const n=b.up.length-1;
    const [ex,ey]=unit(xy[b.up[0]*2]-xy[b.up[n]*2],xy[b.up[0]*2+1]-xy[b.up[n]*2+1]);
    for (let k=0;k<count;k++) {
      const t=(k+hash(k+side*97))/count; // 0 outer -> 1 inner
      const f=t*n, i0=Math.min(n-1,Math.floor(f)), r=f-i0;
      const lx=xy[b.low[i0]*2]*(1-r)+xy[b.low[i0+1]*2]*r, ly=xy[b.low[i0]*2+1]*(1-r)+xy[b.low[i0+1]*2+1]*r;
      const tx=xy[b.up[i0]*2]*(1-r)+xy[b.up[i0+1]*2]*r, ty=xy[b.up[i0]*2+1]*(1-r)+xy[b.up[i0+1]*2+1]*r;
      const q=.15+.6*hash(k*3.1+side), x=lx+(tx-lx)*q, y=ly+(ty-ly)*q;
      // Inner hairs grow upward, outer hairs sweep outward along the brow.
      const up=.35+.6*t+p.lift*.4, [dx,dy]=unit(ux*up+ex*(1-up*.6),uy*up+ey*(1-up*.6));
      const len=fw*(.016+.01*hash(k+7))*(1+p.lift*.5);
      c.globalAlpha=p.hairAlpha*(.6+.4*hash(k+13));
      c.beginPath();c.moveTo(x,y);c.lineTo(x+dx*len,y+dy*len);c.stroke();
    }
  });
  c.restore();
  blend(ctx,.75*S,"multiply");blend(ctx,.35*S);
}

/** Curves use upper eyelid geometry and face-local outward/up vectors, not screen axes. */
export function drawLashEffects(ctx: CanvasRenderingContext2D, w: number, h: number, mesh: Mesh, look: LookSettings) {
  const el=look.eyelinerEnabled&&look.eyelinerIntensity>0, ls=look.lashesEnabled&&look.lashesIntensity>0;
  const br=look.browsEnabled&&look.browsIntensity>0;
  if (!el && !ls && !br) return;
  const fw=prepare(mesh,w,h);
  if (br) drawBrows(ctx,w,h,look,fw);
  if (!el && !ls) return;
  const [ux,uy]=unit(xy[10*2]-xy[152*2],xy[10*2+1]-xy[152*2+1]);
  if (el) {
    const p=LINER[look.eyelinerStyle]??LINER.classic;
    const c=layer(w,h);
    c.save();c.beginPath();ring(c,OVAL);c.clip();
    c.fillStyle=look.eyelinerColor;c.strokeStyle=look.eyelinerColor;c.lineCap="round";c.lineJoin="round";
    c.filter=`blur(${Math.max(.4,fw*p.blur)}px)`;
    LIDS.forEach((ids,side)=>{
      const n=ids.length-1, o=ids[0]*2, inn=ids[n]*2;
      const [ex,ey]=unit(xy[o]-xy[inn],xy[o+1]-xy[inn+1]);
      const tipX=xy[o]+(ex*p.wingLen+ux*p.wingLift)*fw, tipY=xy[o+1]+(ey*p.wingLen+uy*p.wingLift)*fw;
      c.beginPath();
      // Lash line inner -> outer, wing tip, then thick upper edge outer -> inner.
      for (let j=n;j>=0;j--) { const a=ids[j]*2; j===n?c.moveTo(xy[a],xy[a+1]):c.lineTo(xy[a],xy[a+1]); }
      if (p.wingLen>0) c.lineTo(tipX,tipY);
      for (let j=0;j<=n;j++) {
        const a=ids[j]*2, t=j/n, th=fw*p.width*(p.innerTaper+(1-p.innerTaper)*(1-t));
        c.lineTo(xy[a]+ux*th,xy[a+1]+uy*th);
      }
      if (p.innerFlick>0) c.lineTo(xy[inn]-ex*p.innerFlick*fw-ux*p.innerFlick*.3*fw,xy[inn+1]-ey*p.innerFlick*fw-uy*p.innerFlick*.3*fw);
      c.closePath();c.fill();
      if (p.lower>0) {
        const low=LOWERS[side], m=low.length-1, start=Math.max(1,Math.round(m*p.lower));
        c.lineWidth=fw*p.width*.55;
        c.beginPath();
        c.moveTo(xy[low[start]*2],xy[low[start]*2+1]);
        for (let j=start-1;j>=0;j--) c.lineTo(xy[low[j]*2],xy[low[j]*2+1]);
        if (p.wingLen>0) c.lineTo(xy[o]*.4+tipX*.6,xy[o+1]*.4+tipY*.6);
        c.stroke();
      }
    });
    c.restore();
    blend(ctx,p.alpha*look.eyelinerIntensity);
  }
  if (ls) {
    const p=LASH[look.lashesStyle]??LASH.natural;
    const c=layer(w,h);
    c.save();c.beginPath();ring(c,OVAL);c.clip();
    c.fillStyle=look.lashesColor;c.strokeStyle=look.lashesColor;
    // Soft root line blends fibers into the lid instead of hard stick bases.
    c.filter=`blur(${Math.max(.3,fw*.0012)}px)`;c.globalAlpha=.35;c.lineCap="round";
    c.lineWidth=Math.max(.5,fw*p.thick*.5);
    for (const ids of LIDS) {
      c.beginPath();
      for (let k=0;k<=24;k++){const [x,y]=sampleCurve(pts(ids),k/24);k?c.lineTo(x,y):c.moveTo(x,y);}
      c.stroke();
    }
    c.filter=`blur(${Math.max(.15,fw*.0003)}px)`;
    LIDS.forEach((ids,side)=>{
      for (const f of buildLashFibers(look.lashesStyle,pts(ids),pts(LOWERS[side]),[ux,uy],fw,side)) {
        const s=fiberOutline(f);
        c.globalAlpha=f.a;
        c.beginPath();c.moveTo(s.l[0],s.l[1]);
        c.quadraticCurveTo(s.lc[0],s.lc[1],s.tip[0],s.tip[1]);
        c.quadraticCurveTo(s.rc[0],s.rc[1],s.r[0],s.r[1]);
        c.closePath();c.fill();
      }
    });
    c.restore();
    blend(ctx,.82*look.lashesIntensity);
  }
}
