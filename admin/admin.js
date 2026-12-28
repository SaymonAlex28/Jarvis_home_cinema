'use strict';
const $=id=>document.getElementById(id),demo=!JFC.configured;
let previewHandle=null, importRows=[], importRead=0;
const sourceName={youtube:'YouTube',mp4:'MP4',hls:'HLS',iframe:'Iframe'};
let api=null,user=null,connection=false,loaded=false,initialized=false,collectionImported=false,raw={},editing=null,deleteKey=null,busy=false,unsubscribe=null,installPrompt=null;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const button=(text,cls,fn)=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b};
const languageName={ru:'Русский',uk:'Українська',other:'Другой',unknown:'Язык не указан'};
const notice=t=>$('notice').textContent=t;
const msg=t=>$('form-msg').textContent=t;
function canWrite(){return !busy&&loaded&&(demo||(connection&&user?.uid===JFC.config.adminUid))}
function controls(){document.querySelectorAll('.mutation').forEach(b=>b.disabled=!canWrite());$('save').disabled=!canWrite();$('delete').disabled=!canWrite();importControls()}
function render(){
 const movies=JFC.normalize(raw),filter=$('filter').value,audio=$('audio-filter').value,q=$('search').value.toLocaleLowerCase('ru').replaceAll('ё','е').trim();
 $('total').textContent=movies.length;$('published').textContent=movies.filter(m=>!m.hidden).length;$('hidden-count').textContent=movies.filter(m=>m.hidden).length;$('seed').hidden=demo||initialized||!loaded;$('collection').hidden=demo||!initialized||!loaded||collectionImported;
 const filtered=movies.filter(m=>(filter==='all'||(filter==='hidden'?m.hidden:!m.hidden))&&(audio==='all'||m.language===audio)&&m.title.toLocaleLowerCase('ru').replaceAll('ё','е').includes(q));
 $('empty').hidden=filtered.length>0;
 $('items').replaceChildren(...filtered.map(m=>{
  const card=el('article','admin-card'),art=el('div','art'),im=el('img');im.alt='';im.loading='lazy';const src=JFC.displayThumb(m,'../player/thumbs/');if(src){im.src=src;im.onerror=()=>{if(m.sourceType==='youtube'&&!im.dataset.remote){im.dataset.remote='1';im.src=JFC.thumb(m.ids[0])}else im.remove()};art.append(im);}
  const info=el('div'),title=el('h3','',m.title);info.append(title,el('div','meta',[m.year||null,m.genre,languageName[m.language],m.kind==='series'?'Сериал':'Фильм',sourceName[m.sourceType],m.ids.length+' видео'].filter(Boolean).join(' · ')),el('span','tag'+(m.hidden?' muted':''),m.hidden?'Скрыт':'В кинотеатре'));
  const actions=el('div','actions');
  actions.append(button('Изменить','secondary mutation',()=>openEditor(m)),button(m.hidden?'Показать':'Скрыть','secondary mutation',()=>perform(async()=>{await write(m.key,{...m,hidden:!m.hidden});notice(m.hidden?'Фильм опубликован.':'Фильм скрыт.')})),button('Удалить','danger mutation',()=>{deleteKey=m.key;$('confirm-text').textContent='«'+m.title+'» будет удалён из каталога родителей.';$('confirm').showModal()}));
  card.append(art,info,actions);return card;
 }));if($('import-dialog').open)renderImport();controls();
}
function showDashboard(){ $('login').hidden=true;$('dashboard').hidden=false;$('logout').hidden=demo;$('account').textContent=demo?'Локальная демонстрация — без Firebase':user.email||'Администратор';render()}
async function write(key,movie){
 if(demo){const next={...JFC.getDemo()};if(movie)next[key]=JFC.record(movie);else delete next[key];JFC.saveDemo(next);raw=next;render()}
 else await api.saveMovie(key,movie);
}
async function perform(fn,errorTarget=notice){
 if(!canWrite())return;busy=true;controls();
 try{await fn()}catch(e){errorTarget('Ошибка: '+(e?.message||'проверьте интернет и правила доступа.'))}finally{busy=false;controls()}
}
function links(){
 const rows=$('links').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 if(!rows.length||rows.length>10)throw Error('Введите от 1 до 10 ссылок.');
 const type=$('source-type').value,ids=rows.map(v=>JFC.parseSource(type,v));if(ids.some(id=>!id))throw Error(type==='youtube'?'Неверная ссылка YouTube.':'Введите прямую HTTPS-ссылку выбранного типа (не HTML, не пароль и не ссылка на этот сайт).');
 if(new Set(ids).size!==ids.length)throw Error('Одна и та же серия указана дважды.');return ids;
}
function stopPreview(){previewHandle?.destroy();previewHandle=null;$('preview-video').replaceChildren();$('preview-box').hidden=true}
function sourceFields(){const type=$('source-type').value;const labels={youtube:'Ссылка YouTube (или ID)',mp4:'Прямая HTTPS-ссылка MP4',hls:'HTTPS-ссылка HLS (M3U8)',iframe:'HTTPS-ссылка на официальный embed-плеер'};$('links-label').textContent=labels[type];$('links').placeholder=type==='youtube'?'https://www.youtube.com/watch?v=…':'https://…';$('links-hint').textContent='Одна ссылка на строку, до 10 частей. '+(type==='youtube'?'':'Не вставляйте код HTML, пароли или приватные ссылки.');$('metadata').hidden=type!=='youtube'||!JFC.config.youtubeApiKey;}
function previewVideo(ids,index=0){
 stopPreview();$('preview-box').hidden=false;$('preview-part').replaceChildren(...ids.map((_,i)=>{const o=el('option','','Серия '+(i+1));o.value=String(i);return o}));$('preview-part').value=String(index);
 const id=ids[index],type=$('source-type').value;$('preview-source').href=JFC.sourceURL({sourceType:type},id);
 if(type==='iframe'){previewHandle=JFCMedia.frame($('preview-video'),id,'Предпросмотр видео');return}
 if(type==='mp4'||type==='hls'){previewHandle=JFCMedia.video($('preview-video'),type,id,{error:()=>msg('Видео недоступно. Проверьте ссылку, формат и разрешение сервера.')});previewHandle.start(false);return}
 const frame=el('iframe');frame.title='Предпросмотр видео';frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';frame.src='https://www.youtube.com/embed/'+id+'?hl=ru&rel=0&playsinline=1';$('preview-video').replaceChildren(frame);$('preview-source').href='https://www.youtube.com/watch?v='+id;
}
function openEditor(m=null){
 editing=m;stopPreview();$('edit-form').reset();msg('');
 $('editor-title').textContent=m?'Редактировать фильм':'Добавить фильм';
 $('source-type').value=m?.sourceType||'youtube';sourceFields();$('poster').value=m?.poster||'';
 $('links').value=m?m.ids.map(id=>JFC.sourceURL(m,id)).join('\n'):'';
 $('title').value=m?.title||'';$('year').value=m?m.year||'':new Date().getFullYear();$('studio').value=m?.studio||'';$('genre').value=m?.genre||'Комедии';if(!$('genre').value)$('genre').value='Другое';
 $('language').value=m?.language||'unknown';$('kind').value=m?.kind||'film';$('hide').checked=!!m?.hidden;$('official').checked=!!m;sourceFields();$('editor').showModal();controls()
}
function importControls(){
 const enabled=canWrite();
 $('import-save').disabled=!enabled||!$('import-official').checked||!JFC.planImport(importRows,raw).some(r=>r.status==='new');
 for(const id of ['import-file','import-hide','import-official','import-close','import-cancel'])$(id).disabled=busy;
}
function renderImport(){
 const plan=JFC.planImport(importRows,raw),counts={new:0,duplicate:0,invalid:0};
 for(const row of plan)counts[row.status]++;
 $('import-count').textContent=plan.length?'Новых: '+counts.new+' · Повторов: '+counts.duplicate+' · Ошибок: '+counts.invalid:'Выберите файл.';
 $('import-rows').hidden=!plan.length;
 $('import-rows').replaceChildren(...plan.map(row=>{
  const item=el('div','import-row'),info=el('div'),m=row.movie;
  info.append(el('strong','',m?.title||row.title),el('small','',m?[m.genre,languageName[m.language],m.studio].join(' · '):row.error));
  if(m){const link=el('a','import-link','YouTube ↗');link.href=JFC.sourceURL(m,m.ids[0]);link.target='_blank';link.rel='noopener noreferrer';info.append(link)}
  item.append(info,el('span','import-state '+row.status,({new:'Новый',duplicate:'Повтор',invalid:'Ошибка'})[row.status]));return item;
 }));importControls();
}
$('import-open').addEventListener('click',()=>{
 importRead++;importRows=[];$('import-form').reset();$('import-msg').textContent='';$('import-dialog').showModal();renderImport();
});
function closeImport(){if(!busy){importRead++;$('import-dialog').close()}}
$('import-dialog').addEventListener('cancel',e=>{if(busy)e.preventDefault();else importRead++});
$('import-close').addEventListener('click',closeImport);$('import-cancel').addEventListener('click',closeImport);
$('import-official').addEventListener('change',importControls);
$('import-file').addEventListener('change',async()=>{
 const token=++importRead;importRows=[];$('import-official').checked=false;$('import-msg').textContent='';renderImport();
 const file=$('import-file').files[0];if(!file)return;
 try{if(file.size>524288)throw Error('Файл слишком большой (до 512 КБ).');const text=await file.text();if(token!==importRead)return;importRows=JFC.parseImport(text);renderImport()}
 catch(e){if(token===importRead)$('import-msg').textContent=e.message}
});
$('import-form').addEventListener('submit',e=>{
 e.preventDefault();if(!$('import-official').checked||$('import-save').disabled)return;
 const rows=importRows,hide=$('import-hide').checked;
 perform(async()=>{
  let result;
  if(demo){const old={private:{movies:JFC.getDemo()}};result=JFC.mergeImport(old,rows,hide);if(result.data){raw=result.data.private.movies;JFC.saveDemo(raw);render()}}
  else result=await api.importMovies(rows,hide);
  importRead++;$('import-dialog').close();
  notice('Добавлено: '+result.added+' · Повторов: '+result.duplicates+' · Ошибок: '+result.invalid+(hide?' · Новые фильмы скрыты.':' · Новые фильмы опубликованы.'));
 },t=>$('import-msg').textContent=t);
});
$('add').addEventListener('click',()=>openEditor());$('cancel').addEventListener('click',()=>$('editor').close());$('editor').addEventListener('close',stopPreview);
$('source-type').addEventListener('change',()=>{stopPreview();sourceFields();$('official').checked=false;msg('')});
$('links').addEventListener('input',()=>{stopPreview();$('official').checked=false});
$('preview').addEventListener('click',()=>{try{previewVideo(links());msg('Запустите видео в плеере. Если оно не воспроизводится, выберите другой источник.')}catch(e){msg(e.message)}});
$('preview-part').addEventListener('change',()=>{try{previewVideo(links(),Number($('preview-part').value))}catch(e){msg(e.message)}});
$('metadata').addEventListener('click',async()=>{
 try{if($('source-type').value!=='youtube')return;const ids=links();$('metadata').disabled=true;msg('Получаем сведения…');
 const u=new URL('https://www.googleapis.com/youtube/v3/videos');u.search=new URLSearchParams({part:'snippet,status,contentDetails',id:ids.join(','),key:JFC.config.youtubeApiKey});
 const res=await fetch(u);if(!res.ok)throw Error('YouTube API недоступен. Проверьте ключ и квоту.');
 const data=await res.json(),byId=new Map((data.items||[]).map(v=>[v.id,v]));
 if(ids.some(id=>!byId.has(id)||!byId.get(id).status?.embeddable||byId.get(id).status?.privacyStatus!=='public'))throw Error('Не все видео публичны и разрешены для встраивания.');
 const first=byId.get(ids[0]);if(!$('title').value.trim())$('title').value=first.snippet.title.slice(0,180);if(!$('studio').value.trim())$('studio').value=first.snippet.channelTitle.slice(0,120);
 msg('Все видео разрешены для встраивания по данным API. Убедитесь, что канал официальный, и проверьте год фильма.');
 }catch(e){msg(e.message)}finally{$('metadata').disabled=false}
});
$('edit-form').addEventListener('submit',e=>{
 e.preventDefault();perform(async()=>{
  const ids=links(),sourceType=$('source-type').value,poster=$('poster').value.trim(),title=$('title').value.trim(),studio=$('studio').value.trim(),year=Number($('year').value);
  if(!title||!studio||!Number.isInteger(year)||(year!==0&&(year<1895||year>2100))||!$('official').checked)throw Error('Заполните все поля и подтвердите официальный источник.');
  if(poster&&!JFC.httpsURL(poster))throw Error('Ссылка на обложку должна начинаться с HTTPS.');
  const current=JFC.normalize(raw);if(current.some(m=>m.key!==editing?.key&&m.sourceType===sourceType&&m.ids.some(id=>ids.includes(id))))throw Error('Это видео уже есть в каталоге.');
  const key=editing?.key||(demo?'demo-'+Date.now()+'-'+Math.random().toString(36).slice(2,8):api.newKey());
  await write(key,{title,studio,year,genre:$('genre').value,language:$('language').value,kind:$('kind').value,sourceType,poster,ids,hidden:$('hide').checked,order:editing?.order||Date.now()});
  $('editor').close();notice('Фильм сохранён'+(demo?' в демо-каталоге.':'. Каталог родителей обновится автоматически.'));
 },msg)
});
$('keep').addEventListener('click',()=>$('confirm').close());$('delete').addEventListener('click',()=>perform(async()=>{await write(deleteKey,null);$('confirm').close();deleteKey=null;notice('Фильм удалён.')}));$('seed').addEventListener('click',()=>perform(async()=>{notice(await api.importSeed()?'Начальный каталог опубликован.':'Каталог уже был создан.')}));$('collection').addEventListener('click',()=>perform(async()=>{notice(await api.importCollection()?'Новая подборка добавлена. Твои фильмы сохранены.':'Подборка уже была добавлена.')}));$('audio-filter').addEventListener('change',render);$('search').addEventListener('input',render);$('filter').addEventListener('change',render);
$('login-form').addEventListener('submit',async e=>{e.preventDefault();if(!api)return;$('login-submit').disabled=true;notice('Вход…');try{await api.login($('email').value.trim(),$('password').value);$('password').value=''}catch{notice('Не удалось войти. Проверьте почту, пароль и настройки Firebase.')}finally{$('login-submit').disabled=false}});
$('logout').addEventListener('click',()=>api?.logout().catch(()=>notice('Не удалось выйти.')));
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});$('install').addEventListener('click',async()=>{if(installPrompt){const p=installPrompt;installPrompt=null;await p.prompt()}else $('install-help').showModal()});$('close-help').addEventListener('click',()=>$('install-help').close());window.addEventListener('appinstalled',()=>$('install').hidden=true);if(matchMedia('(display-mode: standalone)').matches)$('install').hidden=true;
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(console.warn);
if(demo){
 raw=JFC.getDemo();loaded=true;initialized=true;connection=true;notice('ДЕМО • изменения только в этом браузере. Для синхронизации настройте Firebase.');showDashboard();
 window.addEventListener('storage',e=>{if(e.key===JFC.demoKey){raw=JFC.getDemo();render()}});
}else{
 import('../firebase-bridge.js?v=2.4').then(a=>{
  api=a;api.watchConnection(connected=>{connection=connected;controls();if(user?.uid===JFC.config.adminUid)notice(connected?'Firebase подключён.':'Нет соединения с Firebase. Изменения отключены.')});
  api.watchAuth(async u=>{
   unsubscribe?.();unsubscribe=null;user=u;loaded=false;raw={};initialized=false;collectionImported=false;$('editor').close();$('confirm').close();$('import-dialog').close();importRead++;importRows=[];$('dashboard').hidden=true;controls();
   if(!u){$('login').hidden=false;notice('Войдите в свою учётную запись.');return}
   if(u.uid!==JFC.config.adminUid){await api.logout();notice('Эта учётная запись не является администратором.');return}
   showDashboard();notice('Загрузка каталога…');
   unsubscribe=api.watchAdmin(data=>{raw=data?.movies||{};initialized=!!data?.initialized;collectionImported=!!data?.collectionV21;loaded=true;render();notice(connection?'Каталог синхронизирован.':'Нет соединения с Firebase. Изменения отключены.')},()=>{loaded=false;controls();notice('Нет доступа к каталогу. Проверьте UID и database.rules.json.')});
  });
 }).catch(()=>notice('Не удалось загрузить Firebase SDK. Проверьте подключение и настройки.'));
}
