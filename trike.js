// Hatcher, Smithsonian NMNH PAL500000. Adapted from the CC0 skeleton scan.
(async () => {
  const canvas = document.getElementById('trike');
  const gl = canvas.getContext('webgl2',{alpha:true, antialias:true, preserveDrawingBuffer:true});
  if(!gl)return;
  const data = await (await fetch('hatcher.bin')).arrayBuffer();

  const vertex = `#version 300 es
  layout(location=0) in vec3 position;
  layout(location=1) in vec3 normal;
  layout(location=2) in float visibility;
  uniform vec2 rotation;
  uniform vec3 frame;
  uniform bool floorPass;
  out vec3 N,P,V;
  out float ao;
  void main(){
    if(floorPass){
      vec2 corner=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
      gl_Position=vec4(corner,.99,1.);
      P=vec3(frame.xy+corner/(frame.z*vec2(.875,1.)),0.);
      return;
    }
    float c=rotation.x,s=rotation.y;
    mat3 turn=mat3(c,0.,-s, 0.,1.,0., s,0.,c);
    P=position/6000.;
    vec3 point=turn*P-vec3(0.,1.1,0.);
    N=turn*normal;
    V=vec3(0.,0.,10.)-point;
    ao=visibility;
    float w=1.-point.z*.1;
    vec2 xy=(point.xy-frame.xy*w)*frame.z*vec2(.875,1.);
    gl_Position=vec4(xy,-point.z*.085,w);
  }`;
  const fragment = `#version 300 es
  precision highp float;
  in vec3 N,P,V;
  in float ao;
  uniform vec3 tint;
  uniform vec3 frame;
  uniform vec2 rotation;
  uniform bool floorPass;
  out vec4 colour;
  float noise(vec3 p){
    vec3 q=fract(p*vec3(.1031,.11369,.13787));
    q+=dot(q,q.yzx+19.19);
    return fract((q.x+q.y)*q.z);
  }
  void main(){
    if(floorPass){
      if(P.y>=-.4)discard;
      float distance=-1.1/P.y;
      vec2 floorPoint=vec2(P.x*distance,10.*(1.-distance));
      vec2 local=mat2(rotation.x,rotation.y,-rotation.y,rotation.x)*floorPoint;
      vec2 feet[4]=vec2[4](vec2(-1.03,1.),vec2(.96,.69),vec2(-1.15,-1.),vec2(1.33,-.69));
      float glow=0.;
      float shadow=1.;
      for(int i=0;i<4;i++){
        vec2 d=local-feet[i];
        glow+=exp(-2.8*dot(d,d));
        shadow*=smoothstep(.13,.54,length(d));
      }
      float pool=exp(-dot(floorPoint*vec2(.52,.41),floorPoint*vec2(.52,.41)));
      float halo=(.21*glow+.11*pool)*(.86+.14*noise(floor(local.xyy*156.)));
      float fade=smoothstep(0.,.14,1.-abs((P.x-frame.x)*frame.z*.875));
      colour=vec4(tint*halo*shadow,min(1.,halo*5.))*fade;
      return;
    }
    vec3 v=normalize(V);
    float grain=noise(floor(P*255.))-.5;
    vec3 n=normalize(N+vec3(grain,noise(floor(P*185.))-.5,0.)*.13);
    if(dot(n,v)<0.)n=-n;
    vec3 r=reflect(-v,n);
    float light=.24+.76*ao;
    float top=max(0.,dot(n,normalize(vec3(.38,.84,.28))));
    float base=max(0.,dot(n,normalize(vec3(-.51,-.74,.23))));
    float rim=pow(1.-max(0.,dot(n,v)),3.);
    // Reflections of a high white softbox and two narrow strips below the exhibit.
    float cold=pow(max(0.,dot(r,normalize(vec3(.6,.78,-.18)))),8.)
              +.67*pow(max(0.,dot(r,normalize(vec3(-.92,.29,-.43)))),12.);
    float amber=pow(max(0.,dot(r,normalize(vec3(-.4,-.86,-.46)))),6.)
               +.5*pow(max(0.,dot(r,normalize(vec3(.84,-.46,.04)))),8.);
    float reflection=1.1*cold+.45*rim*top+.98*amber;
    float level=(.088+.178*top+.187*base+.14*rim+reflection*1.15)*light*(1.+grain*.35);
    // Let the screen phosphor colour the metal and reserve white for specular peaks.
    vec3 metal=tint*level+vec3(.018,.015,.025)*light;
    colour=vec4(mix(metal,vec3(1.),smoothstep(.48,1.26,level)*.91),1.);
  }`;
  const program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const rotation=gl.getUniformLocation(program,'rotation');
  const frame=gl.getUniformLocation(program,'frame');
  const tint=gl.getUniformLocation(program,'tint');
  // Little-endian vertex count, XYZ int16, normal int8, occlusion uint8, then indices.
  const floorPass=gl.getUniformLocation(program,'floorPass');
  const count=new Uint32Array(data,0,1)[0];
  const bytes=new Uint8Array(data,4,count*10);
  const indices=new Uint8Array(data,4+bytes.byteLength);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,bytes,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  gl.vertexAttribPointer(0,3,gl.SHORT,false,10,0);
  gl.vertexAttribPointer(1,3,gl.BYTE,true,10,6);
  gl.vertexAttribPointer(2,1,gl.UNSIGNED_BYTE,true,10,9);
  for(let i=0;i<3;i++) gl.enableVertexAttribArray(i);

  const homeAngle=1.974;
  let angle=homeAngle,drag=null;
  const positions=new Int16Array(data,4,count*5);
  function draw(){
    const c=Math.cos(angle),s=Math.sin(angle);
    let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity;
    for(let i=0;i<positions.length;i+=5){
      const x=positions[i],z=positions[i+2];
      const divisor=6000+.1*(x*s-z*c);
      const px=(x*c+z*s)/divisor,py=(positions[i+1]-6600)/divisor;
      if(py<bottom)bottom=py;
      if(py>top)top=py;
      if(px<left)left=px;
      if(px>right)right=px;
    }
    const scale=Math.min(1.70/(top-bottom),2.14/(right-left));
    gl.uniform3f(frame,(left+right)*.5,(top+bottom)*.5-.022,scale);
    gl.uniform2f(rotation,c,s);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1i(floorPass,1);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.uniform1i(floorPass,0);
    gl.drawElements(gl.TRIANGLES,indices.byteLength/4,gl.UNSIGNED_INT,0);
  }
  function colour(){
    const hex=getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
    const [r,g,b]=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255);
    gl.uniform3f(tint,r,g,b);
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
  document.addEventListener('spin',()=>{angle+=Math.PI/2;draw()});
  // A gentle turn keeps the face visible. Stop when the visitor takes control.
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let start, requestId, visible, manual = false;
  function idle(now){
    start ??= now;
    const next = homeAngle + .048*Math.sin((now-start)/3350);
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
  canvas.classList.add('ready');
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label',canvas.getAttribute('aria-label')+' Drag or use the left and right arrow keys to turn it.');
  document.querySelector('figcaption span').hidden=false;
})();
