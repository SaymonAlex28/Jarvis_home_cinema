/* Сюда вставьте Web config из Firebase Console → Project settings → Your apps.
   Не вставляйте пароль, service account или database secret! */
window.JFC_CONFIG = {
  firebase: {
    apiKey: "AIzaSyD1D3ahgksVNJgRu9BShqcCyZAM2I7Af2w",
    authDomain: "jarvis-family-cinema.firebaseapp.com",
    databaseURL: "https://jarvis-family-cinema-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "jarvis-family-cinema",
    storageBucket: "jarvis-family-cinema.firebasestorage.app",
    messagingSenderId: "347964213306",
    appId: "1:347964213306:web:8c23b9fd80b5ea77ff8d03"
  },
  adminUid: "YazZsVm8uxObXzAWutpokHBliyH2", // UID вашего пользователя Authentication. Этот же UID укажите в database.rules.json.
  youtubeApiKey: "" // Необязательно. Только ограниченный по HTTP referrer и YouTube Data API v3 ключ.
};
