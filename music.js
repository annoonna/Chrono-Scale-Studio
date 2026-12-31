import {$,all,set,openDialog,notify} from './ui.js';
import {attachRose} from './rose.js';
const art=$('#embers'),ctx=art.getContext('2d'),motion=$('.motion'),pref=matchMedia('(prefers-reduced-motion: reduce)');
let moving=!pref.matches,frame,prev=0;
const rand=n=>Math.abs(Math.sin(n*59.2384)*131.22)%1;
function scale(canvas,c){
  const res=Math.min(2,devicePixelRatio||1);canvas.width=canvas.clientWidth*res;canvas.height=canvas.clientHeight*res;c.setTransform(res,0,0,res,0,0);
}
function draw(t){
 const w=art.clientWidth,h=art.clientHeight;
 ctx.clearRect(0,0,w,h);
 // Each strand has its own phase and bends under the harp.
 if(w>680){
 const gradient=ctx.createLinearGradient(0,0,w,0);
 for(const [x,a] of [[0,.52],[.12,.17],[.26,.025],[.46,.17],[.57,.58],[.72,.05],[.88,.18],[1,.65]])gradient.addColorStop(x,'rgba(250,137,28,'+a+')');
 ctx.strokeStyle=gradient;
 for(let j=0;j<20;j++){
  const y=j/19,osc=12*Math.sin(t*.7+j*.07);
  ctx.beginPath();ctx.moveTo(-2,h*(.78+y*.105)+osc);
  ctx.bezierCurveTo(w*.18,h*(.97+y*.14),w*.29,h*(1.12-.12*y),w*.47,h*(.79+y*.075)+osc);
  ctx.bezierCurveTo(w*.67,h*(.39+y*.42),w*.83,h*(1.15-y*.16),w*1.03,h*(.54+y*.26)+osc);
  ctx.lineWidth=j%7===0?1.1:.48;ctx.globalAlpha=.6;ctx.stroke()
 }
 }
 for(let i=1;i<142;i++){
  const x=w*rand(i)+8*Math.sin(i+t*.33),y=h*((rand(i+132)+1-t*.013*(.6+rand(i+55))%1)%1);
  if(w>680&&x<w*.42&&y<h*.8&&x>w*.055||w<=680&&y>h*.55)continue;
  const r=.42+rand(i+254)**4*1.18;
  ctx.globalAlpha=.28+.38*(.5+.5*Math.sin(i+t));ctx.fillStyle=i%4?'#fb8b1a':'#ffe99a';
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
 }
 ctx.globalAlpha=1;
}
function tick(t){if(t-prev>44){draw(t/1000);prev=t}frame=requestAnimationFrame(tick)}
function restart(){cancelAnimationFrame(frame);scale(art,ctx);draw(0);set(motion,moving?'pause':'play',moving?'Animation anhalten':'Animation starten');if(moving&&!document.hidden&&art.getBoundingClientRect().bottom>=0)frame=requestAnimationFrame(tick)}
motion.onclick=()=>{moving=!moving;restart()};pref.onchange=()=>{moving=!pref.matches;restart()};document.addEventListener('visibilitychange',restart);
new ResizeObserver(restart).observe(art);new IntersectionObserver(restart).observe(art);
const titles=[['freya','Freyas Erwachen','freya.webp',25,84],['glut','Glutstrom','klang.webp',20,112],['nacht','Nachthimmel','rose.png',28,74]];
const sound=$('#sound'),play=$('#play'),seek=$('#seek'),vol=$('#volume'),wave=$('#wave'),c=wave.getContext('2d');
const format=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0');
let index=0,levels=[],pending=0;
function waveform(){
 const w=wave.clientWidth,h=wave.clientHeight,n=Math.floor(w/4),progress=Number(seek.value)/Number(seek.max);
 c.clearRect(0,0,w,h);
 for(let i=0;i<n;i++){
 let k=Math.floor(levels.length*i/n),p=(levels[k]??56)/100;
 let height=Math.max(2,h*.95*(.25+.75*rand(i+23))*p**1.5);
 c.fillStyle=i<=n*progress?'#ffb346':'#897969';c.beginPath();c.roundRect(i*4,(h-height)/2,2.1,height,2);c.fill();
 }
}
new ResizeObserver(()=>{scale(wave,c);waveform()}).observe(wave);
function sync(){const seconds=sound.currentTime||0;seek.value=seconds;$('#elapsed').textContent=format(seconds);seek.setAttribute('aria-valuetext',format(seconds)+' von '+format(+seek.max));waveform()}
function start(){sound.play().catch(e=>{if(e.name!=='AbortError')$('#audioError').textContent='Wiedergabe nicht möglich. Bitte versuche einen anderen Titel.'})}
function song(i,go){
 const seq=++pending;index=(i+titles.length)%titles.length;
 const [id,name,img,duration,bpm]=titles[index];
 sound.src='./assets/'+id+'.mp3';$('#track').textContent=name;$('#credit').textContent='Demo-Track · '+bpm+' BPM';$('#cover').src='./assets/'+img;$('#midi').href='./assets/'+id+'.mid';
 $('#audioError').textContent='';seek.max=duration;$('#length').textContent=format(duration);sync();
 fetch('./assets/'+id+'.json').then(r=>r.json()).then(data=>{if(seq===pending){levels=data.levels;waveform()}}).catch(()=>{});
 if(go)start();
}
sound.onloadedmetadata=()=>{seek.max=sound.duration;$('#length').textContent=format(sound.duration);sync()};
sound.onplay=()=>set(play,'pause','Pausieren');sound.onpause=()=>set(play,'play','Abspielen');
sound.ontimeupdate=sync;sound.onended=()=>{sound.currentTime=0;sync()};
play.onclick=()=>sound.paused?start():sound.pause();
$('#prev').onclick=()=>song(index-1,true);$('#next').onclick=()=>song(index+1,true);
seek.oninput=()=>{if(sound.preload==='none')sound.preload='metadata';sound.currentTime=+seek.value;sync()};
function volume(){const v=sound.muted?0:sound.volume;vol.value=v;vol.style.setProperty('--vol',v*100+'%');set($('#mute'),v?'speaker':'mute',v?'Stummschalten':'Ton einschalten')}
vol.oninput=()=>{sound.volume=+vol.value;sound.muted=false;volume()};
$('#mute').onclick=()=>{if(!sound.volume){sound.volume=.75;sound.muted=false}else sound.muted=!sound.muted;volume()};
sound.volume=.75;volume();song(0,false);
const rose=attachRose({sound,level:()=>[Math.min(1,((levels[Math.floor(sound.currentTime/+seek.max*levels.length)]||0)/100)**1.8),Math.floor(sound.currentTime*titles[index][4]/60)],enabled:()=>moving});
motion.addEventListener('click',()=>moving?rose.wake():rose.stop());
pref.addEventListener('change',()=>moving?rose.wake():rose.stop());
const views=[
 ['Arranger','rahmen_ueberblick','Lege deine Clips auf der Zeitachse ab. Ziehe mit gedrückter Strg-Taste eine Kopie an ihren neuen Platz. Ein Doppelklick öffnet den passenden Editor.'],
 ['Pianoroll','pianoroll_ueberblick','Zeichne MIDI-Noten, ändere ihren Anschlag und forme den Ausdruck einzelner Töne. Scale Lock hält deine Melodie auf Wunsch in der Tonart.'],
 ['Audio-Editor','audio_ueberblick','Schneide an einem Anschlag oder direkt am Raster. Das Projekt merkt sich die Schnitte und lässt die ursprüngliche Aufnahme unberührt.'],
 ['Tonhöhen','tonhoehen_ueberblick','Vergleiche die Tonhöhen einer Aufnahme mit deiner Skala. Die farbigen Noten zeigen, wo ein Ton einsetzt und wie er verläuft.'],
 ['Mischpult','mischpult','Stimme Pegel und Panorama deiner Spuren aufeinander ab. Schalte eine Spur solo, um sie getrennt vom restlichen Mix zu hören.']
];
let view=0;const screen=$('#screen');
function choose(i){
 view=i;const [name,img,desc]=views[i];screen.src='./assets/'+img+'.png';screen.alt=name+' im ChronoScaleStudio-Handbuch';$('#description').textContent=desc;all('#choices button').forEach((el,k)=>el.setAttribute('aria-pressed',i===k));
}
views.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>choose(i);$('#choices').append(b)});choose(0);
$('.shot').onclick=$('#expand').onclick=()=>openDialog(views[view][0],'<img src="'+screen.src+'" alt="'+screen.alt+'"><p>'+views[view][2]+'</p>',true);
const labels=['D','Dis','E','F','Fis','G','Gis','A','B','H','C','Cis','D'],scaleD=[0,2,3,5,7,8,10,12];
let mode='Snap',ac;
all('#modes button').forEach(b=>b.onclick=()=>{mode=b.textContent;all('#modes button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#played').textContent=mode+' · Spiele eine Taste.'});
function note(i){
 const fits=scaleD.includes(i),out=fits||mode==='Aus'?i:i-1;
 if(!fits&&mode==='Reject'){$('#played').textContent=labels[i]+' gehört nicht zu D-Moll und bleibt stumm.';return}
 sound.pause();
 try {
  ac??=new AudioContext();if(ac.state==='suspended')ac.resume();let now=ac.currentTime;
  for(let n of [1,2,3,4]){
   const oscillator=ac.createOscillator(),gain=ac.createGain();oscillator.frequency.value=293.665*2**(out/12)*n;
   gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.14/n,now+.009);gain.gain.exponentialRampToValueAtTime(.0001,now+1.4/Math.sqrt(n));
   oscillator.connect(gain);gain.connect(ac.destination);oscillator.start(now);oscillator.stop(now+1.5)
  }
  rose.hit();const key=all('.key')[out];key.classList.add('hit');setTimeout(()=>key.classList.remove('hit'),340);
  $('#played').textContent=out===i?labels[i]+' erklingt unverändert.':labels[i]+' wird auf '+labels[out]+' gerückt.';
 }catch{notify('Web Audio ist in diesem Browser nicht verfügbar.')}
}
let whites=0;
labels.forEach((name,i)=>{const key=document.createElement('button');key.className='key';key.textContent=name;key.setAttribute('aria-label',name+(i===12?' oben':''));key.onclick=()=>note(i);
 if([1,4,6,8,11].includes(i)){key.classList.add('dark');key.style.left=(whites*12.5-4)+'%'}else whites++;$('#keys').append(key)});
