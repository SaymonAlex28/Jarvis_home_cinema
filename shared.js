'use strict';
window.JFC = (() => {
 const config=window.JFC_CONFIG||{}, ID=/^[A-Za-z0-9_-]{11}$/, KEY=/^[A-Za-z0-9_-]{1,80}$/;
 const configured=!!(config.firebase?.apiKey&&config.firebase?.authDomain&&config.firebase?.databaseURL&&config.firebase?.projectId&&config.firebase?.appId&&config.adminUid);
 const demoKey='jfc-v2-demo';
 function parseVideo(input){
  const v=String(input).trim();if(ID.test(v))return v;
  try{const u=new URL(v);if(!['http:','https:'].includes(u.protocol))return null;
   let id;if(u.hostname==='youtu.be')id=u.pathname.split('/')[1];else if(['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','www.youtube-nocookie.com','youtube-nocookie.com'].includes(u.hostname)){const parts=u.pathname.split('/');id=u.searchParams.get('v')||(['embed','shorts','live'].includes(parts[1])?parts[2]:null)}
   return ID.test(id||'')?id:null;
  }catch{return null}
 }
 const languages=['ru','uk','other','unknown'], kinds=['film','series'];
 const known=new Map(MOVIES.flatMap(m=>m.ids.map(id=>[id,m])));
 function metadata(m){const k=known.get(m.ids?.[0]);return {language:languages.includes(m.language)?m.language:k?.language||'unknown',kind:kinds.includes(m.kind)?m.kind:k?.kind||(m.genre==='Сериалы'?'series':'film')};}
 function normalize(value){
  if(!value||typeof value!=='object')return [];
  return Object.entries(value).flatMap(([key,m])=>{
   if(!KEY.test(key)||!m||typeof m.title!=='string'||typeof m.genre!=='string'||typeof m.studio!=='string'||!Number.isInteger(m.year))return [];
   if(!Array.isArray(m.ids)||!m.ids.length||m.ids.length>10||!m.ids.every(id=>typeof id==='string'&&ID.test(id)))return [];
   return [{key,title:m.title,year:m.year,genre:m.genre,studio:m.studio,ids:m.ids,...metadata(m),hidden:m.hidden===true,order:Number(m.order)||0}];
  }).sort((a,b)=>a.order-b.order||a.title.localeCompare(b.title,'ru'));
 }
 function record(m){return {title:m.title,year:m.year,genre:m.genre,studio:m.studio,ids:[...m.ids],...metadata(m),hidden:!!m.hidden,order:m.order||Date.now()}}
 function seed(){return Object.fromEntries(MOVIES.map((m,i)=>[m.ids[0],{...record(m),order:i+1}]))}
 function mergeCollection(old){
  if(old?.private?.collectionV21)return;
  const a={...(old?.private?.movies||{})}, b={...(old?.public?.movies||{})};
  const used=new Set([...Object.values(a),...Object.values(b)].flatMap(m=>m?.ids||[]));
  let order=Math.max(0,...Object.values(a).map(m=>Number(m.order)||0));
  for(const m of EXTRA_MOVIES){if(m.ids.some(id=>used.has(id))||a[m.ids[0]]||b[m.ids[0]])continue;const r={...record(m),order:++order};a[m.ids[0]]=r;b[m.ids[0]]=r;m.ids.forEach(id=>used.add(id));}
  return {...old,private:{...old?.private,initialized:true,collectionV21:true,movies:a},public:{...old?.public,initialized:true,movies:b}};
 }
 function getDemo(){try{const raw=localStorage.getItem(demoKey);if(raw!==null)return JSON.parse(raw)}catch{}return seed()}
 function saveDemo(movies){localStorage.setItem(demoKey,JSON.stringify(movies))}
 const thumb=(id)=>'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg';
 return {config,configured,parseVideo,normalize,record,seed,mergeCollection,getDemo,saveDemo,demoKey,thumb};
})();
