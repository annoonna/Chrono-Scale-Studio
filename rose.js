// SPDX-License-Identifier: GPL-3.0-or-later
// ChronoScaleStudio, Copyright (C) 2026 Sebastian Heber.
// Browser adaptation, 31.12.2026. Based on chronoscale_rose/src/{geometrie,glut,main,freya}.rs.
// This file contains the editable source for the web renderer. See assets/GPL-3.txt.
const {sin,cos,PI,max,min,exp,abs,sqrt}=Math;
const whirl=[[7,.62,.02,.42,1.05,1.15,.84,0],[6,.44,.14,.40,.90,.98,.62,.05],[6,.30,.26,.36,.74,.86,.44,.12],[5,.18,.38,.30,.58,.72,.30,.22]];
const clamp=x=>max(0,min(1,x));
const smooth=x=>x*x*(3-2*x);
export function roseMesh(){
 const points=[],indices=[];
 function petal(d,yaw,width,length,bend,opening,heat,height){
  const first=points.length,cy=cos(yaw),sy=sin(yaw),cx=cos(opening),sx=sin(opening);
  let y=0,z=0;
  for(let i=0;i<=14;i++){
   const u=i/14,w=bend*(.15+.85*u),half=width*(.24+.78*sin(min(u,.94)*PI*.86+.12));
   for(let j=0;j<=16;j++){
    const v=j/8-1,r=.4*v*v*(.4+.6*u),x=half*v,yy=y-sin(w)*r,zz=z+cos(w)*r;
    const h=cx*yy-sx*zz+height,b=sx*yy+cx*zz+d;
    const border=max(abs(v)**10,u**14),vein=(exp(-((v/.07)**2))+.55*exp(-(((abs(v)-.5)/.06)**2)))*(1-u)**.6;
    points.push({x:cy*x+sy*b,y:h,z:-sy*x+cy*b,nx:0,ny:0,nz:0,depth:.3+.7*u,border,fire:1.1*border+.45*vein+.9*(1-u)**2*(.35+2*heat)});
    if(i<14&&j<16){const a=first+i*17+j;indices.push(a,a+1,a+18,a,a+18,a+17)}
   }
   y+=length/14*cos(w);z+=length/14*sin(w)
  }
 }
 for(const [n,d,h,b,l,k,o,g] of whirl)for(let i=0;i<n;i++)petal(d,2*PI*i/n+d*2.3,b,l,k,o,g,h);
 for(let i=0;i<6;i++){const t=i/5;petal(.10+.05*t,137.507*i*PI/180,.26-.10*t,.46-.16*t,.72,.22+.10*t,.30+.25*(1-t),.42+.05*t)}
 for(let i=0;i<indices.length;i+=3){
  const a=points[indices[i]],b=points[indices[i+1]],c=points[indices[i+2]];
  const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,u=c.x-a.x,v=c.y-a.y,w=c.z-a.z;
  for(const p of [a,b,c]){p.nx+=y*w-z*v;p.ny+=z*u-x*w;p.nz+=x*v-y*u}
 }
 for(const p of points){const m=Math.hypot(p.nx,p.ny,p.nz)||1;p.nx/=m;p.ny/=m;p.nz/=m}
 return {points,indices:new Uint16Array(indices)}
}
// A CPU depth buffer keeps the flower available even with disabled WebGL.
function flower(){
 const {points,indices}=roseMesh(),size=448;
 const buffer=document.createElement('canvas');buffer.width=buffer.height=size;
 const ctx=buffer.getContext('2d'),frame=ctx.createImageData(size,size),rgb=frame.data,depth=new Float32Array(size*size);
 const c=cos(.92),s=sin(.92);
 function triangle(a,b,d){
  const x1=b.X-a.X,y1=b.Y-a.Y,x2=d.X-a.X,y2=d.Y-a.Y;
  const det=x1*y2-y1*x2;if(abs(det)<.01)return;
  const xmin=max(0,Math.ceil(min(a.X,b.X,d.X))),xmax=min(size-1,max(a.X,b.X,d.X));
  const ymin=max(0,Math.ceil(min(a.Y,b.Y,d.Y))),ymax=min(size-1,max(a.Y,b.Y,d.Y));
  for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;x++){
   const u=((x-a.X)*y2-(y-a.Y)*x2)/det,v=(x1*(y-a.Y)-y1*(x-a.X))/det,w=1-u-v;
   if(u<0||v<0||w<0)continue;
   const i=y*size+x,z=w*a.Z+u*b.Z+v*d.Z;
   if(z<=depth[i])continue;
   depth[i]=z;rgb[4*i]=w*a.R+u*b.R+v*d.R;rgb[4*i+1]=w*a.G+u*b.G+v*d.G;rgb[4*i+2]=w*a.B+u*b.B+v*d.B;rgb[4*i+3]=255;
  }
 }
 return (angle,glow,open)=>{
  depth.fill(-20);rgb.fill(0);
  const cy=cos(angle),sy=sin(angle),g=clamp(glow),radial=(.42+.58*open)*(1+.03*g),high=1.28-.28*open;
  for(const p of points){
   const x=(p.x*cy+p.z*sy)*radial,z=(-p.x*sy+p.z*cy)*radial,y=p.y*high;
   p.Z=s*y+c*z;const zoom=size*.278/(1-p.Z/10.7);
   p.X=size*.5+x*zoom;p.Y=size*.5-(c*y-s*z-.12)*zoom;
   const nx=p.nx*cy+p.nz*sy,nz=-p.nx*sy+p.nz*cy,face=p.ny*s+nz*c;
   const light=clamp((.15*nx+.85*p.ny-.25*nz)*(face<0?-1:1)/.899);
   const v=(.10+.90*light**1.4)*p.depth,edge=(1-min(1,abs(face)))**2.2;
   const hot=(p.fire+.30*edge)*g,level=clamp(hot*(.25+.55*g));
   const energy=hot*.83,ambient=(.55*p.border+.35*edge)*(1-g)*p.depth*.55;
   p.R=285*sqrt((.34+.1*g)*v+energy+ambient);
   p.G=250*sqrt(.019*v+energy*(level<.5?.13+.46*level:.36+.76*(level-.5))+.3*ambient);
   p.B=245*sqrt(.027*v+energy*(level<.5?.02+.04*level:.04+.48*(level-.5))+.12*ambient)
  }
  for(let i=0;i<indices.length;i+=3)triangle(points[indices[i]],points[indices[i+1]],points[indices[i+2]]);
  ctx.putImageData(frame,0,0);return buffer;
 }
}
// RGB depth map from the DAW. Red gives depth, green the hair, blue the hands.
// A textured height field is projected at a very small viewing angle.
function relief(image,map){
 const screen=document.createElement('canvas');screen.width=760;screen.height=715;
 const gl=screen.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});
 if(!gl||!gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS))return ()=>image;
 const program=gl.createProgram();
 function shader(k,code){const s=gl.createShader(k);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('Shader');gl.attachShader(program,s)}
 shader(gl.VERTEX_SHADER,`attribute vec2 pos; uniform sampler2D maskMap; uniform float t,hit; varying vec2 uv;
 void main(){
  uv=pos; vec3 m=texture2D(maskMap,pos).rgb;
  float r=distance(pos,vec2(.48,.12)),a=m.g*(.003+.017*min(1.,r/.45)),wave=t*1.7-r*13.;
  float x=-.007*m.b*hit+a*(.62*sin(wave)+.38*sin(t*.55))+.0022*m.g*sin(t*3.1+pos.y*21.+pos.x*9.);
  vec2 chest=(pos-vec2(.43,.34))/vec2(pos.x>.43?.10:.17,.17);
  float breath=.005*max(m.r,m.g)*(1.-m.b)*min(1.,exp(-dot(chest,chest))+.35*exp(-100.*r*r))*sin(t*1.5708);
  float y=.004*m.b*hit+a*.45*cos(wave+1.3)+breath;
  float z=m.r*.08;
  gl_Position=vec4((pos.x+x-.5)*2.+sin(t*.48)*z*.07,(.5-pos.y+y)*2.,-z,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,`precision mediump float; varying vec2 uv; uniform sampler2D pic; void main(){gl_FragColor=texture2D(pic,uv);}`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return ()=>image;gl.useProgram(program);
 for(const [img,slot,name] of [[image,0,'pic'],[map,1,'maskMap']]){
  gl.activeTexture(gl.TEXTURE0+slot);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.uniform1i(gl.getUniformLocation(program,name),slot);
 }
 const mesh=[],tri=[];
 for(let y=0;y<180;y++)for(let x=0;x<191;x++){mesh.push(x/190,y/179);const i=y*191+x;if(x<190&&y<179)tri.push(i,i+1,i+192,i,i+192,i+191)}
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STATIC_DRAW);
 const pos=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(tri),gl.STATIC_DRAW);
 const time=gl.getUniformLocation(program,'t'),hit=gl.getUniformLocation(program,'hit');
 return (t,pulse)=>{if(gl.isContextLost())return image;gl.uniform1f(time,t);gl.uniform1f(hit,pulse);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,tri.length,gl.UNSIGNED_SHORT,0);return screen};
}
function light(ctx,x,y,r,color){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ff760000');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
}
export function attachRose({sound,level,enabled}){
 const panel=document.querySelector('#blossom'),small=document.querySelector('#keyRose'),toggle=document.querySelector('#roseToggle');
 const ctx=panel.getContext('2d'),mini=small.getContext('2d');
 let time=0,glow=0,angle=.55,bloom=.0,pulse=0,tick=0,raf=0,prev=0,timeout=0,force=false,show=false,muted=false,fly=[],plant,portrait,visible=true;
 const images=['goettin.webp','relief.png'].map(f=>{let img=new Image();img.src='./assets/'+f;return img});
 Promise.all(images.map(img=>img.decode())).then(()=>{try{portrait=relief(...images)}catch{portrait=()=>images[0]}wake()}).catch(()=>{toggle.hidden=true});
 function activate(on){
  show=on;panel.classList.toggle('show',on);toggle.setAttribute('aria-pressed',on);
  toggle.title=on?'Zur Illustration wechseln':'Die Rose aus ChronoScaleStudio zeigen';
  if(on){bloom=0;pulse=1;fly=[];tick=-1;wake()}
 }
 function wake(){if(!raf&&!document.hidden)raf=requestAnimationFrame(loop)}
 function play(){clearTimeout(timeout);if(!muted&&enabled())activate(true)}
 function quiet(){clearTimeout(timeout);timeout=setTimeout(()=>{if(!force&&sound.paused)activate(false)},2500)}
 function hit(strength=1){glow=max(glow,strength);pulse=1;fly.push(time);wake()}
 function loop(now){
  raf=0;if(!portrait||document.hidden||(!visible&&glow<.002&&!fly.length))return;
  if(now-prev<46&&enabled()){wake();return}
  const dt=min(.12,(now-prev)/1000);prev=now;
  const animated=enabled();
  const playing=visible&&show&&!sound.paused&&!sound.muted&&sound.volume>0;
  if(animated){time+=dt;angle+=dt*.1333*(1+2*glow);pulse*=exp(-dt*5.7);glow*=exp(-dt*2.341);
   if(playing){
    const [intensity,beat]=level();
    if(beat!==tick){tick=beat;pulse=.8;fly.push(time)}
    glow=max(glow,.08+intensity*.89)
   }
   fly=fly.filter(t=>{if(time-t<.85)return true;glow=max(.91,glow);return false});
   bloom=clamp(bloom+dt*(playing?.35:.23));
  }else if(!bloom)bloom=1;
  plant??=flower();
  const pic=plant(angle,glow,show?smooth(bloom):1);
  mini.clearRect(0,0,160,160);light(mini,80,80,80,'rgba(255,132,27,'+(.09+.4*glow)+')');mini.drawImage(pic,0,0,160,160);
  if(show&&visible){
   ctx.drawImage(portrait(time,pulse),0,0,760,715);
   ctx.globalCompositeOperation='lighter';light(ctx,376,489,256,'rgba(244,99,15,'+(.19+.38*glow)+')');
   light(ctx,511,246,85,'rgba(255,165,47,'+(.05+.26*pulse)+')');
   ctx.globalCompositeOperation='source-over';ctx.drawImage(pic,137,231,478,478);
   ctx.globalCompositeOperation='lighter';
   light(ctx,376,449,12+glow*38,'rgba(255,176,51,'+(.22+.68*glow)+')');
   for(const at of fly)for(let i=0;i<8;i++){
    const f=clamp((time-at)/.85-i*.015),x=511-f*135+sin(i+f*6)*f*48,y=246+f*f*230+sin(i*4+f*7)*20;
    light(ctx,x,y,8,'#ff881785');ctx.fillStyle='#ffcb6e';ctx.beginPath();ctx.arc(x,y,1.6,0,2*PI);ctx.fill();
   }
   for(let i=1;i<=27;i++){
    const f=(time*.062+i*.473)%1,x=375+323*sin(i*7.6+f*.79),y=710-650*f;
    ctx.fillStyle='rgba(255,117,43,'+(.55*sin(f*PI))+')';ctx.beginPath();ctx.ellipse(x,y,1+i%3,1+i%6,time+i,0,2*PI);ctx.fill()
   }
   ctx.globalCompositeOperation='source-over'
  }
  if(animated&&(show&&visible||glow>.008||fly.length))wake()
 }
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)wake()}).observe(panel);
 document.addEventListener('visibilitychange',wake);
 toggle.onclick=()=>{force=!show;muted=show;activate(!show)};
 sound.addEventListener('play',play);sound.addEventListener('pause',quiet);
 return {hit:()=>{if(enabled())hit()},wake,stop:()=>{cancelAnimationFrame(raf);raf=0}};
}
