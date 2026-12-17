// A small software-rendered bronze. Model space: up is Y, nose points down -X.
(() => {
  const canvas = document.querySelector('#trike');
  const ctx = canvas.getContext('2d');
  const {width: w, height: h} = canvas;
  const {sin, cos, PI, min, max, floor, ceil} = Math;
  const vertices = [], faces = [];
  // Stitch elliptical cross sections along a spine. The last field tilts a ring.
  function loft(axis, rows, tone = 1, n = 20) {
    for (const [i, [x,y,z,a,b,tilt=0]] of rows.entries()) {
      const base = vertices.length;
      for (let j=0; j<n; j++) {
        const t = j * 2*PI/n, u = a*cos(t), v = b*sin(t);
        vertices.push(axis === 'x' ? [x+u*tilt,y+u,z+v] : [x+u,y+u*tilt,z+v]);
        if (i) {
          const p = base+j, q = base+(j+1)%n;
          faces.push([p-n,p,q,tone],[p-n,q,q-n,tone]);
        }
      }
    }
  }
  function oval(x,y,z,a,b,c,tone=1,tilt=0,n=12) {
    const rings=[];
    for(let i=0;i<=n/2;i++){
      const t = PI*i/(n/2), dy = b*cos(t);
      rings.push([x+tilt*dy,y+dy,z,a*sin(t),c*sin(t)]);
    }
    loft('y',rings,tone,n);
  }
  // Turned plinth with stepped brass edging.
  loft('y', [[-0.46,0],[-0.46,2.52],[-0.42,2.63],[-0.36,2.66],[-0.31,2.63],
    [-0.29,2.53],[-0.21,2.5],[-0.18,2.54],[-0.14,2.54],[-0.12,2.49],
    [-0.05,2.46],[0,2.38],[0,0]].map(([y,r])=>[0,y,0,r,r]),.78,80);

  // Barrel chest, hips and counterbalancing tail.
  loft('x',[[-1.48,1.62,0,.05,.08],[-1.28,1.61,0,.64,.67],[-.93,1.65,0,.93,.85],
    [-.36,1.6,0,1.08,1],[.32,1.58,0,1.1,1.05],[.92,1.64,0,.96,.92],
    [1.38,1.65,0,.75,.68],[1.82,1.57,.03,.46,.45],[2.42,1.36,.15,.28,.28],
    [2.89,1.19,.32,.19,.17],[3.4,1.14,.55,.11,.1],[3.95,1.23,.78,0,0]]);
  for(let i=0;i<13;i++){
    const x=-.8+i*.28;
    const y=[2.62,2.67,2.7,2.71,2.7,2.66,2.58,2.47,2.27,2.03,1.86,1.7,1.53][i];
    oval(x,y,max(0,x-1.7)*.21,.13,.08,.09,1.1,.4,8);
  }
  for(const s of [-1,1]){
    for (const rear of [true,false]){
      const x=rear?1.1:-1.03, z=s*(rear?.69:.65), dx=s*(rear?.23:-.16);
      const r=rear?.52:.41;
      loft('y',[[x,2.36,z*.8,.03,.05],[x,2.11,z*.8,r*.85,r*.75],
        [x,1.69,z,r*1.19,r*.88],[x-.06,1.28,z*1.12,r*1.14,r*.9],
        [x+(rear?-.16:.14),.96,z*1.2,r*.94,r*.77],
        [x+(rear?.11:.04)+dx*.5,.56,z*1.18,.32,.31],
        [x+dx,.31,z*1.14,.29,.28],[x+dx-.08,.17,z*1.14,.37,.32],
        [x+dx-.09,0,z*1.14,.39,.35],[x+dx-.09,0,z*1.14,0,0]]);
      for(let k=-1;k<=1;k++) oval(x+dx-.41+.065*k*k,.088,z*1.14+k*.194,.135,.125,.105,1.35,.25);
    }
  }
  // Scalloped parietal frill. Convex front and back, with a raised rim.
  function frill(t,r){
    const edge=r*(1+.029*cos(16*t)-.08*Math.pow(max(0,cos(t)),90));
    return [-1.53+.43*edge*cos(t)+.37*edge*edge,2.4+1.46*edge*cos(t),1.42*edge*sin(t)];
  }
  const count=96;
  for(const [i,[r,d]] of [[0,.24],[.6,.18],[.91,.1],[1,0],[.96,-.095],[.9,-.085],[.84,-.04],[.52,-.115],[0,-.28]].entries()){
    const start=vertices.length;
    for(let j=0;j<count;j++){
      const [x,y,z]=frill(2*PI*j/count,r);
      vertices.push([x+d,y,z]);
      if(i){
        const a=start+j,b=start+(j+1)%count, tone=i===4?1.32:i===6?.74:1;
        faces.push([a-count,b-count,a,tone],[b-count,b,a,tone]);
      }
    }
  }
  for(let j=-5;j<=5;j++){
    const t=j*PI/8;
    loft('x',[[.89,.13],[.99,.12],[1.09,0]].map(([r,a])=>{
      const [x,y,z]=frill(t,r);
      return [x-.074,y,z,a,a];
    }),1.26,10);
  }

  // Jaw, hooked beak, skull and nasal horn.
  loft('x',[[-3.39,1.18,0,0,0],[-3.23,1.39,0,.2,.22],[-2.88,1.45,0,.25,.36],
    [-2.42,1.57,0,.4,.51],[-1.98,1.72,0,.46,.62],[-1.51,1.86,0,.11,.36]],.82);
  loft('x',[[-3.49,1.32,0,0,0],[-3.39,1.59,0,.19,.18],[-3.19,1.73,0,.26,.32],
    [-2.86,1.89,0,.35,.42],[-2.58,2.03,0,.41,.52],[-2.22,2.22,0,.59,.68],
    [-1.91,2.24,0,.68,.78],[-1.55,2.2,0,.57,.62],[-1.26,2.09,0,.42,.52]]);
  loft('y',[[-2.97,2.1,0,.23,.23],[-3.04,2.27,0,.19,.16],[-3.17,2.49,0,.1,.09],[-3.25,2.76,0,0,0]],1.33);
  for(const s of [-1,1]){
    oval(-3.08,1.85,.335*s,.105,.064,.037,.13, .35);
    oval(-2.07,1.95,.59*s,.38,.36,.21,.92,.35);
    oval(-2.28,2.32,.615*s,.234,.198,.109,.69,.38);
    oval(-2.31,2.32,.688*s,.137,.128,.065,.125);
    oval(-2.36,2.366,.743*s,.034,.034,.024,2);
    oval(-2.18,2.53,.568*s,.34,.16,.18,1.06,.72);
    loft('x',[[-1.89,2.53,.5*s,.22,.21],[-2.08,2.71,.54*s,.31,.26],
      [-2.29,2.9,.59*s,.23,.19],[-2.61,3.13,.69*s,.155,.14],[-2.98,3.37,.81*s,.089,.078],
      [-3.35,3.68,.96*s,0,0]],1.37);
    loft('x',[[-1.81,1.95,.72*s,.165,.13],[-1.9,1.86,.87*s,.115,.11],[-2,1.75,1.09*s,0,0]],1.15,10);
  }

  const depth = new Float32Array(w*h), material = new Float32Array(w*h);
  const frame = ctx.createImageData(w,h);
  const screen = vertices.map(()=>[0,0,0]);
  const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  // Depth buffer in pixel units, also used for normals and contact shadows.
  function triangle(a,b,c,tone){
    const x0=a[0],y0=a[1], dx=b[0]-x0,dy=b[1]-y0, ex=c[0]-x0,ey=c[1]-y0;
    const det=dx*ey-dy*ex;
    if(Math.abs(det)<.0001)return;
    const left=max(0,ceil(min(x0,b[0],c[0]))),right=min(w-1,floor(max(x0,b[0],c[0])));
    const top=max(0,ceil(min(y0,b[1],c[1]))),bottom=min(h-1,floor(max(y0,b[1],c[1])));
    for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
      const u=((x-x0)*ey-(y-y0)*ex)/det,v=((y-y0)*dx-(x-x0)*dy)/det;
      if(u<0||v<0||u+v>1)continue;
      const z=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]), i=y*w+x;
      if(z>depth[i]){depth[i]=z; material[i]=tone}
    }
  }
  function slope(a,b){
    return Math.abs(a-b)<2.6?(a+b)/2:Math.abs(a)<Math.abs(b)?a:b;
  }
  function draw(){
    const scale=w/7.96, ca=cos(angle),sa=sin(angle), ct=cos(pitch), st=sin(pitch);
    for(let i=0;i<vertices.length;i++){
      const [x,y,z]=vertices[i], p=screen[i], d=z*ca-x*sa;
      p[0]=w*.5+scale*(x*ca+z*sa);
      p[1]=h*.5-scale*((y-1.76)*ct-d*st);
      p[2]=scale*(d*ct+(y-1.76)*st);
    }
    depth.fill(-1000);
    for(const [a,b,c,tone] of faces)triangle(screen[a],screen[b],screen[c],tone);
    const pixels=frame.data;
    pixels.fill(0);
    for(let i=w;i<depth.length-w;i++){
      const z=depth[i];
      if(z===-1000)continue;
      const x=i%w,y=floor(i/w);
      const dx=slope(z-depth[i-1],depth[i+1]-z);
      const dy=slope(z-depth[i-w],depth[i+w]-z);
      const norm=1/Math.sqrt(1+dx*dx+dy*dy);
      const key=(.55*dx+.78*dy+.39)*norm;
      const rim=max(0,(-dx+.26*dy-.16)*norm);
      let shadow=0;
      for(const step of [2,5,10,17]){
        if(depth[i-step*w-floor(step*.65)]>z+step*.69)shadow+=.135;
      }
      const light=(.245+.61*max(0,key)+.23*max(0,key)**7+.76*rim**4+.12*norm)*(1-shadow);
      const intensity=light*material[i]+(bayer[(x%4)+4*(y%4)]-7.5)/78;
      const rgb=palette[max(0,min(11,floor(intensity*10)))];
      pixels[i*4]=rgb[0];pixels[i*4+1]=rgb[1];pixels[i*4+2]=rgb[2];pixels[i*4+3]=255;
    }
    ctx.putImageData(frame,0,0);
  }

  let angle=.84,pitch=.13,drag=null,palette;
  function colour(){
    const hex=getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
    const base=hex.slice(1).match(/../g).map(v=>parseInt(v,16));
    palette=Array.from({length:12},(_,n)=>base.map(c=>n<8?c*(.046+.954*(n/7)**1.4):c+(255-c)*(n-7)/4.7));
    draw();
  }
  canvas.addEventListener('pointerdown',e=>{
    drag=[e.clientX, angle];canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(drag){angle=drag[1]+(e.clientX-drag[0])*5/canvas.clientWidth;draw()}
  });
  canvas.addEventListener('lostpointercapture',()=>drag=null);
  canvas.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault(); angle+=e.key==='ArrowRight'?.16:-.16;draw();
    }
  });
  document.addEventListener('themechange',colour);
  document.addEventListener('spin',()=>{angle+=PI/2;draw()});
  // A gentle turn keeps the face visible. Stop when the visitor takes control.
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let start, requestId, visible, manual = false;
  function idle(now){
    start ??= now;
    const next = .84 + .24*sin((now-start)/2700);
    if(Math.abs(next-angle)>.004) {angle=next;draw()}
    requestId=requestAnimationFrame(idle);
  }
  function animate(){
    cancelAnimationFrame(requestId);
    if(visible && !manual && !motion.matches) requestId=requestAnimationFrame(idle);
  }
  function stop(){manual=true;animate()}
  canvas.addEventListener('pointerdown',stop);
  canvas.addEventListener('keydown',stop);
  document.addEventListener('spin',stop);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;animate()}).observe(canvas);
  motion.addEventListener('change',animate);
  colour();
})();
