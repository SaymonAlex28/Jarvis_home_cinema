/* Добавляйте только официальные публикации. id — 11 символов из YouTube URL. */
const BASE_MOVIES = [
 {title:'Операция «Ы» и другие приключения Шурика',year:1965,genre:'Комедии',ids:['7ICl3sPny94'],studio:'Мосфильм'},
 {title:'Иван Васильевич меняет профессию',year:1973,genre:'Комедии',ids:['TQ8onQu5QKY'],studio:'Мосфильм'},
 {title:'Бриллиантовая рука',year:1968,genre:'Комедии',ids:['M9cGHdVbNXI'],studio:'Мосфильм'},
 {title:'Любовь и голуби',year:1984,genre:'Мелодрамы',ids:['CLjLLHDUiiA'],studio:'Мосфильм'},
 {title:'Джентльмены удачи',year:1971,genre:'Комедии',ids:['8tJPKSz6Gaw'],studio:'Мосфильм'},
 {title:'Служебный роман',year:1977,genre:'Мелодрамы',ids:['hR-1QGMK75c','kUNy3NrxZAc'],studio:'Мосфильм'},
 {title:'Кавказская пленница',year:1967,genre:'Комедии',ids:['8KYUSLtXJyo'],studio:'Мосфильм'},
 {title:'Москва слезам не верит',year:1979,genre:'Мелодрамы',ids:['X7GuhjGZ-xs','uUVd9j543s8'],studio:'Мосфильм'},
 {title:'Девчата',year:1961,genre:'Мелодрамы',ids:['4GskjSBw9lA'],studio:'Мосфильм'},
 {title:'Афоня',year:1975,genre:'Комедии',ids:['L9HATyYkZLs'],studio:'Мосфильм'},
 {title:'Зелёный фургон',year:1983,genre:'Приключения',ids:['9rdmVRxrdQg'],studio:'Гостелерадиофонд'},
 {title:'Звезда',year:2002,genre:'Военные',ids:['vcGC2JDh-pc'],studio:'Мосфильм'},
 {title:'Гараж',year:1979,genre:'Комедии',ids:['Xqsa4u00GXM'],studio:'Мосфильм'},
 {title:'Дайте жалобную книгу',year:1964,genre:'Комедии',ids:['v2nrFBSPHgg'],studio:'Мосфильм'},
 {title:'Иностранка',year:1965,genre:'Комедии',ids:['Fn4drQXNd6U'],studio:'Одесская киностудия'},
 {title:'Не может быть!',year:1975,genre:'Комедии',ids:['DZHXRy-FTuM'],studio:'Мосфильм'}
].map(m=>({...m,language:'ru',kind:'film'}));
const EXTRA_MOVIES = [
 {
  "title": "Весна на Заречной улице",
  "year": 1956,
  "genre": "Мелодрамы",
  "ids": [
   "bmSg1agVZ2g"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Приморский бульвар",
  "year": 1988,
  "genre": "Комедии",
  "ids": [
   "WTb0WAoyQrA"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Берегите женщин",
  "year": 1981,
  "genre": "Комедии",
  "ids": [
   "nPyheZm5-68"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Чародеи",
  "year": 1982,
  "genre": "Комедии",
  "ids": [
   "IhNqYW6G66Q"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Д’Артаньян и три мушкетёра",
  "year": 1979,
  "genre": "Приключения",
  "ids": [
   "ZkB5lxBUgDk"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Приключения Электроника",
  "year": 1979,
  "genre": "Семейные",
  "ids": [
   "o_nsNiCVPPE"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "series"
 },
 {
  "title": "Капитан Немо",
  "year": 1975,
  "genre": "Приключения",
  "ids": [
   "ASx5FZU1YlE"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Приключения Тома Сойера и Гекльберри Финна",
  "year": 1981,
  "genre": "Приключения",
  "ids": [
   "TzTORK1RGxk"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "В поисках капитана Гранта",
  "year": 1985,
  "genre": "Приключения",
  "ids": [
   "S6bZ2fixdsI"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "series"
 },
 {
  "title": "Цыган",
  "year": 1979,
  "genre": "Мелодрамы",
  "ids": [
   "x6d63bWaUiY"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "series"
 },
 {
  "title": "Секретный фарватер",
  "year": 1986,
  "genre": "Военные",
  "ids": [
   "EssgL7hT4z0"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "series"
 },
 {
  "title": "Десять негритят",
  "year": 1987,
  "genre": "Детективы",
  "ids": [
   "QUbeycDfwJs"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Криминальный талант",
  "year": 1988,
  "genre": "Детективы",
  "ids": [
   "Z66RaXljSys"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Дежа вю",
  "year": 1989,
  "genre": "Комедии",
  "ids": [
   "wTCEvkrJpx8"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Приходите завтра…",
  "year": 1963,
  "genre": "Комедии",
  "ids": [
   "NZzRAH9VQho"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Военно-полевой роман",
  "year": 1983,
  "genre": "Мелодрамы",
  "ids": [
   "UVJJuvtqj7s"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Опасные гастроли",
  "year": 1969,
  "genre": "Приключения",
  "ids": [
   "XMGaWme3kJ8"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Вертикаль",
  "year": 1967,
  "genre": "Приключения",
  "ids": [
   "ABixGrVG8X4"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Жизнь и удивительные приключения Робинзона Крузо",
  "year": 1972,
  "genre": "Приключения",
  "ids": [
   "VKGhcbnKhws"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Принцесса на бобах",
  "year": 1997,
  "genre": "Мелодрамы",
  "ids": [
   "VfcSKrg2VAs"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Ребёнок к ноябрю",
  "year": 1992,
  "genre": "Комедии",
  "ids": [
   "hwr1AaBzq6Y"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Городской романс",
  "year": 1970,
  "genre": "Мелодрамы",
  "ids": [
   "M1Ou_gJlTM4"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Короткие встречи",
  "year": 1967,
  "genre": "Драмы",
  "ids": [
   "bVI4yyGy0eA"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Долгие проводы",
  "year": 1971,
  "genre": "Драмы",
  "ids": [
   "KxNiyctaYRQ"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Два Фёдора",
  "year": 1958,
  "genre": "Мелодрамы",
  "ids": [
   "7zr-GzZYRuc"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Первый троллейбус",
  "year": 1963,
  "genre": "Мелодрамы",
  "ids": [
   "5UREiuskwtI"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Повесть о первой любви",
  "year": 1957,
  "genre": "Мелодрамы",
  "ids": [
   "X4_OxAmPKWE"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Дубравка",
  "year": 1967,
  "genre": "Мелодрамы",
  "ids": [
   "8keVv6Az538"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Черноморочка",
  "year": 1959,
  "genre": "Комедии",
  "ids": [
   "5qa53c-ZMDY"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Как поссорился Иван Иванович с Иваном Никифоровичем",
  "year": 1959,
  "genre": "Комедии",
  "ids": [
   "L01C8hjYxm0"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "По улицам комод водили",
  "year": 1978,
  "genre": "Комедии",
  "ids": [
   "u6XF6AG9p7M"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Трест, который лопнул",
  "year": 1982,
  "genre": "Комедии",
  "ids": [
   "5rFb5lV-s4E"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Свадебный подарок",
  "year": 1982,
  "genre": "Комедии",
  "ids": [
   "s5RXd4o1gAE"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Глубокие родственники",
  "year": 1980,
  "genre": "Комедии",
  "ids": [
   "QbQUtdME2fM"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Хочу вашего мужа",
  "year": 1992,
  "genre": "Комедии",
  "ids": [
   "FQRqJgKLZDw"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Выше Радуги",
  "year": 1986,
  "genre": "Семейные",
  "ids": [
   "brlhKlQMo3M"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Приключения Петрова и Васечкина",
  "year": 1983,
  "genre": "Семейные",
  "ids": [
   "8zfulnlDubQ"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Каникулы Петрова и Васечкина",
  "year": 1984,
  "genre": "Семейные",
  "ids": [
   "EFQq4c7aozc"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Волшебный голос Джельсомино",
  "year": 1977,
  "genre": "Семейные",
  "ids": [
   "pAQBTE1RYVk"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Белый пудель",
  "year": 1955,
  "genre": "Семейные",
  "ids": [
   "hML24Zs12oY"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Где ты, Багира?",
  "year": 1976,
  "genre": "Семейные",
  "ids": [
   "R3YdJAHGydE"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Исправленному верить",
  "year": 1959,
  "genre": "Детективы",
  "ids": [
   "4pYhPmXg580"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Тень у пирса",
  "year": 1955,
  "genre": "Детективы",
  "ids": [
   "-BSbNWx0ER4"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Контрабанда",
  "year": 1974,
  "genre": "Детективы",
  "ids": [
   "iCvUOdqdoZw"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Последнее дело комиссара Берлаха",
  "year": 1971,
  "genre": "Детективы",
  "ids": [
   "ig9StUSdF8g"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Две версии одного столкновения",
  "year": 1984,
  "genre": "Детективы",
  "ids": [
   "SHvJHWcSdvA"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Ипподром",
  "year": 1979,
  "genre": "Детективы",
  "ids": [
   "q248LsWCzOs"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Жажда",
  "year": 1959,
  "genre": "Военные",
  "ids": [
   "1K3PbjTz7ls"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Верность",
  "year": 1965,
  "genre": "Военные",
  "ids": [
   "5rJUbBJN3Q0"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Следую своим курсом",
  "year": 1974,
  "genre": "Военные",
  "ids": [
   "y9-4Di6HoKM"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Один шанс из тысячи",
  "year": 1968,
  "genre": "Военные",
  "ids": [
   "NHqQfIENJpE"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Белый взрыв",
  "year": 1969,
  "genre": "Военные",
  "ids": [
   "KWClfeiep5k"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Подвиг Одессы",
  "year": 1985,
  "genre": "Военные",
  "ids": [
   "JkyIBSBMXe8"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Отряд особого назначения",
  "year": 1978,
  "genre": "Военные",
  "ids": [
   "FNJ67nYTViE"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Аллегро с огнём",
  "year": 1979,
  "genre": "Военные",
  "ids": [
   "KPvS0xWnJHo"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Петля Ориона",
  "year": 1980,
  "genre": "Фантастика",
  "ids": [
   "pcHt1mwmztg"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Мечте навстречу",
  "year": 1963,
  "genre": "Фантастика",
  "ids": [
   "xquJ5-fZiNE"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Формула радуги",
  "year": 1966,
  "genre": "Фантастика",
  "ids": [
   "2OpqruF1yUw"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Размах крыльев",
  "year": 1986,
  "genre": "Драмы",
  "ids": [
   "Apz45RuNia0"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Поезд вне расписания",
  "year": 1985,
  "genre": "Драмы",
  "ids": [
   "bLo2KKtINzE"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Искусство жить в Одессе",
  "year": 1989,
  "genre": "Драмы",
  "ids": [
   "jI3ASBaZdWQ"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Дезертир",
  "year": 1990,
  "genre": "Боевики",
  "ids": [
   "9DJs9lGsc2A"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Воздушные пираты",
  "year": 1992,
  "genre": "Боевики",
  "ids": [
   "xtIViftD1Jo"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Тест на любовь",
  "year": 2013,
  "genre": "Мелодрамы",
  "ids": [
   "8c_1zRFfTyI"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Чай с бергамотом",
  "year": 2012,
  "genre": "Мелодрамы",
  "ids": [
   "Co-uVAJoVVE"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "Крёстная",
  "year": 2016,
  "genre": "Мелодрамы",
  "ids": [
   "La0p49CVSco"
  ],
  "studio": "Одесская киностудия",
  "language": "ru",
  "kind": "film"
 },
 {
  "title": "За двома зайцями",
  "year": 1961,
  "genre": "Комедии",
  "ids": [
   "858ZKndEkfc"
  ],
  "studio": "Одесская киностудия",
  "language": "uk",
  "kind": "film"
 },
 {
  "title": "Таємниця Дімки Кармія",
  "year": 1961,
  "genre": "Семейные",
  "ids": [
   "jmPKZZlWNjc"
  ],
  "studio": "Одесская киностудия",
  "language": "uk",
  "kind": "film"
 },
 {
  "title": "Голос трави",
  "year": 1992,
  "genre": "Драмы",
  "ids": [
   "NpLWOLuZxj4"
  ],
  "studio": "Одесская киностудия",
  "language": "uk",
  "kind": "film"
 },
 {
  "title": "Чудо в краю забуття",
  "year": 1991,
  "genre": "Драмы",
  "ids": [
   "Glyx3sKDHRc"
  ],
  "studio": "Одесская киностудия",
  "language": "uk",
  "kind": "film"
 },
 {
  "title": "Полуменна річка",
  "year": 2020,
  "genre": "Драмы",
  "ids": [
   "cywUJAYGXqQ"
  ],
  "studio": "Одесская киностудия",
  "language": "uk",
  "kind": "film"
 },
 {
  "title": "Сміятися",
  "year": 2022,
  "genre": "Документальные",
  "ids": [
   "v7ZSI8PGQH4"
  ],
  "studio": "Одесская киностудия",
  "language": "uk",
  "kind": "film"
 },
 {
  "title": "100-річчя Одеської кіностудії",
  "year": 2019,
  "genre": "Документальные",
  "ids": [
   "oApDzLB5t5o"
  ],
  "studio": "Одесская киностудия",
  "language": "uk",
  "kind": "film"
 },
 {
  "title": "Незламності пойнт",
  "year": 2026,
  "genre": "Драмы",
  "ids": [
   "I3otTjvpeTU"
  ],
  "studio": "Одесская киностудия",
  "language": "uk",
  "kind": "series"
 },
 {
  "title": "Захар Беркут",
  "year": 2019,
  "genre": "Приключения",
  "ids": [
   "CDmwaEzAGTs"
  ],
  "studio": "FILM.UA Group",
  "language": "uk",
  "kind": "film"
 },
 {
  "title": "Потяг у 31 грудня",
  "year": 2025,
  "genre": "Комедии",
  "ids": [
   "FTG43MjzI9Q"
  ],
  "studio": "FILM.UA Group",
  "language": "uk",
  "kind": "film"
 },
 {
  "title": "Каховський об’єкт",
  "year": 2025,
  "genre": "Фантастика",
  "ids": [
   "3Ww6zLBdG4w"
  ],
  "studio": "FILM.UA Group",
  "language": "uk",
  "kind": "film"
 },
 {
  "title": "Конотопська відьма",
  "year": 2024,
  "genre": "Другое",
  "ids": [
   "fegcV2tuGJU"
  ],
  "studio": "FILM.UA Group",
  "language": "uk",
  "kind": "film"
 },
 {
  "title": "Коли минуле попереду (серії 1–12)",
  "year": 0,
  "genre": "Мелодрамы",
  "ids": [
   "0tA61nhjx5o",
   "Vti4DaziP14",
   "_IzoFab2Kjw",
   "j-r6-q5pCaQ",
   "QuXUk48l8XE",
   "_AMx_OH7lsk"
  ],
  "studio": "FILM.UA Group",
  "language": "uk",
  "kind": "series"
 },
 {
  "title": "ОПГ",
  "year": 0,
  "genre": "Детективы",
  "ids": [
   "nKvE6WxS3ng"
  ],
  "studio": "ICTV",
  "language": "uk",
  "kind": "series"
 },
 {
  "title": "Коп з минулого — сезон 2",
  "year": 0,
  "genre": "Детективы",
  "ids": [
   "zqI72615_68"
  ],
  "studio": "ICTV",
  "language": "uk",
  "kind": "series"
 },
 {
  "title": "Розтин покаже — сезон 3",
  "year": 0,
  "genre": "Детективы",
  "ids": [
   "mg5KUqNdy10"
  ],
  "studio": "ICTV",
  "language": "uk",
  "kind": "series"
 },
 {
  "title": "Юрчишини — сезони 1–2",
  "year": 2019,
  "genre": "Комедии",
  "ids": [
   "pBAOXkh_LcY"
  ],
  "studio": "Українське кіно",
  "language": "uk",
  "kind": "series"
 },
 {
  "title": "Дільничний з ДВРЗ — сезон 1",
  "year": 2020,
  "genre": "Комедии",
  "ids": [
   "RS1jqaaC6Lk"
  ],
  "studio": "Українське кіно",
  "language": "uk",
  "kind": "series"
 },
 {
  "title": "Дві сестри",
  "year": 0,
  "genre": "Мелодрамы",
  "ids": [
   "NXqR7NCp2eI"
  ],
  "studio": "СТБ",
  "language": "uk",
  "kind": "series"
 },
 {
  "title": "Код кохання",
  "year": 0,
  "genre": "Детективы",
  "ids": [
   "JiFedfpi7qY"
  ],
  "studio": "СТБ. Серіал",
  "language": "uk",
  "kind": "series"
 },
 {
  "title": "Колір помсти",
  "year": 2021,
  "genre": "Мелодрамы",
  "ids": [
   "lh7A1bFxfbs"
  ],
  "studio": "СТБ. Серіал",
  "language": "uk",
  "kind": "series"
 },
 {
  "title": "Лікарі — сезон 1",
  "year": 0,
  "genre": "Драмы",
  "ids": [
   "G8KK14qHkNg"
  ],
  "studio": "СТБ. Серіал",
  "language": "uk",
  "kind": "series"
 },
 {
  "title": "Просто Надія",
  "year": 0,
  "genre": "Мелодрамы",
  "ids": [
   "DJS9oJMdzV8"
  ],
  "studio": "СТБ. Серіал",
  "language": "uk",
  "kind": "series"
 },
 {
  "title": "Просто Надія — сезон 2",
  "year": 2026,
  "genre": "Мелодрамы",
  "ids": [
   "Wlvn700VmSg",
   "hE7vDe9Fxao"
  ],
  "studio": "СТБ. Серіал",
  "language": "uk",
  "kind": "series"
 },
 {
  "title": "Лікарка Ковальчук — сезон 3",
  "year": 0,
  "genre": "Драмы",
  "ids": [
   "TUV2ACIFx38",
   "ormgflPcqNk"
  ],
  "studio": "СТБ. Серіал",
  "language": "uk",
  "kind": "series"
 },
 {
  "title": "Белла Віта",
  "year": 0,
  "genre": "Мелодрамы",
  "ids": [
   "Zn6e7VsewSI"
  ],
  "studio": "СТБ. Серіал",
  "language": "uk",
  "kind": "series"
 },
 {
  "title": "Служба 112",
  "year": 0,
  "genre": "Детективы",
  "ids": [
   "Br_V5DKxK4c"
  ],
  "studio": "СТБ. Серіал",
  "language": "uk",
  "kind": "series"
 },
 {
  "title": "Ми більше, ніж я (1–4 серії)",
  "year": 0,
  "genre": "Семейные",
  "ids": [
   "tjcD_e382dc",
   "DDeTRkjYAHQ"
  ],
  "studio": "СТБ. Серіал",
  "language": "uk",
  "kind": "series"
 },
 {
  "title": "Розбиті життя (добірка)",
  "year": 0,
  "genre": "Мелодрамы",
  "ids": [
   "Tim9oLIrdLo"
  ],
  "studio": "СТБ. Серіал",
  "language": "uk",
  "kind": "series"
 },
 {
  "title": "Любов на реабілітації (1–4 серії)",
  "year": 0,
  "genre": "Мелодрамы",
  "ids": [
   "9X20wXR75XU",
   "H_TvILNOh0I"
  ],
  "studio": "СТБ. Серіал",
  "language": "uk",
  "kind": "series"
 }
];
const MOVIES=[...BASE_MOVIES,...EXTRA_MOVIES];
const LOCAL_THUMBS=["-BSbNWx0ER4", "0tA61nhjx5o", "1K3PbjTz7ls", "2OpqruF1yUw", "3Ww6zLBdG4w", "4GskjSBw9lA", "4pYhPmXg580", "5UREiuskwtI", "5qa53c-ZMDY", "5rFb5lV-s4E", "5rJUbBJN3Q0", "7ICl3sPny94", "7zr-GzZYRuc", "858ZKndEkfc", "8KYUSLtXJyo", "8c_1zRFfTyI", "8keVv6Az538", "8tJPKSz6Gaw", "8zfulnlDubQ", "9DJs9lGsc2A", "9X20wXR75XU", "9rdmVRxrdQg", "ABixGrVG8X4", "ASx5FZU1YlE", "Apz45RuNia0", "Br_V5DKxK4c", "CDmwaEzAGTs", "CLjLLHDUiiA", "Co-uVAJoVVE", "DDeTRkjYAHQ", "DJS9oJMdzV8", "DZHXRy-FTuM", "EFQq4c7aozc", "EssgL7hT4z0", "FNJ67nYTViE", "FQRqJgKLZDw", "FTG43MjzI9Q", "Fn4drQXNd6U", "G8KK14qHkNg", "Glyx3sKDHRc", "H_TvILNOh0I", "I3otTjvpeTU", "IhNqYW6G66Q", "JiFedfpi7qY", "JkyIBSBMXe8", "KPvS0xWnJHo", "KWClfeiep5k", "KxNiyctaYRQ", "L01C8hjYxm0", "L9HATyYkZLs", "La0p49CVSco", "M1Ou_gJlTM4", "M9cGHdVbNXI", "NHqQfIENJpE", "NXqR7NCp2eI", "NZzRAH9VQho", "NpLWOLuZxj4", "QUbeycDfwJs", "QbQUtdME2fM", "QuXUk48l8XE", "R3YdJAHGydE", "RS1jqaaC6Lk", "S6bZ2fixdsI", "SHvJHWcSdvA", "TQ8onQu5QKY", "TUV2ACIFx38", "Tim9oLIrdLo", "TzTORK1RGxk", "UVJJuvtqj7s", "VKGhcbnKhws", "VfcSKrg2VAs", "Vti4DaziP14", "WTb0WAoyQrA", "Wlvn700VmSg", "X4_OxAmPKWE", "X7GuhjGZ-xs", "XMGaWme3kJ8", "Xqsa4u00GXM", "Z66RaXljSys", "ZkB5lxBUgDk", "Zn6e7VsewSI", "_AMx_OH7lsk", "_IzoFab2Kjw", "bLo2KKtINzE", "bVI4yyGy0eA", "bmSg1agVZ2g", "brlhKlQMo3M", "cywUJAYGXqQ", "fegcV2tuGJU", "hE7vDe9Fxao", "hML24Zs12oY", "hR-1QGMK75c", "hwr1AaBzq6Y", "iCvUOdqdoZw", "ig9StUSdF8g", "j-r6-q5pCaQ", "jI3ASBaZdWQ", "jmPKZZlWNjc", "kUNy3NrxZAc", "lh7A1bFxfbs", "mg5KUqNdy10", "nKvE6WxS3ng", "nPyheZm5-68", "oApDzLB5t5o", "o_nsNiCVPPE", "ormgflPcqNk", "pAQBTE1RYVk", "pBAOXkh_LcY", "pcHt1mwmztg", "q248LsWCzOs", "s5RXd4o1gAE", "tjcD_e382dc", "u6XF6AG9p7M", "uUVd9j543s8", "v2nrFBSPHgg", "v7ZSI8PGQH4", "vcGC2JDh-pc", "wTCEvkrJpx8", "x6d63bWaUiY", "xquJ5-fZiNE", "xtIViftD1Jo", "y9-4Di6HoKM", "zqI72615_68"];
