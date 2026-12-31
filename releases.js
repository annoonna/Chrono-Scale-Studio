export const project='https://github.com/annoonna/Chrono-Scale-Studio';
export const api='https://api.github.com/repos/annoonna/Chrono-Scale-Studio/releases?per_page=100';
export function githubItems(releases){
  const items=[];
  for(const r of releases){
    if(r.draft||!r.published_at)continue;
    for(const a of r.assets||[]){
      if(a.state!=='uploaded'||!/^ChronoScaleStudio_v[0-9_]+.*\.zip$/i.test(a.name)||/NICHT_ABGENOMMEN|AUDIT|WEBSITE/i.test(a.name))continue;
      if(!a.browser_download_url?.startsWith(project+'/releases/download/'))continue;
      const test=r.prerelease||/zwischenstand|beta|alpha|nightly|preview|[_-]rc\d/i.test(a.name+' '+r.tag_name);
      if(!test&&!/TEAM_READY/i.test(a.name))continue;
      items.push({channel:test?'test':'release',date:r.published_at,version:r.tag_name,title:r.name||a.name,name:a.name,notes:(r.body||'').slice(0,420),size:a.size,href:a.browser_download_url,sha:/^sha256:[a-f0-9]{64}$/.test(a.digest)?a.digest.slice(7):''});
    }
  }
  return items;
}
export const contentsApi='https://api.github.com/repos/annoonna/Chrono-Scale-Studio/contents?ref=main';
export function rootItems(files){
 const out=[];
 for(const a of files){
  if(a.type!=='file'||!a.size)continue;
  const m=/^ChronoScaleStudio_v(\d+(?:_\d+){3})_(TEAM_READY|ZWISCHENSTAND_(\d+))\.zip$/i.exec(a.name);
  if(!m)continue;
  out.push({channel:m[3]?'test':'release',name:a.name,version:m[1].replaceAll('_','.'),title:m[3]?'Zwischenstand '+m[3]:'ChronoScaleStudio',notes:'Quellpaket für Linux aus dem Projektarchiv auf GitHub.',size:a.size,href:project+'/raw/refs/heads/main/'+encodeURIComponent(a.name)})
 }
 return out.sort((a,b)=>b.name.localeCompare(a.name,'de',{numeric:true}))
}
