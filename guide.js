// The user guide behind the "?" button. [[key]] is replaced with that label from i18n.js, so the guide always names buttons as the app does.
// Each section: [id, title, html]. Both languages must have the same sections in the same order; app.test.js checks it.
const GUIDE = {
  en: [
    ['start', 'Quick start', `<ol>
      <li>Open [[game]], choose a player for each of the 10 seats and give out the roles.</li>
      <li>Choose the host and press [[start]].</li>
      <li>Follow the big button in the middle. It always shows the next step.</li>
      <li>When the game ends, add bonuses and penalties and press [[saveGame]].</li></ol>
      <p>The rating, profiles, attendance and season update by themselves. If you tap something by mistake, press [[undo]]: it goes back one step at a time, as far as you need.</p>`],
    ['seat', 'Seating', `<ul>
      <li><b>Players.</b> Tap a seat and type part of a nickname. Players checked in today come first. A nickname that isn’t in the list creates a new player when the game starts.</li>
      <li>[[same]] fills the seats from the last saved game. [[shuffle]] mixes the seats.</li>
      <li><b>Roles.</b> A game has 6 citizens, 1 sheriff, 2 mafia and 1 don. Tap a role to give it, tap it again to clear it. Once a role is full, it turns gray on the other seats. To move it, first clear it from the seat that has it.</li>
      <li>[[deal]] gives out all roles at random. [[rest]] makes everyone without a role a citizen.</li>
      <li><b>Host.</b> Choose from the list or add a new one with [[otherHost]]. The host can’t also play.</li>
      <li>The line under [[start]] says what is still missing. The game can’t start with an empty seat, a missing role, the same player twice or a banned player.</li></ul>`],
    ['day', 'Day: speeches and nominations', `<ul>
      <li>Day 1 opens with seat 1, day 2 with seat 2, and so on. If that player is out, the next one starts. Everyone gets 60 seconds.</li>
      <li>The timer starts by itself. There is a beep at 10 seconds and the number blinks; three beeps mean time is up. You can turn the automatic start off in [[rules]].</li>
      <li><b>Nominations.</b> Under [[nominate]], tap the number the speaker puts on vote. Each speaker names one player and can’t change it. Players already on vote can’t be named again. If you tapped the wrong number, press [[undo]].</li>
      <li>On a laptop the whole table fits the screen. The buttons above it open [[points]] and [[menu]]; the protocol is right under the table.</li>
      <li>The speaker’s seat glows. A seat on vote shows who put it there.</li></ul>`],
    ['fouls', 'Fouls and removals', `<ul>
      <li>[[foul]]: the third foul costs a speech. It is today’s if the player hasn’t spoken yet, otherwise tomorrow’s. The player can still put someone on vote. The fourth foul removes them.</li>
      <li>[[tech]]: for very emotional behaviour. The first is a warning, the second removes the player. It is counted apart from ordinary fouls.</li>
      <li><b>✕</b> removes a player at once. Choose [[kickRules]] or [[kickLeft]].</li>
      <li>A removed player gets no last minute, and a penalty is filled in for you. You can change it in the points table.</li></ul>
      <h3>A removal cancels a vote</h3>
      <table><thead><tr><th>When</th><th>What happens</th></tr></thead><tbody>
      <tr><td>Before today’s vote has a result</td><td>No vote today</td></tr>
      <tr><td>After the result, or at night</td><td>No vote the next day</td></tr>
      <tr><td>A second player on the same day</td><td>One more day without a vote, and no more than that</td></tr>
      <tr><td>The player was already shot that night</td><td>They count as killed too, and the next vote goes ahead</td></tr></tbody></table>
      <p>A vote has a result once one candidate has more than half of the table.</p>`],
    ['notes', 'Notes about players', `<ul>
      <li>Tap the pencil on a seat, type anything about that player and press [[noteAdd]] or Enter. On a keyboard, N opens a note for the speaker.</li>
      <li>The note is put away until the end, so it doesn’t get in your way. You can add as many as you like. The pencil turns yellow once a player has a note.</li>
      <li>If you go on without pressing the button, what you typed is added by itself. [[undo]] doesn’t change notes.</li>
      <li>After the game, and on the [[points]] page, all of a player’s notes are under their name by round, next to [[bonus]] and [[pen]]. You can correct them there.</li>
      <li>Saved games and backup files keep the notes. They aren’t in the picture for sharing.</li></ul>`],
    ['vote', 'Voting', `<ul>
      <li>First read the candidates aloud, then press [[startVote]].</li>
      <li>For each candidate, tap the numbers of the raised hands. A second tap takes the hand back. Everyone who hasn’t voted goes to the last candidate.</li>
      <li>On day 1 a single candidate stays. From day 2 a single candidate leaves.</li>
      <li><b>Tie.</b> Each tied player gets 30 seconds, then there is a revote. If it’s a tie again, tap everyone who wants them all to leave. More than half of the table must agree.</li>
      <li>Whoever is voted out gets a last minute.</li>
      <li>[[skip]] in [[menu]] ends the day without a vote.</li></ul>`],
    ['night', 'Night', `<ul>
      <li><b>Night 0.</b> The game opens at night. The mafia has 1 minute to meet and plan while everyone else sleeps. Then the mafia sleeps too, and the sheriff has 10 seconds to wave to you, so you know they understood their role. Nobody shoots or checks. Day 1 comes next.</li>
      <li>From then on each night follows the day with the same number. The screen turns dark, and votes and results stay silent; only the timer beeps.</li>
      <li><b>Mafia.</b> Under [[allShoot]], tap the target. It gets one gun for each shooter. If the shots differ, open [[differ]] and set each one. A kill needs every living mafia player to shoot the same seat; otherwise it’s a miss. The mafia may also shoot an empty chair (a crossed-out number) to miss on purpose, even with one shooter left. A player who doesn’t shoot at all needs no tap: leave them without a target. If nobody shoots, just go on.</li>
      <li><b>Don and sheriff.</b> Tap the number they check: the card shows the answer. They may check themselves too. One check a night, and it can’t be changed: if you tapped the wrong number, press [[undo]]. They have 20 seconds. If they don’t wake up or don’t check anyone, go on without tapping a number. If the player is out, still call the role and wait.</li>
      <li>In the morning the app shows who was killed. That player gets a last minute.</li>
      <li><b>Best guess.</b> A player killed on night 1 names three suspects in 20 seconds, if nobody left the table earlier. Only a citizen or the sheriff gets points for it.</li>
      <li>[[hide]] in [[menu]] hides roles, shots and checks while others can see the screen.</li></ul>`],
    ['end', 'End of the game and points', `<ul>
      <li>Citizens win when all mafia are out. Mafia wins when it has as many players as the citizens. The app notices this by itself.</li>
      <li>To stop earlier, open [[menu]] and choose [[endRed]] or [[endBlack]].</li>
      <li>Enter [[bonus]] and [[pen]] for each player, then press [[saveGame]]. You can also do it during the game, on the [[points]] page.</li></ul>
      <table><thead><tr><th>For</th><th>Points</th></tr></thead><tbody><tr><td>[[win]]</td><td>{win}</td></tr><tr><td>[[lose]]</td><td>{lose}</td></tr><tr><td>[[best1]]</td><td>{best1}</td></tr><tr><td>[[best2]]</td><td>{best2}</td></tr><tr><td>[[best3]]</td><td>{best3}</td></tr><tr><td>[[kick]]</td><td>−{kick}</td></tr></tbody></table>
      <p>You can change these values in [[rules]]. [[discard]] in [[menu]] throws the unfinished game away.</p>`],
    ['history', 'Saved games', `<ul>
      <li>[[history]] lists evenings by month, each on its own card. Open one to see its awards, its games in the order they were played and its three rarest new achievements; “Show all” opens the rest. Open a game to see points, the full protocol and every step.</li>
      <li>[[editGame]] lets you change bonuses, penalties, the host and the season, or delete the game.</li>
      <li>[[shareTitle]] makes a picture of the evening with its results, awards and top players. Download it or send it straight from your phone. A season has the same button.</li>
      <li>Games brought in from iMafia have results only, without votes, checks or fouls.</li></ul>`],
    ['seasons', 'Seasons', `<ul>
      <li>Open [[history]], then [[hSeasons]]. Every game you save counts in the season that is open. Only one can be open.</li>
      <li>[[endSeason]] closes it and keeps its summary: the podium, awards and results. Then you can open the next one. First finish any game in progress.</li>
      <li>[[editSeason]] renames, reopens or deletes a season. Deleting a season keeps its games.</li></ul>`],
    ['rating', 'Rating and awards', `<ul>
      <li>The rating is total points divided by games played.</li>
      <li>The red line separates players who have played more than {share}% of the games in the chosen period. Only they get a place.</li>
      <li>Tap a column heading to sort, tap again to turn the order round. [[roles]] shows the average for each role; [[extra]] shows bonuses, fouls and removals.</li>
      <li>Next to the tabs, choose a season, all games or your own dates. [[copyTable]] copies the table for a chat or a spreadsheet.</li>
      <li>[[awards]] count extra points only: bonuses and best guess, minus penalties. The MVP has the highest sum over all roles, the others over games in one role.</li></ul>`],
    ['players', 'Players', `<ul>
      <li>Type in the field at the top to search. If there is no such player, [[add]] creates one.</li>
      <li>Tap a nickname to open the profile: results by role and by seat, points game by game, and all the statistics below. The flame marks three or more wins in a row.</li>
      <li>[[ban]] stops a player from being seated, for a number of games or until a date. [[unban]] lifts it.</li>
      <li>[[edit]] changes the nickname everywhere. A player can be deleted only if they have no games.</li></ul>`],
    ['stats', 'Statistics and achievements', `<ul>
      <li>[[statOverview]]: the best seat, the luckiest partner, the toughest rival, and a column for each game. Red columns are citizen and sheriff games, black ones are mafia and don games.</li>
      <li>[[statPlay]]: how long a player speaks and how that changes, how often they put someone up and hit mafia, how often and when they are voted out and by how many votes, and what they do at night. Grey text compares with the club’s average.</li>
      <li>[[statPeople]]: results with and against every other player, who puts them up and who votes against them.</li>
      <li>[[statMedals]]: each has three levels, bronze, silver and gold. New ones are also listed under the evening in [[history]].</li>
      <li>[[numbers]] in [[players]] compares the whole club. Tap a heading to sort.</li>
      <li>Speech length comes from the timer, without pauses, so let it run while a player speaks. Votes, speeches and nights are counted only for games run in this app.</li></ul>`],
    ['attendance', 'Attendance', `<ul>
      <li>Open [[players]], then [[attendance]]. A number in a box is how many games the person played that evening, ✓ means they came but didn’t play, an empty box means they weren’t there.</li>
      <li>Players of a saved game are marked by themselves. For everyone else press [[checkIn]] or tap a date, then tap the nicknames.</li></ul>`],
    ['settings', 'Settings', `<ul>
      <li>The button with sliders at the top opens [[rules]]: the club name, points, the rating line, timers, animations and sounds. Press [[saveRules]] when you’re done.</li>
      <li>[[hosts]] is the list for the host field. Removing a host doesn’t change past games.</li>
      <li>EN and УКР at the top change the language.</li></ul>`],
    ['data', 'Your data', `<ul>
      <li>Everything you do is saved by itself. People who can only view the app see the rating, players and history, but can’t change anything or see the game in progress.</li>
      <li>A copy opened from a folder keeps its data in that browser only. The two don’t update each other.</li>
      <li>[[saveFile]] in [[rules]] saves everything to one file. [[loadFile]] reads it: [[addFile]] keeps what you have and adds what’s missing, [[replaceFile]] makes everything the same as in the file.</li>
      <li>[[csvRating]] and [[csvGames]] save tables for Excel or Google Sheets.</li></ul>`],
    ['keys', 'Keyboard and common questions', `<table><tbody><tr><td><kbd>Space</kbd></td><td>Start or pause the timer</td></tr><tr><td><kbd>Enter</kbd></td><td>Next step</td></tr><tr><td><kbd>U</kbd></td><td>[[undo]]</td></tr></tbody></table>
      <p><b>The page closed during a game.</b> Open the app again: the game continues from the same step.</p>
      <p><b>There is no vote today.</b> A player was removed. See “Fouls and removals”.</p>
      <p><b>A player isn’t in the seat list.</b> They already have a seat or are chosen as the host.</p>
      <p><b>Someone is below the red line.</b> They haven’t played enough of the games in this period.</p>`]
  ],
  uk: [
    ['start', 'Швидкий старт', `<ol>
      <li>Відкрийте [[game]], оберіть гравця на кожне з 10 місць і роздайте ролі.</li>
      <li>Оберіть ведучого й натисніть [[start]].</li>
      <li>Далі йдіть за великою кнопкою посередині: вона завжди показує наступний крок.</li>
      <li>Коли гра закінчиться, додайте бонуси та штрафи й натисніть [[saveGame]].</li></ol>
      <p>Рейтинг, профілі, відвідування і сезон оновлюються самі. Якщо натиснули не те, натисніть [[undo]]: кнопка повертає по одному кроку, скільки потрібно.</p>`],
    ['seat', 'Розсадка', `<ul>
      <li><b>Гравці.</b> Торкніться місця й почніть вводити нікнейм. Першими йдуть ті, кого сьогодні відмічено. Якщо такого нікнейма немає, новий гравець створиться на початку гри.</li>
      <li>[[same]] розсаджує гравців з останньої збереженої гри. [[shuffle]] перемішує місця.</li>
      <li><b>Ролі.</b> У грі 6 мирних, 1 шериф, 2 мафії та 1 дон. Торкніться ролі, щоб призначити її, і ще раз, щоб зняти. Коли роль уже розібрано, на інших місцях вона стає сірою. Щоб передати її, спершу зніміть її з місця, де вона стоїть.</li>
      <li>[[deal]] роздає всі ролі навмання. [[rest]] робить мирними всіх, хто ще без ролі.</li>
      <li><b>Ведучий.</b> Оберіть зі списку або додайте нового через [[otherHost]]. Ведучий не може одночасно грати.</li>
      <li>Рядок під кнопкою [[start]] показує, чого бракує. Гра не почнеться, якщо є порожнє місце, не роздано роль, гравець сидить двічі або має бан.</li></ul>`],
    ['day', 'День: промови й виставлення', `<ul>
      <li>День 1 відкриває місце 1, день 2 — місце 2 і так далі. Якщо цей гравець вибув, починає наступний. Кожен має 60 секунд.</li>
      <li>Таймер запускається сам. За 10 секунд до кінця лунає сигнал і число блимає, три сигнали означають, що час вийшов. Автоматичний запуск можна вимкнути в розділі [[rules]].</li>
      <li><b>Виставлення.</b> У блоці [[nominate]] торкніться номера, який називає гравець. Кожен виставляє одного гравця й не може передумати. Уже виставлених обрати не можна. Якщо натиснули не той номер, натисніть [[undo]].</li>
      <li>На ноутбуці весь стіл уміщується на екрані. Кнопки над ним відкривають [[points]] і [[menu]], а протокол — одразу під столом.</li>
      <li>Місце того, хто говорить, підсвічене. На місці виставленого гравця видно, хто його виставив.</li></ul>`],
    ['fouls', 'Фоли й видалення', `<ul>
      <li>[[foul]]: третій фол забирає промову. Сьогоднішню, якщо гравець ще не говорив, інакше завтрашню. Виставити кандидата він усе одно може. Четвертий фол — видалення.</li>
      <li>[[tech]]: за надто емоційну поведінку. Перший — попередження, другий — видалення. Рахується окремо від звичайних фолів.</li>
      <li><b>✕</b> видаляє гравця одразу. Оберіть [[kickRules]] або [[kickLeft]].</li>
      <li>Видалений гравець не має останньої хвилини, а штраф підставляється сам. Його можна змінити в таблиці балів.</li></ul>
      <h3>Видалення скасовує голосування</h3>
      <table><thead><tr><th>Коли</th><th>Що відбувається</th></tr></thead><tbody>
      <tr><td>До результату сьогоднішнього голосування</td><td>Сьогодні без голосування</td></tr>
      <tr><td>Після результату або вночі</td><td>Наступного дня без голосування</td></tr>
      <tr><td>Другий гравець того самого дня</td><td>Ще один день без голосування, але не більше</td></tr>
      <tr><td>У гравця вже влучили цієї ночі</td><td>Він вважається і вбитим, наступне голосування відбувається</td></tr></tbody></table>
      <p>Голосування має результат, коли за одного кандидата більше половини столу.</p>`],
    ['notes', 'Нотатки про гравців', `<ul>
      <li>Торкніться олівця на місці гравця, напишіть про нього будь-що й натисніть [[noteAdd]] або Enter. На клавіатурі N відкриває нотатку про того, хто говорить.</li>
      <li>Нотатка ховається до кінця гри, щоб не заважати. Додавайте скільки завгодно. Коли в гравця є нотатка, олівець жовтий.</li>
      <li>Якщо піти далі, не натиснувши кнопку, написане додасться саме. [[undo]] нотаток не змінює.</li>
      <li>Після гри та на сторінці [[points]] усі нотатки про гравця зібрано за днями під його ім’ям, поруч із [[bonus]] і [[pen]]. Там їх можна виправити.</li>
      <li>Збережені ігри та резервні копії зберігають нотатки. У картинці для соцмереж їх немає.</li></ul>`],
    ['vote', 'Голосування', `<ul>
      <li>Спершу оголосіть кандидатів, потім натисніть [[startVote]].</li>
      <li>Для кожного кандидата позначте номери піднятих рук. Повторний дотик знімає голос. Усі, хто не проголосував, ідуть останньому кандидату.</li>
      <li>У день 1 єдиний кандидат залишається. Від дня 2 єдиний кандидат вибуває.</li>
      <li><b>Нічия.</b> Кожен із цих гравців має 30 секунд, потім переголосування. Якщо знову нічия, позначте всіх, хто за те, щоб вони всі пішли. Потрібно більше половини столу.</li>
      <li>Той, кого вигнали, має останню хвилину.</li>
      <li>[[skip]] у розділі [[menu]] завершує день без голосування.</li></ul>`],
    ['night', 'Ніч', `<ul>
      <li><b>Ніч 0.</b> Гра починається вночі. Мафія має 1 хвилину, щоб познайомитися й скласти план, поки всі інші сплять. Потім мафія теж засинає, а шериф має 10 секунд, щоб помахати вам рукою: так ви знаєте, що він зрозумів свою роль. Ніхто не стріляє й не перевіряє. Після цього настає день 1.</li>
      <li>Далі кожна ніч іде після дня з тим самим номером. Екран темніє, голосування й результати не звучать, пищить лише таймер.</li>
      <li><b>Мафія.</b> У блоці [[allShoot]] торкніться цілі. На ній з’явиться по одному пістолету за кожного стрільця. Якщо постріли різні, відкрийте [[differ]] і вкажіть кожен. Для вбивства вся жива мафія має стріляти в одне місце, інакше промах. Мафія може також вистрілити в порожній стілець (закреслений номер), щоб навмисно промахнутися, навіть якщо стрілець лишився один. Якщо гравець узагалі не стріляє, нічого не натискайте: залиште його без цілі. Якщо не стріляє ніхто, просто йдіть далі.</li>
      <li><b>Дон і шериф.</b> Торкніться номера, який вони перевіряють: картка покаже відповідь. Перевірити можна й себе. Перевірка одна за ніч, і змінити її не можна: якщо натиснули не той номер, натисніть [[undo]]. Вони мають 20 секунд. Якщо вони не прокинулися або нікого не перевіряють, ідіть далі, не натискаючи номера. Якщо гравець вибув, усе одно оголосіть роль і зачекайте.</li>
      <li>Уранці застосунок показує, кого вбито. Цей гравець має останню хвилину.</li>
      <li><b>Кращий хід.</b> Гравець, убитий у ніч 1, за 20 секунд називає трьох підозрюваних, якщо раніше ніхто не вибув. Бали за це отримує лише мирний або шериф.</li>
      <li>[[hide]] у розділі [[menu]] ховає ролі, постріли й перевірки, коли екран бачать інші.</li></ul>`],
    ['end', 'Кінець гри й бали', `<ul>
      <li>Мирні перемагають, коли вся мафія вибула. Мафія перемагає, коли її стільки ж, скільки мирних. Застосунок помічає це сам.</li>
      <li>Щоб зупинити гру раніше, відкрийте [[menu]] й оберіть [[endRed]] або [[endBlack]].</li>
      <li>Введіть кожному [[bonus]] і [[pen]], потім натисніть [[saveGame]]. Це можна робити й під час гри, на сторінці [[points]].</li></ul>
      <table><thead><tr><th>За що</th><th>Бали</th></tr></thead><tbody><tr><td>[[win]]</td><td>{win}</td></tr><tr><td>[[lose]]</td><td>{lose}</td></tr><tr><td>[[best1]]</td><td>{best1}</td></tr><tr><td>[[best2]]</td><td>{best2}</td></tr><tr><td>[[best3]]</td><td>{best3}</td></tr><tr><td>[[kick]]</td><td>−{kick}</td></tr></tbody></table>
      <p>Ці значення можна змінити в розділі [[rules]]. [[discard]] у розділі [[menu]] видаляє незакінчену гру.</p>`],
    ['history', 'Збережені ігри', `<ul>
      <li>[[history]] показує вечори за місяцями, кожен на окремій картці. Відкрийте вечір, щоб побачити його нагороди, ігри в порядку проведення та три найрідкісніші нові досягнення; решту відкриває «Показати всі». Відкрийте гру, щоб побачити бали, повний протокол і всі події.</li>
      <li>[[editGame]] дає змінити бонуси, штрафи, ведучого й сезон або видалити гру.</li>
      <li>[[shareTitle]] створює зображення вечора з результатами, нагородами й найкращими гравцями. Завантажте його або надішліть просто з телефона. Така сама кнопка є в сезоні.</li>
      <li>В ігор з iMafia є лише результати, без голосувань, перевірок і фолів.</li></ul>`],
    ['seasons', 'Сезони', `<ul>
      <li>Відкрийте [[history]], потім [[hSeasons]]. Кожна збережена гра входить до відкритого сезону. Відкритим може бути лише один.</li>
      <li>[[endSeason]] закриває сезон і зберігає підсумок: п’єдестал, нагороди й результати. Після цього можна відкрити наступний. Спершу закінчіть гру, яка триває.</li>
      <li>[[editSeason]] дає перейменувати, знову відкрити або видалити сезон. Ігри видаленого сезону залишаються.</li></ul>`],
    ['rating', 'Рейтинг і нагороди', `<ul>
      <li>Рейтинг — це сума балів, поділена на кількість ігор.</li>
      <li>Червона лінія відділяє гравців, які зіграли більше {share}% ігор обраного періоду. Лише вони мають місце в рейтингу.</li>
      <li>Торкніться заголовка колонки, щоб сортувати, і ще раз, щоб змінити напрям. [[roles]] показує середній бал за кожну роль, [[extra]] — бонуси, фоли й видалення.</li>
      <li>Поруч із вкладками оберіть сезон, усі ігри або свої дати. [[copyTable]] копіює таблицю для чату чи електронної таблиці.</li>
      <li>[[awards]] рахують лише додаткові бали: бонуси й кращий хід мінус штрафи. MVP має найбільшу суму за всі ролі, інші нагороди — за ігри в одній ролі.</li></ul>`],
    ['players', 'Гравці', `<ul>
      <li>Щоб шукати, пишіть у полі вгорі. Якщо такого гравця немає, [[add]] створить його.</li>
      <li>Торкніться нікнейма, щоб відкрити профіль: результати за ролями й місцями, бали гра за грою та вся статистика, описана нижче. Полум’я означає три або більше перемог поспіль.</li>
      <li>[[ban]] не дає посадити гравця за стіл певну кількість ігор або до дати. [[unban]] знімає бан.</li>
      <li>[[edit]] змінює нікнейм усюди. Видалити можна лише гравця без ігор.</li></ul>`],
    ['stats', 'Статистика й досягнення', `<ul>
      <li>[[statOverview]]: найкраще місце, найщасливіший напарник, найважчий суперник і стовпчик для кожної гри. Червоні стовпчики — ігри за мирного й шерифа, чорні — за мафію й дона.</li>
      <li>[[statPlay]]: скільки гравець говорить і як це змінюється, як часто виставляє і влучає в мафію, як часто, коли і скількома голосами його виганяють, що він робить уночі. Сірий текст порівнює із середнім по клубу.</li>
      <li>[[statPeople]]: результати разом із кожним гравцем і проти нього, хто виставляє та хто голосує проти.</li>
      <li>[[statMedals]]: кожне має три рівні — бронзу, срібло й золото. Нові також видно під вечором у розділі [[history]].</li>
      <li>[[numbers]] у розділі [[players]] порівнює весь клуб. Натисніть заголовок, щоб сортувати.</li>
      <li>Тривалість промов рахує таймер, без пауз, тому нехай він іде, поки гравець говорить. Голосування, промови й ночі рахуються лише для ігор, проведених у застосунку.</li></ul>`],
    ['attendance', 'Відвідування', `<ul>
      <li>Відкрийте [[players]], потім [[attendance]]. Число в клітинці — скільки ігор людина зіграла того вечора, ✓ — прийшла, але не грала, порожня клітинка — її не було.</li>
      <li>Гравці збереженої гри відмічаються самі. Для інших натисніть [[checkIn]] або дату, а тоді торкніться нікнеймів.</li></ul>`],
    ['settings', 'Налаштування', `<ul>
      <li>Кнопка з повзунками вгорі відкриває [[rules]]: назва клубу, бали, межа рейтингу, таймери, анімації та звуки. Наприкінці натисніть [[saveRules]].</li>
      <li>[[hosts]] — це список для поля ведучого. Якщо прибрати ведучого, минулі ігри не зміняться.</li>
      <li>EN та УКР угорі змінюють мову.</li></ul>`],
    ['data', 'Ваші дані', `<ul>
      <li>Усе зберігається само. Хто має доступ лише для перегляду, бачить рейтинг, гравців та історію, але не може нічого змінити й не бачить поточної гри.</li>
      <li>Копія, відкрита з папки, тримає дані лише в цьому браузері. Застосунок і копія не оновлюють одне одного.</li>
      <li>[[saveFile]] у розділі [[rules]] зберігає все в один файл. [[loadFile]] читає його: [[addFile]] залишає ваше й додає, чого бракує, [[replaceFile]] робить усе таким, як у файлі.</li>
      <li>[[csvRating]] і [[csvGames]] зберігають таблиці для Excel або Google Таблиць.</li></ul>`],
    ['keys', 'Клавіатура й часті питання', `<table><tbody><tr><td><kbd>Пробіл</kbd></td><td>Запустити або зупинити таймер</td></tr><tr><td><kbd>Enter</kbd></td><td>Наступний крок</td></tr><tr><td><kbd>U</kbd></td><td>[[undo]]</td></tr></tbody></table>
      <p><b>Сторінка закрилася під час гри.</b> Відкрийте застосунок знову: гра продовжиться з того самого кроку.</p>
      <p><b>Сьогодні немає голосування.</b> Когось видалили. Дивіться «Фоли й видалення».</p>
      <p><b>Гравця немає у списку для місця.</b> Він уже за столом або обраний ведучим.</p>
      <p><b>Хтось нижче червоної лінії.</b> Він зіграв замало ігор за цей період.</p>`]
  ]
};
// Pictures by section: [file, width, height, moving, [English, Ukrainian] caption]. make-guide-images.js draws them from the real app.
const PICS = {
  start: [['table', 1180, 640, false, ['The table during a game: seats around, the current step in the middle', 'Стіл під час гри: місця навколо, поточний крок посередині']]],
  seat: [['seat', 900, 560, true, ['Choose a player and give roles: a full role turns gray', 'Оберіть гравця та призначте ролі: розібрана роль стає сірою']]],
  day: [['day', 940, 560, true, ['The speaker puts a player on vote, then the next one speaks', 'Гравець виставляє кандидата, потім говорить наступний']]],
  fouls: [['fouls', 940, 560, true, ['A foul, a technical foul and a removal', 'Фол, технічний фол і видалення']]],
  notes: [['notes', 1180, 640, false, ['A note while the player speaks', 'Нотатка під час промови']], ['notes-end', 1000, 760, false, ['All notes together with the points', 'Усі нотатки разом із балами']]],
  vote: [['vote', 940, 560, true, ['From the list of candidates to the result', 'Від оголошення кандидатів до результату']]],
  night: [['night', 940, 560, true, ['Shots, both checks and the morning', 'Постріли, дві перевірки й ранок']]],
  end: [['end', 1000, 760, false, ['The result and the points table', 'Результат і таблиця балів']]],
  history: [['history', 1000, 860, false, ['An evening with its awards and games', 'Вечір із нагородами та іграми']]],
  seasons: [['seasons', 1000, 760, false, ['The summary of a finished season', 'Підсумок завершеного сезону']]],
  rating: [['rating', 1000, 800, false, ['The rating with the red line', 'Рейтинг із червоною лінією']]],
  players: [['players', 1000, 760, false, ['A player’s profile', 'Профіль гравця']]],
  stats: [['stats', 1000, 900, false, ['How a player speaks, votes and leaves the game', 'Як гравець говорить, голосує і вибуває']], ['medals', 1000, 800, false, ['Achievements with three levels', 'Досягнення з трьома рівнями']]],
  attendance: [['attendance', 1000, 860, false, ['Checking in and the table of evenings', 'Відмічання гравців і таблиця вечорів']]],
  settings: [['settings', 1000, 760, false, ['Settings', 'Налаштування']]]
};
if (typeof module !== 'undefined') module.exports = Object.assign(GUIDE, { PICS });
