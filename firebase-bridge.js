// Firebase SDK: официальный modular CDN, фиксированная версия.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { getDatabase, ref, onValue, update, runTransaction, push } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js';
const app=initializeApp(window.JFC.config.firebase),db=getDatabase(app),auth=getAuth(app);
const base='familyCinema';
export function watchConnection(cb){return onValue(ref(db,'.info/connected'),s=>cb(s.val()===true))}
export function watchPublic(cb,err){return onValue(ref(db,base+'/public'),s=>cb(s.val()),err)}
export function watchAdmin(cb,err){return onValue(ref(db,base+'/private'),s=>cb(s.val()),err)}
export function watchAuth(cb){return onAuthStateChanged(auth,cb)}
export function login(email,password){return signInWithEmailAndPassword(auth,email,password)}
export function logout(){return signOut(auth)}
export function newKey(){return push(ref(db,base+'/private/movies')).key}
function requireAdmin(){if(auth.currentUser?.uid!==window.JFC.config.adminUid)throw Error('Нет прав администратора.')}
export async function saveMovie(key,movie){
 requireAdmin();if(!/^[A-Za-z0-9_-]{1,80}$/.test(key))throw Error('Неверный ID.');
 const m=movie?window.JFC.record(movie):null;
 await update(ref(db,base),{
  'private/initialized':true,'public/initialized':true,
  ['private/movies/'+key]:m,
  ['public/movies/'+key]:m&&!m.hidden?m:null
 });
}
export async function importSeed(){
 requireAdmin();const movies=window.JFC.seed();
 const res=await runTransaction(ref(db,base),old=>{
  if(old?.private?.initialized||old?.public?.initialized)return;
  return {private:{initialized:true,collectionV21:true,movies},public:{initialized:true,movies}};
 },{applyLocally:false});
 return res.committed;
}
export async function importCollection(){
 requireAdmin();
 const res=await runTransaction(ref(db,base),old=>window.JFC.mergeCollection(old),{applyLocally:false});
 return res.committed;
}

export async function importMovies(rows,hide){
 requireAdmin();let result;
 const res=await runTransaction(ref(db,base),old=>{
  result=window.JFC.mergeImport(old,rows,hide);
  // When the local cache has not loaded the server value yet, returning
  // undefined would abort immediately. Returning the unchanged value lets
  // Firebase compare-and-retry against the actual server state.
  return result.data??old;
 },{applyLocally:false});
 if(!res.committed)throw Error('Импорт отменён. Попробуйте ещё раз.');
 return {added:result.added,duplicates:result.duplicates,invalid:result.invalid};
}
