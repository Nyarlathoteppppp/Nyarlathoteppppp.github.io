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
  // Sweep rings perpendicular to the bone, carrying the frame round each bend.
  function tube(rows,tone=1,n=8){
    let ax=0,ay=0,az=1;
    rows.forEach(([x,y,z,r],i)=>{
      const a=rows[max(0,i-1)],b=rows[min(rows.length-1,i+1)];
      const dx=b[0]-a[0], dy=b[1]-a[1], dz=b[2]-a[2];
      const len=Math.hypot(dx,dy,dz);
      if(!i && Math.abs(dz)>.9*len){ax=1;az=0}
      let bx=dy*az-dz*ay,by=dz*ax-dx*az,bz=dx*ay-dy*ax;
      const d=Math.hypot(bx,by,bz);
      bx/=d;by/=d;bz/=d;
      ax=(by*dz-bz*dy)/len;ay=(bz*dx-bx*dz)/len;az=(bx*dy-by*dx)/len;
      const start=vertices.length;
      for(let j=0;j<n;j++){
        const u=cos(j*2*PI/n)*r, v=sin(j*2*PI/n)*r;
        vertices.push([x+ax*u+bx*v,y+ay*u+by*v,z+az*u+bz*v]);
        if(i){
          const p=start+j,q=start+(j+1)%n;
          faces.push([p-n,p,q,tone],[p-n,q,q-n,tone]);
        }
      }
    });
  }

  // Low, turned gunmetal base with a polished bevel.
  loft('y',[[-.29,0],[-.29,2.5],[-.25,2.62],[-.21,2.62],[-.18,2.56],
    [-.16,2.51],[-.085,2.51],[-.065,2.55],[-.035,2.54],[0,2.49],[0,0]]
    .map(([y,r])=>[0,y,0,r,r]),.54,96);

  // Solid parietal shield, curved back over the neck. The narrow grooves
  // between the plates pick up a reflected edge as the skull turns.
  const count=96;
  const shield=[[0,.16],[.4,.15],[.78,.11],[.98,.07],[1,0],[.98,-.07],
    [.91,-.073],[.76,-.055],[.58,-.08],[.33,-.13],[0,-.24]];
  for(const [i,[r,d]] of shield.entries()){
    const start=vertices.length;
    for(let j=0;j<count;j++){
      const t=2*PI*j/count;
      const a=r*(1+.012*sin(7*t)+.009*cos(19*t));
      const u=a*cos(t),v=a*sin(t);
      const split=(j===16||j===80||j===3)&&r>.55;
      const x=-1.86+.48*u+.18*u*u+.29*v*v+d+(split?.056:0);
      vertices.push([x,2.63+u*(u>0?1.18:.89),1.16*v*(1-.14*u)]);
      if(i){
        const p=start+j,q=start+(j+1)%count, shade=split?.43:i===5?1.17:1;
        faces.push([p-count,q-count,p,shade],[q-count,q,p,shade]);
      }
    }
  }
  // The cranial vault, nasal arch and premaxilla leave open sockets.
  loft('x',[[-2.98,2.08,0,.045,.1],[-2.63,2.23,0,.12,.25],
    [-2.43,2.42,0,.17,.46],[-2.13,2.48,0,.26,.58],
    [-1.91,2.42,0,.36,.64],[-1.67,2.31,0,.3,.47]],1,18);
  loft('x',[[-3.39,1.13,0,0,0],[-3.34,1.32,0,.16,.125],
    [-3.18,1.44,0,.185,.21],[-2.98,1.46,0,.127,.215],
    [-2.67,1.58,0,.084,.31],[-2.46,1.73,0,.12,.35]],1.13);
  loft('y',[[-3.12,1.54,0,.05,.08],[-3.19,1.67,0,.087,.135],
    [-3.17,1.91,0,.092,.13],[-3.1,2.04,0,.148,.155],
    [-3.21,2.22,0,.105,.102],[-3.38,2.49,0,0,0]],1.17);
  for(const s of [-1,1]){
    const bone=(rows,tone,n=12)=>tube(rows.map(([x,y,z,r])=>[x,y,z*s,r]),tone,n);
    bone([[-3.23,2.05,.04,0],[-3.1,2.035,.08,.1],[-2.9,2.08,.17,.116],
      [-2.69,2.18,.27,.156],[-2.53,2.26,.36,.15],[-2.33,2.45,.46,0]]);
    bone([[-2.48,2.46,.35,0],[-2.54,2.23,.4,.13],[-2.6,1.92,.355,.133],
      [-2.68,1.65,.27,.14],[-2.81,1.52,.15,0]]);
    // Orbit, jugal and cheek bosses.
    bone([[-2.59,2.14,.37,0],[-2.48,1.95,.48,.092],[-2.33,1.88,.58,.083],
      [-2.14,1.93,.63,.13],[-2.01,2.1,.64,.162],[-2.04,2.36,.53,.19],[-2.14,2.5,.44,0]]);
    bone([[-2.56,1.71,.29,0],[-2.48,1.76,.39,.15],[-2.25,1.8,.53,.145],
      [-2.04,1.86,.67,.14],[-1.85,1.85,.8,.175],[-1.73,1.78,1.05,0]]);
    bone([[-1.87,2.24,.59,0],[-1.82,1.97,.68,.13],[-1.8,1.68,.59,.137],
      [-1.84,1.53,.47,.116],[-1.99,1.46,.44,0]]);
    // A long, shallow arc, with a heavy horn core over each eye.
    bone([[-1.86,2.48,.39,0],[-2.11,2.48,.5,.255],[-2.34,2.61,.56,.209],
      [-2.65,2.85,.64,.165],[-3.02,3.09,.775,.123],[-3.4,3.32,.91,.073],
      [-3.73,3.45,1.09,0]],1.23,20);
    // Separate lower jaws, small exposed tooth rows and upturned predentary.
    bone([[-1.74,1.59,.47,0],[-1.89,1.5,.46,.144],[-2.11,1.36,.43,.122],
      [-2.45,1.17,.33,.136],[-2.71,1.03,.24,.112],[-2.94,.96,.1,.111],
      [-3.07,.99,.05,.067],[-3.17,1.06,0,0]],1.13);
    bone([[-2.04,1.38,.45,0],[-2.24,1.52,.41,.104],[-2.34,1.56,.39,.092],
      [-2.52,1.32,.36,.092],[-2.59,1.14,.27,0]]);
    for(let j=0;j<9;j++){
      oval(-2.69+j*.055,1.51+.022*j,s*(.27+.018*j),.036,.079,.057,1.2,0,6);
    }
  }
  // Vertebral column, neural spines and ventral chevrons.
  {
    const back = x => x < -1
      ? 2.08 + .3*(x+1.8)
      : 2.47 - .105*(x-.2)**2;
    const column = [];
    for(let i=0;i<=17;i++){
      const x=-1.8+i*.18;
      column.push([x,back(x),0,i<4?.142:.1]);
    }
    for(let i=1;i<=17;i++){
      const t=i/17;
      column.push([1.26+2.6*t,back(1.26)-(back(1.26)-1)*t*t*(2.5-1.5*t),0,.104-.082*t]);
    }
    for(const [i,[x,y,z,r]] of column.entries()){
      const length = i<=17?.18:.153;
      const k = (column[min(i+1,34)][1]-column[max(i-1,0)][1])/(2*length);
      const a = i===0?-.02:-length*.55, b=i===34?.015:length*.55;
      loft('x',[[a,0],[a+.006,1.12],[0,.78],[b-.006,1.12],[b,0]]
        .map(([dx,m])=>[x+dx,y+dx*k,z,m*r,m*r]),1.03,8);
      if(i>1 && i<32){
        const tall = i<5?.15:i<18?.195:.23*(32-i)/14;
        loft('y',[[x,y,z,r*.58,r*.65],[x+.04,y+tall*.78,z,r*.36,r*.45],
          [x+.06,y+tall,z,r*.52,r*.4],[x+.06,y+tall+.012,z,0,0]],1.17,6);
        if(i>=18) tube([[x,y,z,0],[x,y-.05,z,.04],[x+.075,y-tall,z,.024],
          [x+.12,y-tall-.025,z,0]],.92,5);
      }
    }

    for(const s of [-1,1]){
      // Ribs spring laterally from the transverse processes, then curve inward.
      const bone = (rows,tone=1) => tube(rows.map(([x,y,z,r])=>[x,y,s*z,r]),tone);
      for(let i=0;i<10;i++){
        const x = -1.08+i*.18, y=back(x), t=i/9;
        const reach=.66+.29*sin(PI*t)-.08*t;
        const bottom = .84 + .28*(1-t)**5 + .62*t**4;
        const sweep = .17+.28*t;
        bone([[x,y,0,0],[x,y,.07,.085],[x+.01,y+.015,.22,.066],
          [x+.025,y-.05,reach*.57,.062],[x+.045,y-.22,reach*.83,.055],
          [x+.06,y-.46,reach*.97,.052],[x+sweep*.43,y-.66,reach,.051],
          [x+sweep*.69,bottom+.22,reach*.9,.047],[x+sweep,bottom,reach*.65,.038],
          [x+sweep+.03,bottom-.03,reach*.57,0]],1.13);
      }

      // Scapular blade sweeping back from the shoulder socket.
      loft('x',[[-1.36,1.42,.62,0,0],[-1.27,1.47,.68,.17,.11],
        [-1.08,1.62,.73,.23,.115],[-.92,1.81,.78,.14,.064],
        [-.71,1.99,.84,.124,.055],[-.47,2.11,.84,.155,.055],
        [-.4,2.15,.8,0,0]].map(([x,y,z,a,b])=>[x,y,z*s,a,b]),1.02,10);
      bone([[-1.08,1.62,.7,0],[-1.2,1.49,.66,.15],[-1.25,1.34,.43,.112],
        [-1.14,1.23,.14,.09],[-1.08,1.21,0,.075],[-1.03,1.21,-.03,0]],.93);

      // Ilium, pubis and ischium around the open hip socket.
      loft('x',[[.37,2.13,.56,0,0],[.52,2.16,.58,.105,.11],
        [.84,2.17,.56,.18,.135],[1.1,2.14,.49,.22,.155],
        [1.44,2.1,.4,.15,.122],[1.7,2,.33,0,0]]
        .map(([x,y,z,a,b])=>[x,y,z*s,a,b]),1.12,10);
      for(const x of [.83,1.13,1.37])
        bone([[x,back(x),0,0],[x,back(x),.07,.1],[x,2.26,.39,.11],[x,2.11,.54,0]]);
      bone([[.97,2.15,.55,0],[.88,1.99,.58,.112],[.86,1.76,.55,.082],
        [1.1,1.7,.52,.086],[1.28,1.83,.51,.095],[1.33,2.09,.48,0]]);
      bone([[1.16,1.79,.51,0],[1.22,1.76,.51,.095],[1.52,1.37,.36,.067],
        [1.8,1.14,.15,.08],[1.89,1.1,.13,0]],.92);

      for(const rear of [true,false]){
        const x=rear?1.06:-1.13, top=rear?1.9:1.54;
        const knee = rear?.77+s*.13:-.9-s*.14, joint=rear?1.06:.91;
        const foot = rear?1.12+s*.28:-1.14-s*.25;
        const z=rear?.74:.83, r=rear?.201:.166;
        oval(x,top,.69*s,r,r*.96,r,1.08,0,8);
        bone([[x,top+.05,.69,0],[x,top-.06,.71,r],
          [x+(knee-x)*.4,top-(top-joint)*.41,z,r*.695],
          [knee,joint+.13,z,r*.79],[knee,joint,z,r],[knee,joint-.085,z,0]],1.17);
        // Paired lower limb shafts, separated between the joints.
        for(const side of [-1,1]){
          const radius=side<0?.106:.077;
          bone([[knee,joint+.1,z,0],[knee+side*.064,joint-.055,z,.103],
            [knee+(foot-knee)*.44+side*.104,joint*.58+.13,z,radius],
            [foot+side*.042,.37,z,.095],[foot,.29,z,0]],1.07);
        }
        oval(foot,.315,s*z,.153,.114,.16,1.06,0,8);
        const toes=rear?4:5;
        for(let j=0;j<toes;j++){
          const f=j-(toes-1)/2, dz=f*.125, tip=foot-.3+.053*f*f;
          bone([[foot,.32,z,0],[foot-.02,.28,z+dz*.45,.055],
            [tip+.15,.125,z+dz,.062],[tip+.1,.09,z+dz,.067],[tip,.078,z+dz,0]]);
          oval(tip,.065,s*(z+dz),.106,.065,.062,1.24,0,6);
        }
      }
    }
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
    const ca=cos(angle),sa=sin(angle),scale=w/(8.1-1.26*sa*sa), ct=cos(pitch), st=sin(pitch);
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
      let dx=slope(z-depth[i-1],depth[i+1]-z);
      let dy=slope(z-depth[i-w],depth[i+w]-z);
      // Project the hammered grain in object space so it turns with the cast.
      const lateral=(x-w*.5)/scale, vertical=(h*.5-y)/scale;
      const distance=vertical*(-st)+(z/scale)*ct;
      const X=lateral*ca-distance*sa,Y=vertical*ct+z/scale*st,Z=distance*ca+lateral*sa;
      const noise=sin(39*X+28*Z)*cos(47*Y-13*Z)+.52*sin(91*Z+86*X+55*Y);
      const texture = Y>0 ? .092 : .006;
      dx+=noise*texture;
      dy+=cos(65*Y+29*X+47*Z+noise)*texture;
      const norm=1/Math.sqrt(1+dx*dx+dy*dy);
      const key=max(0,(.53*dx+.67*dy+.52)*norm);
      const edge=max(0,(-.93*dx+.34*dy+.08)*norm);
      const bounce=max(0,(.2*dx-.92*dy+.33)*norm);
      let shade=1;
      for(const step of [3,8,16,28]){
        if(depth[i-step*w-floor(step*.65)]>z+step*.74)shade-=.16;
      }
      // Cool strip light above, a reflected bronze floor and a narrow rim.
      const strip=max(0,(-.28*dx+.71*dy+.64)*norm);
      const spec=key**23*1.27+1.38*edge**12+.76*bounce**13+.68*strip**25;
      const grain=(bayer[(x%4)+4*(y%4)]-7.5)/152;
      const light=(.112+.306*key+.14*bounce+.18*edge+spec)*shade;
      const intensity=light*material[i]+grain;
      const rgb=palette[max(0,min(23,floor(intensity*21)))];
      const cool=(strip**14+.37*key**12)*shade*material[i]*122;
      pixels[i*4]=rgb[0];pixels[i*4+1]=rgb[1]+cool*.39;pixels[i*4+2]=rgb[2]+cool;pixels[i*4+3]=255;
    }
    ctx.putImageData(frame,0,0);
  }

  let angle=.785,pitch=.117,drag=null,palette;
  function colour(){
    const hex=getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
    const base=hex.slice(1).match(/../g).map(v=>parseInt(v,16));
    const stops=[[7,6,9],[43,33,33],[103,75,54],[180,117,63],[240,187,121],[255,231,195],[255,255,246]];
    palette=Array.from({length:24},(_,i)=>{
      const k=floor(i/4),f=i/4-k;
      return base.map((c,j)=>{
        const bronze=stops[k][j]*(1-f)+stops[k+1][j]*f;
        if(document.documentElement.dataset.theme==='amber')return bronze;
        return bronze*.25 + .75*(i<16?c*i/16:c+(255-c)*(i-16)/7);
      });
    });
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
    const next = .785 + .096*sin((now-start)/3350);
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
