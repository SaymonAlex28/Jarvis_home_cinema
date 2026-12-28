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
 const sourceTypes=['youtube','mp4','hls','iframe'];
 function sourceType(m){return m.sourceType===undefined?'youtube':sourceTypes.includes(m.sourceType)?m.sourceType:null}
 function httpsURL(input){
  const v=String(input||'').trim();if(!v||v.length>2048||/[\s\u0000-\u001f]/u.test(v))return null;
  try{const u=new URL(v);if(u.protocol!=='https:'||u.username||u.password||!u.hostname)return null;return u.href}catch{return null}
 }
 function parseSource(type,input){
  if(type==='youtube')return parseVideo(input);
  if(!sourceTypes.includes(type))return null;
  const v=httpsURL(input);if(!v)return null;
  if(type==='iframe'){const u=new URL(v);if(u.origin===location.origin)return null;}
  return v;
 }
 function sourceURL(m,id){return sourceType(m)==='youtube'?'https://www.youtube.com/watch?v='+id:id}
 function displayThumb(m,base){if(m.poster)return m.poster;if(sourceType(m)!=='youtube')return '';return LOCAL_THUMBS.includes(m.ids[0])?base+m.ids[0]+'.jpg':thumb(m.ids[0])}
 const languages=['ru','uk','other','unknown'], kinds=['film','series'];
 const known=new Map(MOVIES.flatMap(m=>m.ids.map(id=>[id,m])));
 function metadata(m){const k=known.get(m.ids?.[0]);return {language:languages.includes(m.language)?m.language:k?.language||'unknown',kind:kinds.includes(m.kind)?m.kind:k?.kind||(m.genre==='Сериалы'?'series':'film')};}
 function normalize(value){
  if(!value||typeof value!=='object')return [];
  return Object.entries(value).flatMap(([key,m])=>{
   if(!KEY.test(key)||!m||typeof m.title!=='string'||typeof m.genre!=='string'||typeof m.studio!=='string'||!Number.isInteger(m.year))return [];
   const type=sourceType(m);if(!type||!Array.isArray(m.ids)||!m.ids.length||m.ids.length>10||!m.ids.every(id=>typeof id==='string'&&(type==='youtube'?ID.test(id):parseSource(type,id)===id)))return [];
   return [{key,title:m.title,year:m.year,genre:m.genre,studio:m.studio,ids:m.ids,sourceType:type,poster:httpsURL(m.poster)||'',...metadata(m),hidden:m.hidden===true,order:Number(m.order)||0}];
  }).sort((a,b)=>a.order-b.order||a.title.localeCompare(b.title,'ru'));
 }
 function record(m){
  const type=sourceType(m);if(!type||!Array.isArray(m.ids)||!m.ids.length||m.ids.length>10||!m.ids.every(id=>typeof id==='string'&&(type==='youtube'?ID.test(id):parseSource(type,id)===id)))throw Error('Неверный источник видео.');
  const r={title:m.title,year:m.year,genre:m.genre,studio:m.studio,ids:[...m.ids],...metadata(m),hidden:!!m.hidden,order:m.order||Date.now()};
  if(type!=='youtube')r.sourceType=type;
  if(m.poster){const poster=httpsURL(m.poster);if(!poster)throw Error('Неверная ссылка на обложку.');r.poster=poster;}
  return r;
 }
 function seed(){return Object.fromEntries(MOVIES.map((m,i)=>[m.ids[0],{...record(m),order:i+1}]))}
 function mergeCollection(old){
  if(old?.private?.collectionV21)return;
  const a={...(old?.private?.movies||{})}, b={...(old?.public?.movies||{})};
  const used=new Set([...Object.values(a),...Object.values(b)].flatMap(m=>m?.ids||[]));
  let order=Math.max(0,...Object.values(a).map(m=>Number(m.order)||0));
  for(const m of EXTRA_MOVIES){if(m.ids.some(id=>used.has(id))||a[m.ids[0]]||b[m.ids[0]])continue;const r={...record(m),order:++order};a[m.ids[0]]=r;b[m.ids[0]]=r;m.ids.forEach(id=>used.add(id));}
  return {...old,private:{...old?.private,initialized:true,collectionV21:true,movies:a},public:{...old?.public,initialized:true,movies:b}};
 }
 const importGenres=['Комедии','Мелодрамы','Боевики','Приключения','Детективы','Военные','Драмы','Сериалы','Документальные','Природа и животные','Вестерны','Семейные','Фантастика','Другое'];
 function parseImport(text){
  if(typeof text!=='string'||text.length>524288)throw Error('Файл слишком большой (до 512 КБ).');
  let value;try{value=JSON.parse(text.replace(/^\uFEFF/,''))}catch{throw Error('Неверный JSON. Проверьте формат файла.')}
  const list=Array.isArray(value)?value:value?.movies;
  if(!Array.isArray(list)||!list.length||list.length>200)throw Error('Нужен массив movies или массив фильмов (1–200 записей).');
  return list.map((m,i)=>{
   try{
    if(!m||typeof m!=='object'||Array.isArray(m))throw Error('Запись должна быть объектом.');
    const title=typeof m.title==='string'?m.title.trim():'',studio=typeof m.studio==='string'?m.studio.trim():'';
    if(!title||title.length>180||!studio||studio.length>120)throw Error('Проверьте название и студию/канал.');
    if(!importGenres.includes(m.genre))throw Error('Неизвестный жанр.');
    const year=m.year??0;
    if(!Number.isInteger(year)||(year!==0&&(year<1895||year>2100)))throw Error('Неверный год.');
    if(!languages.includes(m.language)||!kinds.includes(m.kind))throw Error('Неверный язык или тип.');
    if(m.sourceType!==undefined&&m.sourceType!=='youtube')throw Error('Импорт поддерживает только YouTube.');
    const links=m.ids??m.urls??(m.url?[m.url]:null);
    if(!Array.isArray(links)||!links.length||links.length>10||links.some(x=>typeof x!=='string'))throw Error('Нужны 1–10 ссылок YouTube.');
    const ids=links.map(parseVideo);
    if(ids.some(id=>!id)||new Set(ids).size!==ids.length)throw Error('Неверная или повторная ссылка YouTube.');
    return {index:i+1,movie:{title,studio,year,genre:m.genre,language:m.language,kind:m.kind,ids}};
   }catch(e){return {index:i+1,title:typeof m?.title==='string'?m.title.slice(0,180):'Запись '+(i+1),error:e.message}}
  });
 }
 function planImport(rows,privateMovies={},publicMovies={}){
  const used=new Set([...Object.values(privateMovies||{}),...Object.values(publicMovies||{})].filter(m=>m&&sourceType(m)==='youtube'&&Array.isArray(m.ids)).flatMap(m=>m.ids));
  return rows.map(row=>{
   if(row.error)return {...row,status:'invalid'};
   if(row.movie.ids.some(id=>used.has(id)))return {...row,status:'duplicate'};
   row.movie.ids.forEach(id=>used.add(id));return {...row,status:'new'};
  });
 }
 function mergeImport(old,rows,hide=true){
  const a={...(old?.private?.movies||{})},b={...(old?.public?.movies||{})};
  const plan=planImport(rows,a,b),result={added:0,duplicates:plan.filter(r=>r.status==='duplicate').length,invalid:plan.filter(r=>r.status==='invalid').length,data:null};
  let order=Math.max(0,...[...Object.values(a),...Object.values(b)].map(m=>Number(m?.order)||0));
  for(const {movie,status} of plan){
   if(status!=='new')continue;
   const base='import-'+movie.ids[0];let key=base,n=1;while(Object.hasOwn(a,key)||Object.hasOwn(b,key))key=base+'-'+n++;
   const r=record({...movie,hidden:hide===true,order:++order});a[key]=r;if(!r.hidden)b[key]=r;result.added++;
  }
  if(result.added)result.data={...old,private:{...old?.private,initialized:true,movies:a},public:{...old?.public,initialized:true,movies:b}};
  return result;
 }
 function getDemo(){try{const raw=localStorage.getItem(demoKey);if(raw!==null)return JSON.parse(raw)}catch{}return seed()}
 function saveDemo(movies){localStorage.setItem(demoKey,JSON.stringify(movies))}
 const thumb=(id)=>'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg';
 return {config,configured,parseVideo,parseSource,sourceType,sourceURL,httpsURL,displayThumb,normalize,record,seed,mergeCollection,parseImport,planImport,mergeImport,getDemo,saveDemo,demoKey,thumb};
})();
