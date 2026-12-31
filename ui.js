export const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const shapes={
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  upload:'<path d="M12 16V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  playCircle:'<circle cx="12" cy="12" r="9.5"/><path d="M10 8.5v7l5.5-3.5z" fill="currentColor" stroke-width="1"/>',
  play:'<path fill="currentColor" d="M6.5 4v16L20 12z"/>',
  pause:'<path d="M8.5 5v14m7-14v14" stroke-width="4"/>',
  prev:'<path d="M5 5v14M19 5v14L8 12z" fill="currentColor"/>',next:'<path d="M19 5v14M5 5v14l11-7z" fill="currentColor"/>',
  speaker:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m-6 0 6-6"/>',
  menu:'<path d="M2 5h20M2 12h20M2 19h20"/>',x:'<path d="m5 5 14 14m0-14L5 19"/>',
  zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  package:'<path d="m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/>',
  flask:'<path d="M8 3h8m-6 0v7l-6 9q-.6 2 2 2h12q2.6 0 2-2l-6-9V3M7 15h10"/>',
  file:'<path d="M8 18V5l12-2v13M8 9l12-2"/><ellipse cx="5" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="16" rx="3" ry="2.5"/>',
  github:'<path stroke="none" fill="currentColor" d="M12 .7A11.55 11.55 0 0 0 8.35 23.2c.58.1.79-.25.79-.56v-2.16c-3.24.71-3.92-1.37-3.92-1.37-.52-1.36-1.3-1.72-1.3-1.72-1.05-.73.08-.71.08-.71 1.17.09 1.8 1.2 1.8 1.2 1.03 1.79 2.72 1.27 3.38.98.11-.75.4-1.27.74-1.56-2.58-.3-5.3-1.29-5.3-5.74 0-1.27.46-2.31 1.2-3.12-.12-.29-.52-1.49.12-3.1 0 0 .99-.32 3.18 1.19a11.2 11.2 0 0 1 5.79 0c2.2-1.51 3.16-1.19 3.16-1.19.64 1.61.24 2.81.12 3.1.75.81 1.2 1.85 1.2 3.12 0 4.46-2.73 5.45-5.32 5.73.42.37.79 1.08.79 2.18v3.17c0 .32.21.67.8.56A11.55 11.55 0 0 0 12 .7z"/>'
};
export const icon=k=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" aria-hidden="true">'+shapes[k]+'</svg>';
export const escape=s=>String(s??'').replace(/[<>"'&]/g,k=>'&#'+k.charCodeAt(0)+';');
export function set(button,key,label){button.innerHTML=icon(key);button.title=label;button.setAttribute('aria-label',label)}
all('[data-icon]').forEach(x=>x.innerHTML=icon(x.dataset.icon));
all('.emblem,.mini-wave').forEach(x=>{for(let v of [22,52,79,42,96,63,29]){let b=document.createElement('b');b.style.height=v+'%';x.append(b)}});
const burger=$('#burger'),menu=$('#menu');
function toggle(open){menu.classList.toggle('open',open);burger.setAttribute('aria-expanded',open);set(burger,open?'x':'menu',open?'Menü schließen':'Menü öffnen')}
burger.onclick=()=>toggle(!menu.classList.contains('open'));
document.addEventListener('click',e=>{if(!burger.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
function active(){
 let id='studio';
 for(const section of all('main>section'))if(section.getBoundingClientRect().top<=Math.min(260,innerHeight*.43))id=section.id;
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)id='community';
 for(const a of all('nav a')){const on=a.hash==='#'+id;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
}
addEventListener('scroll',active,{passive:true});active();
const modal=$('#modal');
export function openDialog(title,html,large=false){
  $('#modalHeading').textContent=title;$('#content').innerHTML=html;modal.classList.toggle('large',large);
  if(!modal.open)modal.showModal();modal.scrollTop=0;
}
$('#dismiss').onclick=()=>modal.close();
modal.onclose=()=>{$('#content').replaceChildren();if(['#impressum','#datenschutz'].includes(location.hash))history.replaceState(null,'',location.pathname)};
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
let timer;
export function notify(msg){clearTimeout(timer);$('#notice').textContent=msg;timer=setTimeout(()=>$('#notice').textContent='',3500)}
