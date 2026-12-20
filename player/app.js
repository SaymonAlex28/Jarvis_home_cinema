'use strict';
const $=id=>document.getElementById(id);
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('jfc-'+key))??fallback}catch{return fallback}};
const save=(key,value)=>{try{localStorage.setItem('jfc-'+key,JSON.stringify(value))}catch{}};
let favorites=new Set(read('favorites',[])), positions=read('positions',{}), recent=read('recent',null);
let category='Все', selected=null, episode=0, player=null, ready=false, generation=0, timer=null, apiPromise=null, lastFocus=null, installPrompt=null;
const movieKey=m=>m.key||m.ids[0];
let movies=JFC.configured?[]:JFC.normalize(JFC.getDemo()).filter(m=>!m.hidden);
let categories=['Все','Избранное',...new Set(movies.map(m=>m.genre))];
function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node}
function button(text,cls,fn){const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b}
function time(t){let n=Math.floor(Number(t)||0);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
function renderGenres(){
 $('genres').replaceChildren(...categories.map(c=>{const b=button(c,'secondary',()=>{category=c;renderGenres();renderMovies()});b.setAttribute('aria-pressed',String(category===c));return b}));
}
function renderRecent(){
 const m=movies.find(x=>movieKey(x)===recent?.movie);
 const target=$('recent');target.hidden=!m;target.replaceChildren();if(!m)return;
 const part=m.ids.includes(recent.id)?m.ids.indexOf(recent.id):0;
 const t=positions[m.ids[part]]||0;
 const c=el('div','recent-card'),info=el('div');
 info.append(el('small','',t>0?'Продолжить просмотр · '+time(t):'Последний фильм'),el('strong','',m.title+(m.ids.length>1?' · Серия '+(part+1):'')));
 c.append(info,button('▶︎ Смотреть','primary',()=>openMovie(m,part)));target.append(c);
}
function renderMovies(){
 const q=$('query').value.trim().toLocaleLowerCase('ru').replaceAll('ё','е');
 const visible=movies.filter(m=>(category==='Все'||(category==='Избранное'?favorites.has(movieKey(m)):m.genre===category))&&m.title.toLocaleLowerCase('ru').replaceAll('ё','е').includes(q));
 $('heading').textContent=category==='Все'?'Все фильмы':category;$('count').textContent=visible.length+' из '+movies.length;$('empty').hidden=visible.length!==0;
 $('movies').replaceChildren(...visible.map(m=>{
  const card=el('article','movie'),art=el('div','art'),image=el('img');
  const bundled=MOVIES.some(v=>v.ids.includes(m.ids[0]));image.src=bundled?'./thumbs/'+m.ids[0]+'.jpg':JFC.thumb(m.ids[0]);if(!bundled)image.dataset.remote='1';image.alt='';image.loading='lazy';image.addEventListener('error',()=>{if(!image.dataset.remote){image.dataset.remote='1';image.src='https://i.ytimg.com/vi/'+m.ids[0]+'/hqdefault.jpg'}else image.remove()});art.append(image);
  const fav=button(favorites.has(movieKey(m))?'★':'☆','fav',()=>{
   favorites.has(movieKey(m))?favorites.delete(movieKey(m)):favorites.add(movieKey(m));save('favorites',[...favorites]);renderMovies();
   Array.from($('movies').querySelectorAll('.fav')).find(b=>b.dataset.id===movieKey(m))?.focus();
  });fav.dataset.id=movieKey(m);fav.setAttribute('aria-label','Избранное: '+m.title);fav.setAttribute('aria-pressed',String(favorites.has(movieKey(m))));
  const details=el('div','details'),title=el('h3','',m.title);
  const play=button('▶︎ Смотреть','primary',()=>openMovie(m,0));play.setAttribute('aria-label','Смотреть: '+m.title);
  details.append(title,el('div','meta',m.year+' · '+m.studio+(m.ids.length>1?' · '+m.ids.length+' серии':'')),play);
  card.append(art,fav,details);return card;
 }));
}
function remember(){
 if(!selected||!ready||!player)return;
 try{const id=selected.ids[episode],t=player.getCurrentTime(),d=player.getDuration();
 if(Number.isFinite(t)&&t>=0){positions[id]=d>0&&d-t<5?0:Math.floor(t);save('positions',positions)}}catch{}
}
function dispose(){remember();generation++;clearInterval(timer);timer=null;try{player?.destroy()}catch{}player=null;ready=false;$('video').replaceChildren();$('toggle').disabled=true;$('restart').disabled=true}
function loadAPI(){
 if(window.YT?.Player)return Promise.resolve();
 if(apiPromise)return apiPromise;
 apiPromise=new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>reject(new Error('timeout')),13000);
  window.onYouTubeIframeAPIReady=()=>{clearTimeout(timeout);resolve()};
  const script=el('script');script.src='https://www.youtube.com/iframe_api';script.onerror=()=>{clearTimeout(timeout);script.remove();reject(new Error('network'))};document.head.append(script);
 }).catch(e=>{apiPromise=null;throw e});return apiPromise;
}
function status(s){$('player-status').textContent=s}
function showEpisode(index){
 dispose();episode=index;const token=generation,id=selected.ids[index];
 if(history.state?.movie===movieKey(selected))history.replaceState({movie:movieKey(selected),episode:index},'');
 recent={movie:movieKey(selected),id};save('recent',recent);
 $('episodes').replaceChildren(...(selected.ids.length>1?selected.ids.map((_,i)=>{const b=button('Серия '+(i+1),'secondary',()=>showEpisode(i));b.setAttribute('aria-pressed',String(i===index));return b}):[]));
 $('next').hidden=index+1>=selected.ids.length;$('source').href='https://www.youtube.com/watch?v='+id;
 $('toggle').textContent='▶︎ Воспроизвести';
 const frame=el('iframe');frame.id='yt-player';frame.title=selected.title;frame.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen; web-share';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';
 const params=new URLSearchParams({autoplay:'1',controls:'1',fs:'1',playsinline:'1',rel:'0',hl:'ru',enablejsapi:'1',origin:location.origin,start:String(positions[id]||0)});
 frame.src='https://www.youtube.com/embed/'+id+'?'+params;
 $('video').append(frame);status('Загрузка фильма…');
 const errorText={
  2:'Ошибка ссылки на фильм.',5:'YouTube не смог воспроизвести видео.',100:'Фильм удалён или закрыт.',101:'Правообладатель запретил просмотр во встроенном плеере.',150:'Правообладатель запретил просмотр во встроенном плеере.',153:'YouTube не определил источник запроса. Откройте приложение через HTTPS.'
 };
 if(!navigator.onLine)status('Нет интернета. Подключитесь к сети и выберите фильм ещё раз.');
 loadAPI().then(()=>{
  if(token!==generation||!selected)return;
  player=new YT.Player(frame,{events:{
   onReady:()=>{if(token!==generation)return;ready=true;$('toggle').disabled=false;$('restart').disabled=false;status('Если фильм не начался, нажмите ▶︎.');timer=setInterval(remember,5000)},
   onStateChange:e=>{if(token!==generation)return;if(e.data===1){$('toggle').textContent='Ⅱ Пауза';status('')}else if(e.data===2){$('toggle').textContent='▶︎ Продолжить';remember();status('Пауза')}else if(e.data===0){$('toggle').textContent='▶︎ Воспроизвести';positions[id]=0;save('positions',positions);status(index+1<selected.ids.length?'Серия закончилась. Нажмите «Следующая серия».':'Фильм закончился.')}else if(e.data===3){status('Загрузка…')}},
   onAutoplayBlocked:()=>{if(token===generation)status('Нажмите ▶︎ в плеере, чтобы начать просмотр.')},
   onError:e=>{if(token!==generation)return;status((errorText[e.data]||'Фильм недоступен.')+' Выберите другой фильм или откройте его в YouTube.');$('toggle').disabled=true;$('restart').disabled=true}
  }});
 }).catch(()=>{if(token===generation)status('Если плеер открылся, пользуйтесь его кнопками. Иначе проверьте интернет или откройте фильм в YouTube.')});
}
function openMovie(m,index=0,push=true){
 if(!selected)lastFocus=document.activeElement;
 selected=m;$('catalog').hidden=true;$('watch').hidden=false;$('movie-title').textContent=m.title;
 if(push)history.pushState({movie:movieKey(m),episode:index},'','#film='+movieKey(m));
 showEpisode(Math.min(Math.max(0,index),m.ids.length-1));window.scrollTo(0,0);$('back').focus();
}
function closeMovie(){
 dispose();selected=null;$('watch').hidden=true;$('catalog').hidden=false;renderRecent();lastFocus?.focus();lastFocus=null;
}
$('back').addEventListener('click',()=>{if(history.state?.movie)history.back();else{history.replaceState(null,'',location.pathname+location.search);closeMovie()}});
window.addEventListener('popstate',()=>{const m=movies.find(x=>movieKey(x)===history.state?.movie);if(m)openMovie(m,history.state.episode||0,false);else if(selected)closeMovie()});
$('toggle').addEventListener('click',()=>{if(!ready)return;try{player.getPlayerState()===1?player.pauseVideo():player.playVideo()}catch{}});
$('restart').addEventListener('click',()=>{if(!ready)return;try{player.seekTo(0,true);player.playVideo()}catch{}});
$('next').addEventListener('click',()=>{if(selected&&episode+1<selected.ids.length)showEpisode(episode+1)});
$('query').addEventListener('input',renderMovies);
window.addEventListener('pagehide',remember);document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()});
function network(){const online=navigator.onLine;$('offline').hidden=online;$('network').textContent=online?'В сети':'Нет сети'}
window.addEventListener('online',network);window.addEventListener('offline',network);network();
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
$('install').addEventListener('click',async()=>{if(installPrompt){const p=installPrompt;installPrompt=null;await p.prompt()}else $('install-help').showModal()});
$('close-help').addEventListener('click',()=>$('install-help').close());
function installed(){$('install').hidden=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}
window.addEventListener('appinstalled',()=>$('install').hidden=true);installed();
renderGenres();renderRecent();renderMovies();
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(console.warn);
let deepPending=true;
function tryDeep(){if(!deepPending)return;const deep=movies.find(m=>location.hash==='#film='+movieKey(m));if(deep){deepPending=false;history.replaceState(null,'',location.pathname+location.search);openMovie(deep)}}
function applyCatalog(raw){
 movies=JFC.normalize(raw).filter(m=>!m.hidden);
 categories=['Все','Избранное',...new Set(movies.map(m=>m.genre))];if(!categories.includes(category))category='Все';
 renderGenres();renderRecent();renderMovies();tryDeep();
}
function syncStatus(text){$('sync-status').textContent=text;$('sync-status').hidden=!text}
if(!JFC.configured){syncStatus('Тестовый каталог · Firebase пока не подключён');window.addEventListener('storage',e=>{if(e.key===JFC.demoKey)applyCatalog(JFC.getDemo())});tryDeep()}
else {
 const cacheKey='cloud-'+JFC.config.firebase.databaseURL;
 const cached=read(cacheKey,null);if(cached!==null)applyCatalog(cached);
 syncStatus('Обновляем каталог…');
 import('../firebase-bridge.js').then(api=>{
  api.watchConnection(connected=>syncStatus(connected?'':'Нет связи с каталогом. Показаны последние сохранённые фильмы.'));
  api.watchPublic(data=>{const raw=data?.movies||{};save(cacheKey,raw);applyCatalog(raw);syncStatus(data?.initialized?'':'Каталог пока не заполнен.');},
  ()=>syncStatus('Каталог недоступен. Проверьте подключение.'));
 }).catch(()=>syncStatus('Не удалось подключиться к каталогу. Проверьте интернет.'));
}
