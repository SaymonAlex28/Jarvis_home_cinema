'use strict';
const $=id=>document.getElementById(id);
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('jfc-'+key))??fallback}catch{return fallback}};
const save=(key,value)=>{try{localStorage.setItem('jfc-'+key,JSON.stringify(value))}catch{}};
let favorites=new Set(read('favorites',[])), positions=read('positions',{}), recent=read('recent',null);
let uiLang=read('ui-language','ru')==='uk'?'uk':'ru',audio=read('audio-filter','all');
const tr=(ru,uk)=>uiLang==='uk'?uk:ru;
let category='Все', selected=null, episode=0, player=null, ready=false, generation=0, timer=null, apiPromise=null, lastFocus=null, installPrompt=null;
const movieKey=m=>m.key||m.ids[0];
let movies=JFC.configured?[]:JFC.normalize(JFC.getDemo()).filter(m=>!m.hidden);
let categories=['Все','Избранное','Классика','Сериалы',...new Set(movies.map(m=>m.genre).filter(g=>g!=='Сериалы'))];
function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node}
function button(text,cls,fn){const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b}
function time(t){let n=Math.floor(Number(t)||0);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
const categoryUA={'Все':'Усі','Избранное':'Обране','Классика':'Класика','Сериалы':'Серіали','Комедии':'Комедії','Мелодрамы':'Мелодрами','Боевики':'Бойовики','Приключения':'Пригоди','Детективы':'Детективи','Военные':'Воєнні','Драмы':'Драми','Документальные':'Документальні','Природа и животные':'Природа й тварини','Вестерны':'Вестерни','Семейные':'Сімейні','Фантастика':'Фантастика','Другое':'Інше'};
const catName=c=>tr(c,categoryUA[c]||c);
const languageName=l=>({ru:tr('Русский','Російська'),uk:'Українська',other:tr('Другой язык','Інша мова'),unknown:tr('Язык не указан','Мова не вказана')})[l];
function renderAudio(){
 $('audio-label').textContent=tr('Язык фильма','Мова фільму');$('audio').setAttribute('aria-label',tr('Язык фильма','Мова фільму'));
 $('audio').replaceChildren(...[['all',tr('Все языки','Усі мови')],['ru',languageName('ru')],['uk',languageName('uk')]].map(([v,label])=>{const b=button(label,'secondary',()=>{audio=v;save('audio-filter',v);renderAudio();renderMovies()});b.setAttribute('aria-pressed',String(audio===v));return b}));
}
function renderGenres(){
 $('genres').replaceChildren(...categories.map(c=>{const b=button((c==='Природа и животные'?'🐾 ':'')+catName(c),'secondary',()=>{category=c;renderGenres();renderMovies()});b.setAttribute('aria-pressed',String(category===c));return b}));
}
function renderRecent(){
 const m=movies.find(x=>movieKey(x)===recent?.movie);
 const target=$('recent');target.hidden=!m;target.replaceChildren();if(!m)return;
 const part=m.ids.includes(recent.id)?m.ids.indexOf(recent.id):0;
 const t=positions[m.ids[part]]||0;
 const c=el('div','recent-card'),info=el('div');
 info.append(el('small','',t>0?tr('Продолжить просмотр','Продовжити перегляд')+' · '+time(t):tr('Последний фильм','Останній фільм')),el('strong','',m.title+(m.ids.length>1?' · '+tr('Часть','Частина')+' '+(part+1):'')));
 c.append(info,button(tr('▶︎ Смотреть','▶︎ Дивитися'),'primary',()=>openMovie(m,part)));target.append(c);
}
function renderMovies(){
 const q=$('query').value.trim().toLocaleLowerCase('ru').replaceAll('ё','е');
 const visible=movies.filter(m=>(audio==='all'||m.language===audio)&&(category==='Все'||(category==='Избранное'?favorites.has(movieKey(m)):category==='Классика'?m.year>0&&m.year<=1991:category==='Сериалы'?m.kind==='series':m.genre===category))&&m.title.toLocaleLowerCase('ru').replaceAll('ё','е').includes(q));
 $('heading').textContent=category==='Все'?tr('Все фильмы','Усі фільми'):catName(category);$('count').textContent=visible.length+tr(' из ',' із ')+movies.length;$('empty').hidden=visible.length!==0;
 $('movies').replaceChildren(...visible.map(m=>{
  const card=el('article','movie'),art=el('div','art'),image=el('img');
  const src=JFC.displayThumb(m,'./thumbs/');if(src){image.src=src;image.alt='';image.loading='lazy';image.addEventListener('error',()=>{if(m.sourceType==='youtube'&&!image.dataset.remote){image.dataset.remote='1';image.src=JFC.thumb(m.ids[0])}else image.remove()});art.append(image);}
  const fav=button(favorites.has(movieKey(m))?'★':'☆','fav',()=>{
   favorites.has(movieKey(m))?favorites.delete(movieKey(m)):favorites.add(movieKey(m));save('favorites',[...favorites]);renderMovies();
   Array.from($('movies').querySelectorAll('.fav')).find(b=>b.dataset.id===movieKey(m))?.focus();
  });fav.dataset.id=movieKey(m);fav.setAttribute('aria-label',tr('Избранное: ','Обране: ')+m.title);fav.setAttribute('aria-pressed',String(favorites.has(movieKey(m))));
  const details=el('div','details'),title=el('h3','',m.title);
  const play=button(tr('▶︎ Смотреть','▶︎ Дивитися'),'primary',()=>openMovie(m,0));play.setAttribute('aria-label',tr('Смотреть: ','Дивитися: ')+m.title);
  details.append(title,el('div','meta',[m.year||null,m.studio,languageName(m.language),m.kind==='series'?tr('Сериал','Серіал'):null,m.ids.length>1?m.ids.length+tr(' частей',' частин'):null].filter(Boolean).join(' · ')),play);
  card.append(art,fav,details);return card;
 }));
}
function remember(){
 if(!selected||!ready||!player)return;
 try{const id=selected.ids[episode],t=player.getCurrentTime(),d=player.getDuration();
 if(Number.isFinite(t)&&t>=0){positions[id]=d>0&&d-t<5?0:Math.floor(t);save('positions',positions)}}catch{}
}
function dispose(){remember();generation++;clearInterval(timer);timer=null;try{player?.destroy()}catch{}mediaHandle?.destroy();mediaHandle=null;player=null;ready=false;$('video').replaceChildren();$('toggle').disabled=true;$('restart').disabled=true}
function loadAPI(){
 if(window.YT?.Player)return Promise.resolve();
 if(apiPromise)return apiPromise;
 apiPromise=new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>reject(new Error('timeout')),13000);
  window.onYouTubeIframeAPIReady=()=>{clearTimeout(timeout);resolve()};
  const script=el('script');script.src='https://www.youtube.com/iframe_api';script.onerror=()=>{clearTimeout(timeout);script.remove();reject(new Error('network'))};document.head.append(script);
 }).catch(e=>{apiPromise=null;throw e});return apiPromise;
}
let mediaHandle=null;
let playerStatus='',toggleLabel='▶︎ Воспроизвести',syncText='';
function status(s){playerStatus=s;$('player-status').textContent=translate(s)}
function setToggle(s){toggleLabel=s;$('toggle').textContent=translate(s)}
function renderEpisodes(){$('episodes').replaceChildren(...(selected?.ids.length>1?selected.ids.map((_,i)=>{const b=button(tr('Часть ','Частина ')+(i+1),'secondary',()=>showEpisode(i));b.setAttribute('aria-pressed',String(i===episode));return b}):[]));}
function showEpisode(index){
 dispose();episode=index;const token=generation,id=selected.ids[index];
 if(history.state?.movie===movieKey(selected))history.replaceState({movie:movieKey(selected),episode:index},'');
 recent={movie:movieKey(selected),id};save('recent',recent);
 renderEpisodes();
 $('next').hidden=index+1>=selected.ids.length;$('source').href=JFC.sourceURL(selected,id);updateSourceLabel();
 $('toggle').hidden=$('restart').hidden=selected.sourceType==='iframe';
 setToggle('▶︎ Воспроизвести');
 if(selected.sourceType==='iframe'){
  mediaHandle=JFCMedia.frame($('video'),id,selected.title);
  status('Нажмите ▶︎ во встроенном плеере. Если видео не открывается, выберите другой фильм.');return;
 }
 if(selected.sourceType==='mp4'||selected.sourceType==='hls'){showDirect(id,token,index);return}
 const frame=el('iframe');frame.id='yt-player';frame.title=selected.title;frame.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen; web-share';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';
 const params=new URLSearchParams({autoplay:'1',controls:'1',fs:'1',playsinline:'1',rel:'0',hl:uiLang,enablejsapi:'1',origin:location.origin,start:String(positions[id]||0)});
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
   onStateChange:e=>{if(token!==generation)return;if(e.data===1){setToggle('Ⅱ Пауза');status('')}else if(e.data===2){setToggle('▶︎ Продолжить');remember();status('Пауза')}else if(e.data===0){setToggle('▶︎ Воспроизвести');positions[id]=0;save('positions',positions);status(index+1<selected.ids.length?'Серия закончилась. Нажмите «Следующая серия».':'Фильм закончился.')}else if(e.data===3){status('Загрузка…')}},
   onAutoplayBlocked:()=>{if(token===generation)status('Нажмите ▶︎ в плеере, чтобы начать просмотр.')},
   onError:e=>{if(token!==generation)return;status((errorText[e.data]||'Фильм недоступен.')+' Выберите другой фильм или откройте его в YouTube.');$('toggle').disabled=true;$('restart').disabled=true}
  }});
 }).catch(()=>{if(token===generation)status('Если плеер открылся, пользуйтесь его кнопками. Иначе проверьте интернет или откройте фильм в YouTube.')});
}
function updateSourceLabel(){$('source').textContent=selected?.sourceType==='youtube'?tr('Открыть в YouTube','Відкрити в YouTube'):tr('Открыть источник','Відкрити джерело')}
function showDirect(id,token,index){
 status('Загрузка фильма…');
 const active=()=>token===generation&&!!selected;
 const h=JFCMedia.video($('video'),selected.sourceType,id,{
  ready(v){if(!active())return;ready=true;$('toggle').disabled=false;$('restart').disabled=false;
   const t=positions[id]||0;if(t>0&&Number.isFinite(v.duration)&&t<v.duration-5){try{v.currentTime=t}catch{}}
   status('Если фильм не начался, нажмите ▶︎.');clearInterval(timer);timer=setInterval(remember,5000)},
  playing(){if(active()){setToggle('Ⅱ Пауза');status('')}},
  paused(){if(active()){setToggle('▶︎ Продолжить');remember();status('Пауза')}},
  ended(){if(active()){positions[id]=0;save('positions',positions);setToggle('▶︎ Воспроизвести');status(index+1<selected.ids.length?'Серия закончилась. Нажмите «Следующая серия».':'Фильм закончился.')}},
  waiting(){if(active())status('Загрузка…')},
  blocked(){if(active())status('Нажмите ▶︎ в плеере, чтобы начать просмотр.')},
  error(){if(active()){ready=false;clearInterval(timer);$('toggle').disabled=true;$('restart').disabled=true;status('Видео недоступно. Проверьте интернет или выберите другой фильм.')}}
 });
 mediaHandle=h;const v=h.element;
 player={getCurrentTime:()=>v.currentTime,getDuration:()=>v.duration,getPlayerState:()=>v.paused?2:1,playVideo:()=>h.play(),pauseVideo:()=>v.pause(),seekTo:t=>{v.currentTime=t}};
 h.start(true);
}
function openMovie(m,index=0,push=true){
 if(!selected)lastFocus=document.activeElement;else dispose();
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
function network(){const online=navigator.onLine;$('offline').hidden=online;$('network').textContent=online?tr('В сети','У мережі'):tr('Нет сети','Немає мережі')}
window.addEventListener('online',network);window.addEventListener('offline',network);network();
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
$('install').addEventListener('click',async()=>{if(installPrompt){const p=installPrompt;installPrompt=null;await p.prompt()}else $('install-help').showModal()});
$('close-help').addEventListener('click',()=>$('install-help').close());
function installed(){$('install').hidden=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}
window.addEventListener('appinstalled',()=>$('install').hidden=true);installed();
const translations={"Семейный кинотеатр": "Сімейний кінотеатр", "Установить": "Встановити", "Что посмотрим?": "Що подивимося?", "Выберите любимый фильм и нажмите «Смотреть».": "Оберіть улюблений фільм і натисніть «Дивитися».", "Нет интернета. Подключитесь к сети, чтобы смотреть фильмы.": "Немає інтернету. Підключіться до мережі, щоб дивитися фільми.", "Фильмы не найдены. Попробуйте другое название или категорию.": "Фільмів не знайдено. Спробуйте іншу назву або категорію.", "‹ Все фильмы": "‹ Усі фільми", "С начала": "З початку", "Следующая серия ›": "Наступна частина ›", "Открыть в YouTube": "Відкрити в YouTube", "Для полного экрана нажмите значок ⛶ в самом видеоплеере. Если фильм не начался, нажмите ▶︎ в плеере.": "Для повного екрана натисніть значок ⛶ у відеоплеєрі. Якщо фільм не почався, натисніть ▶︎ у плеєрі.", "Фильмы воспроизводятся официальным плеером YouTube. Для просмотра нужен интернет.": "Фільми відтворюються офіційним плеєром YouTube. Для перегляду потрібен інтернет.", "Установить кинотеатр": "Встановити кінотеатр", "Откройте эту страницу в Google Chrome на планшете. Нажмите ⋮ в правом верхнем углу, затем «Установить приложение» или «Добавить на главный экран».": "Відкрийте цю сторінку у Google Chrome на планшеті. Натисніть ⋮ у правому верхньому куті, потім «Встановити додаток» або «Додати на головний екран».", "Понятно": "Зрозуміло", "▶︎ Воспроизвести": "▶︎ Відтворити", "Ⅱ Пауза": "Ⅱ Пауза", "▶︎ Продолжить": "▶︎ Продовжити", "Загрузка фильма…": "Завантаження фільму…", "Ошибка ссылки на фильм.": "Помилка посилання на фільм.", "YouTube не смог воспроизвести видео.": "YouTube не зміг відтворити відео.", "Фильм удалён или закрыт.": "Фільм видалений або закритий.", "Правообладатель запретил просмотр во встроенном плеере.": "Правовласник заборонив перегляд у вбудованому плеєрі.", "YouTube не определил источник запроса. Откройте приложение через HTTPS.": "YouTube не визначив джерело запиту. Відкрийте додаток через HTTPS.", "Нет интернета. Подключитесь к сети и выберите фильм ещё раз.": "Немає інтернету. Підключіться до мережі й оберіть фільм ще раз.", "Если фильм не начался, нажмите ▶︎.": "Якщо фільм не почався, натисніть ▶︎.", "Пауза": "Пауза", "Серия закончилась. Нажмите «Следующая серия».": "Частина закінчилася. Натисніть «Наступна частина».", "Фильм закончился.": "Фільм закінчився.", "Загрузка…": "Завантаження…", "Нажмите ▶︎ в плеере, чтобы начать просмотр.": "Натисніть ▶︎ у плеєрі, щоб почати перегляд.", "Фильм недоступен.": "Фільм недоступний.", " Выберите другой фильм или откройте его в YouTube.": " Оберіть інший фільм або відкрийте його в YouTube.", "Если плеер открылся, пользуйтесь его кнопками. Иначе проверьте интернет или откройте фильм в YouTube.": "Якщо плеєр відкрився, користуйтеся його кнопками. Інакше перевірте інтернет або відкрийте фільм у YouTube.", "Тестовый каталог · Firebase пока не подключён": "Тестовий каталог · Firebase ще не підключено", "Обновляем каталог…": "Оновлюємо каталог…", "Нет связи с каталогом. Показаны последние сохранённые фильмы.": "Немає зв’язку з каталогом. Показано останні збережені фільми.", "Каталог пока не заполнен.": "Каталог ще не заповнено.", "Каталог недоступен. Проверьте подключение.": "Каталог недоступний. Перевірте підключення.", "Не удалось подключиться к каталогу. Проверьте интернет.": "Не вдалося підключитися до каталогу. Перевірте інтернет."};
Object.assign(translations,{'Следующая часть ›':'Наступна частина ›','Фильмы воспроизводятся из разрешённых источников. Для просмотра нужен интернет.':'Фільми відтворюються з дозволених джерел. Для перегляду потрібен інтернет.','Нажмите ▶︎ во встроенном плеере. Если видео не открывается, выберите другой фильм.':'Натисніть ▶︎ у вбудованому плеєрі. Якщо відео не відкривається, оберіть інший фільм.','Видео недоступно. Проверьте интернет или выберите другой фильм.':'Відео недоступне. Перевірте інтернет або оберіть інший фільм.'});
const staticText=[".brand-sub", "#install", ".welcome h1", ".welcome p", "#offline", "#empty", "#back", "#restart", "#next", "#source", ".hint", "footer", "#install-help h2", "#install-help p", "#close-help"] .map(sel=>[document.querySelector(sel),document.querySelector(sel).textContent]);
function translate(s){if(uiLang!=='uk')return s;if(translations[s])return translations[s];const suffix=' Выберите другой фильм или откройте его в YouTube.';if(s.endsWith(suffix))return (translations[s.slice(0,-suffix.length)]||s.slice(0,-suffix.length))+translations[suffix];return s}
function renderLanguage(){
 document.documentElement.lang=uiLang;staticText.forEach(([node,ru])=>node.textContent=translate(ru));
 $('query').placeholder=tr('Найти фильм','Знайти фільм');$('query').setAttribute('aria-label',$('query').placeholder);
 $('genres').setAttribute('aria-label',tr('Категории фильмов','Категорії фільмів'));
 $('ui-language').setAttribute('aria-label',tr('Язык интерфейса','Мова інтерфейсу'));
 $('ui-language').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===uiLang)));
 network();renderAudio();renderGenres();renderRecent();renderMovies();renderEpisodes();if(selected)updateSourceLabel();status(playerStatus);setToggle(toggleLabel);syncStatus(syncText);
}
$('ui-language').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{uiLang=b.dataset.lang;save('ui-language',uiLang);renderLanguage()}));
renderLanguage();
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(console.warn);
let deepPending=true;
function tryDeep(){if(!deepPending)return;const deep=movies.find(m=>location.hash==='#film='+movieKey(m));if(deep){deepPending=false;history.replaceState(null,'',location.pathname+location.search);openMovie(deep)}}
function applyCatalog(raw){
 movies=JFC.normalize(raw).filter(m=>!m.hidden);
 categories=['Все','Избранное','Классика','Сериалы',...new Set(movies.map(m=>m.genre).filter(g=>g!=='Сериалы'))];if(!categories.includes(category))category='Все';
 renderGenres();renderRecent();renderMovies();tryDeep();
}
function syncStatus(text){syncText=text;$('sync-status').textContent=translate(text);$('sync-status').hidden=!text}
if(!JFC.configured){syncStatus('Тестовый каталог · Firebase пока не подключён');window.addEventListener('storage',e=>{if(e.key===JFC.demoKey)applyCatalog(JFC.getDemo())});tryDeep()}
else {
 const cacheKey='cloud-'+JFC.config.firebase.databaseURL;
 const cached=read(cacheKey,null);if(cached!==null)applyCatalog(cached);
 syncStatus('Обновляем каталог…');
 import('../firebase-bridge.js?v=2.4').then(api=>{
  api.watchConnection(connected=>syncStatus(connected?'':'Нет связи с каталогом. Показаны последние сохранённые фильмы.'));
  api.watchPublic(data=>{const raw=data?.movies||{};save(cacheKey,raw);applyCatalog(raw);syncStatus(data?.initialized?'':'Каталог пока не заполнен.');},
  ()=>syncStatus('Каталог недоступен. Проверьте подключение.'));
 }).catch(()=>syncStatus('Не удалось подключиться к каталогу. Проверьте интернет.'));
}
