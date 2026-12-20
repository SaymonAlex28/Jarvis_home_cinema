'use strict';
const $=id=>document.getElementById(id),demo=!JFC.configured;
let api=null,user=null,connection=false,loaded=false,initialized=false,collectionImported=false,raw={},editing=null,deleteKey=null,busy=false,unsubscribe=null,installPrompt=null;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const button=(text,cls,fn)=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b};
const languageName={ru:'Русский',uk:'Українська',other:'Другой',unknown:'Язык не указан'};
const notice=t=>$('notice').textContent=t;
const msg=t=>$('form-msg').textContent=t;
function canWrite(){return !busy&&loaded&&(demo||(connection&&user?.uid===JFC.config.adminUid))}
function controls(){document.querySelectorAll('.mutation').forEach(b=>b.disabled=!canWrite());$('save').disabled=!canWrite();$('delete').disabled=!canWrite()}
function render(){
 const movies=JFC.normalize(raw),filter=$('filter').value,audio=$('audio-filter').value,q=$('search').value.toLocaleLowerCase('ru').replaceAll('ё','е').trim();
 $('total').textContent=movies.length;$('published').textContent=movies.filter(m=>!m.hidden).length;$('hidden-count').textContent=movies.filter(m=>m.hidden).length;$('seed').hidden=demo||initialized||!loaded;$('collection').hidden=demo||!initialized||!loaded||collectionImported;
 const filtered=movies.filter(m=>(filter==='all'||(filter==='hidden'?m.hidden:!m.hidden))&&(audio==='all'||m.language===audio)&&m.title.toLocaleLowerCase('ru').replaceAll('ё','е').includes(q));
 $('empty').hidden=filtered.length>0;
 $('items').replaceChildren(...filtered.map(m=>{
  const card=el('article','admin-card'),art=el('div','art'),im=el('img');im.alt='';im.loading='lazy';const bundled=LOCAL_THUMBS.includes(m.ids[0]);im.src=bundled?'../player/thumbs/'+m.ids[0]+'.jpg':JFC.thumb(m.ids[0]);if(!bundled)im.dataset.remote='1';im.onerror=()=>{if(!im.dataset.remote){im.dataset.remote='1';im.src=JFC.thumb(m.ids[0])}else im.remove()};art.append(im);
  const info=el('div'),title=el('h3','',m.title);info.append(title,el('div','meta',[m.year||null,m.genre,languageName[m.language],m.kind==='series'?'Сериал':'Фильм',m.ids.length+' видео'].filter(Boolean).join(' · ')),el('span','tag'+(m.hidden?' muted':''),m.hidden?'Скрыт':'В кинотеатре'));
  const actions=el('div','actions');
  actions.append(button('Изменить','secondary mutation',()=>openEditor(m)),button(m.hidden?'Показать':'Скрыть','secondary mutation',()=>perform(async()=>{await write(m.key,{...m,hidden:!m.hidden});notice(m.hidden?'Фильм опубликован.':'Фильм скрыт.')})),button('Удалить','danger mutation',()=>{deleteKey=m.key;$('confirm-text').textContent='«'+m.title+'» будет удалён из каталога родителей.';$('confirm').showModal()}));
  card.append(art,info,actions);return card;
 }));controls();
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
 const ids=rows.map(JFC.parseVideo);if(ids.some(id=>!id))throw Error('Одна из ссылок не является ссылкой на видео YouTube.');
 if(new Set(ids).size!==ids.length)throw Error('Одна и та же серия указана дважды.');return ids;
}
function stopPreview(){$('preview-video').replaceChildren();$('preview-box').hidden=true}
function previewVideo(ids,index=0){
 $('preview-box').hidden=false;$('preview-part').replaceChildren(...ids.map((_,i)=>{const o=el('option','','Серия '+(i+1));o.value=String(i);return o}));$('preview-part').value=String(index);
 const id=ids[index],frame=el('iframe');frame.title='Предпросмотр видео';frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';frame.src='https://www.youtube.com/embed/'+id+'?hl=ru&rel=0&playsinline=1';$('preview-video').replaceChildren(frame);$('preview-source').href='https://www.youtube.com/watch?v='+id;
}
function openEditor(m=null){
 editing=m;stopPreview();$('edit-form').reset();msg('');
 $('editor-title').textContent=m?'Редактировать фильм':'Добавить фильм';
 $('links').value=m?m.ids.map(id=>'https://www.youtube.com/watch?v='+id).join('\n'):'';
 $('title').value=m?.title||'';$('year').value=m?m.year||'':new Date().getFullYear();$('studio').value=m?.studio||'';$('genre').value=m?.genre||'Комедии';if(!$('genre').value)$('genre').value='Другое';
 $('language').value=m?.language||'unknown';$('kind').value=m?.kind||'film';$('hide').checked=!!m?.hidden;$('official').checked=!!m;$('metadata').hidden=!JFC.config.youtubeApiKey;$('editor').showModal();controls()
}
$('add').addEventListener('click',()=>openEditor());$('cancel').addEventListener('click',()=>$('editor').close());$('editor').addEventListener('close',stopPreview);
$('links').addEventListener('input',()=>{stopPreview();$('official').checked=false});
$('preview').addEventListener('click',()=>{try{previewVideo(links());msg('Запустите видео в плеере. Если оно не воспроизводится, выберите другой источник.')}catch(e){msg(e.message)}});
$('preview-part').addEventListener('change',()=>{try{previewVideo(links(),Number($('preview-part').value))}catch(e){msg(e.message)}});
$('metadata').addEventListener('click',async()=>{
 try{const ids=links();$('metadata').disabled=true;msg('Получаем сведения…');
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
  const ids=links(),title=$('title').value.trim(),studio=$('studio').value.trim(),year=Number($('year').value);
  if(!title||!studio||!Number.isInteger(year)||(year!==0&&(year<1895||year>2100))||!$('official').checked)throw Error('Заполните все поля и подтвердите официальный источник.');
  const current=JFC.normalize(raw);if(current.some(m=>m.key!==editing?.key&&m.ids.some(id=>ids.includes(id))))throw Error('Это видео уже есть в каталоге.');
  const key=editing?.key||(demo?'demo-'+Date.now()+'-'+Math.random().toString(36).slice(2,8):api.newKey());
  await write(key,{title,studio,year,genre:$('genre').value,language:$('language').value,kind:$('kind').value,ids,hidden:$('hide').checked,order:editing?.order||Date.now()});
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
 import('../firebase-bridge.js').then(a=>{
  api=a;api.watchConnection(connected=>{connection=connected;controls();if(user?.uid===JFC.config.adminUid)notice(connected?'Firebase подключён.':'Нет соединения с Firebase. Изменения отключены.')});
  api.watchAuth(async u=>{
   unsubscribe?.();unsubscribe=null;user=u;loaded=false;raw={};initialized=false;collectionImported=false;$('editor').close();$('confirm').close();$('dashboard').hidden=true;controls();
   if(!u){$('login').hidden=false;notice('Войдите в свою учётную запись.');return}
   if(u.uid!==JFC.config.adminUid){await api.logout();notice('Эта учётная запись не является администратором.');return}
   showDashboard();notice('Загрузка каталога…');
   unsubscribe=api.watchAdmin(data=>{raw=data?.movies||{};initialized=!!data?.initialized;collectionImported=!!data?.collectionV21;loaded=true;render();notice(connection?'Каталог синхронизирован.':'Нет соединения с Firebase. Изменения отключены.')},()=>{loaded=false;controls();notice('Нет доступа к каталогу. Проверьте UID и database.rules.json.')});
  });
 }).catch(()=>notice('Не удалось загрузить Firebase SDK. Проверьте подключение и настройки.'));
}
