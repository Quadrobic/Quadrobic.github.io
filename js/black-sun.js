/* Teaching-first UI. Integer rules are in black-sun-threads.js.
   Arrange at leisure, select support, then tap once at the visible solar hit.
   Every hit returns to planning. Connection lessons have no timing task. */
(() => {
  'use strict';
  const C = window.SunChallenge, W = window.SunWorld, M = window.SunThreads, P = window.JivaProfile, $ = id => document.getElementById(id);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const KEY = 'iqj-sun-decisions-v5', STEP = 1 / 120;
  const text = (el, value) => { if (el.textContent !== value) el.textContent = value; };
  const words = {
    ru: {
      "title": "Чёрное солнце",
      "back": "← К трактату",
      "menu": "Меню",
      "daily": "Круг дня",
      "training": "Обучение сначала",
      "new": "Другой круг",
      "settings": "Настройки",
      "sound": "Звук и музыка",
      "haptics": "Вибрация",
      "codeTitle": "Код круга и песочница",
      "count": "Джив",
      "custom": "Собрать круг",
      "share": "Скопировать код",
      "load": "Открыть код",
      "collection": "Предания",
      "assumptions": "Числа и правила игры - не доказательства трактата.",
      "lesson5": "У тебя 40 секунд на решение. Нити остаются между ходами, использованные опоры сгорают. Перестраивай связи бережно и оставляй естественный излишек для пополнения запаса.",
      "cutLocked": "Закреплённая нить сгорела. Возврата в запас нет.",
      "supportEmpty": "Запас опор пуст. Нужен нерастраченный естественный излишек.",
      "draftHint": "Новая нить: отмена вернёт ресурс",
      "lockedHint": "Закреплённая нить: разрыв без возврата",
      "incomeNext": "Восстановится после ближайшего пульса",
      "resourceBudget": "Ещё можно восстановить за этот круг: нитей {threads}, опор {supports}. Максимум в запасе: нитей вместе с действующими связями {threadCap}, опор {supportCap}.",
      "incomeSpark": "Нерастраченный естественный излишек даст ресурс после пульса",
      "threadTool": "Нити",
      "supportTool": "Опоры",
      "reserveLabel": "Запас",
      "threadsStock": "Запас нитей",
      "supportsStock": "Запас опор",
      "threadsOnBoard": "На поле: {n}/{max}",
      "supportsOnTurn": "На пульс: {n}/{max}",
      "stockUsage": "{name}: {stock}. Используется {used} из {max}. После пульса в запасе: {next}.",
      "helpTitle": "Как играть",
      "help": "Нить объединяет Шакти и кашаю Джив. Новая нить берётся из запаса: пунктирную можно отменить с возвратом, сплошная уже пережила пульс и при разрыве сгорит. Опора тратится после пульса, её выбор до пульса свободен. Неиспользованный естественный излишек даёт опору; бонус опоры в доход не входит. Связь с излишком, выдержавшая два пульса подряд, рождает нить. Доход ограничен запасом и общим пределом круга. Искра и призрачное +1 показывают ближайшее восстановление.",
      "keyboard": "В плане пробел или цифры 1-9/0 выбирают опору. Shift+Enter на двух Дживах связывает их; Delete снимает нить. Нить доступна через Tab: Enter разрывает её. Esc ставит отсчёт на паузу. Если включён ритм, пробел во время сжатия считается касанием.",
      "lesson": "Урок {n} из 5",
      "today": "Круг дня",
      "circle": "Круг",
      "goal1": "Выбери, кому сейчас нужна опора",
      "goal2": "Сильная Джива может помочь слабой",
      "goal3": "Раздели силу между пятью Дживами",
      "goal4": "Цена разрыва",
      "goal5": "Сохрани круг и запас",
      "intro": "Зелёная Джива держится сама. Красной не хватает Шакти: кашая тянет её в центр. Опоры хватит только для одной. Коснись той, которой нужна помощь.",
      "demoFall": "Без помощи красная Джива уходит в центр; зелёная удерживается сама.",
      "demoSave": "Опора нужна красной Дживе. С ней обе остаются снаружи.",
      "yourTurn": "Выбери одну из двух Джив, затем примени план. Если поддержать ту, которая уже держится сама, красная уйдёт в центр.",
      "lesson2": "У первой Дживы запас +2, у второй нехватка -2. Соедини их нитью: запас одной покроет нехватку другой.",
      "lesson3": "Соедини тех, у кого есть запас, с теми, кому не хватает. Удержи всех пятерых.",
      "lesson4": "Нажми на красную нить между двумя Дживами, чтобы разорвать её. Вместе им не хватает силы: связь утянет обеих в центр. Без неё сильная удержится сама. Закреплённая нить сгорит без возврата. Но вместе эти две Дживы погибнут. Здесь достаточно сохранить 2 из 3: иногда лучше потерять одну, чем обеих. Допустимая потеря зависит от цели круга.",
      "cutDone": "Нить сгорела, запас не пополнился. Теперь сильная Джива удержится сама, слабая уйдёт в центр. Снаружи останутся 2 из 3 - цель этого урока.",
      "normal": "Выбери связи и опору до конца отсчёта. Сохраняй полезные нити: сплошные при разрыве сгорают. Искры показывают восстановление ресурсов.",
      "readyNext": "Новое сжатие: кашая изменилась. Перестрой нити и опору до конца отсчёта или примени готовый план раньше.",
      "groupSpare": "Здесь Шакти {s}, кашая {p}: свободны {d}. Этой силой можно дать опору другой Дживе.",
      "groupExact": "Здесь Шакти {s} против кашаи {p}. Нити дают достаточно опоры: все связанные Дживы удержатся.",
      "groupShort": "Здесь Шакти {s}, кашая {p}: не хватает {d}. Нужна другая связь или выбранная опора.",
      "supportChosen": "Опора назначена на этот пульс. До него выбор можно отменить бесплатно.",
      "hintShare": "С одной стороны запас {s}, другой не хватает {d}. Соедини подсвеченные Дживы: вместе они поделят силу.",
      "hintLink": "Подсвечен один из возможных вариантов связи. Протяни от одной Дживы к другой.",
      "hintCut": "Эта нить мешает плану. Коснись её, чтобы разорвать.",
      "hintSelect": "Этой Дживе нужна поддержка в момент удара. Коснись её, затем начни удар.",
      "hintReady": "Связи и поддержка подготовлены. Можно начать удар.",
      "noHint": "Попробуй этот урок ещё раз: часть Джив уже в центре.",
      "hint": "Подсказать шаг",
      "skip": "Попробовать сразу",
      "watch": "Показать пример",
      "try": "Попробовать",
      "start": "Начать удар",
      "check": "Проверить связи",
      "checkAgain": "Проверить ещё раз",
      "resume": "Продолжить",
      "pause": "Пауза",
      "wait": "Жди",
      "now": "Сейчас!",
      "done": "Касание принято",
      "paused": "Пауза",
      "waitCue": "Кольцо идёт к центру. Пока не нажимай.",
      "nowCue": "Коснись круга сейчас",
      "doneCue": "Поддержка дана",
      "earlyShort": "Рано",
      "lateShort": "Поздно",
      "early": "Слишком рано: удар ещё не пришёл.",
      "late": "Поздно: удар уже прошёл.",
      "tapHelp": "Опора пришла вовремя",
      "good": "Опора +{n} Шакти. Ресурс израсходован.",
      "notTapped": "Касания не было.",
      "chooseFirst": "Выбери Дживу, которой дать поддержку.",
      "survivalGoal": "Удержи круг до вспышки",
      "survivalHelp": "Снаружи сейчас: {n}; нужно хотя бы {goal}. После пульса: {next}.",
      "projection": "→ {n}",
      "forecastHelp": "Прогноз с выбранной опорой +1. В режиме ритма результат зависит от касания.",
      "health": "Срывов до центра: {n}",
      "urgentTime": "Осталось {n} секунд",
      "nodeKey": "± - запас силы. ▲ избыток, ▼ нехватка, • равновесие. Два срыва - в центр.",
      "linksName": "Нити",
      "supportName": "Опора",
      "aliveName": "Снаружи",
      "rescueOpen": "В центре: {n} · Попытаться вернуть",
      "rescueProgress": "Возвращение: {n} из 2 · Условия",
      "rescueTitle": "Вернуть из центра",
      "rescueHelp": "Два хода подряд собери связанную группу с большим избытком Шакти и дай ей {n} опоры из запаса. Её избыток уйдёт на возвращение. Если условие не выполнено, попытка начнётся заново. Остальные Дживы выдерживают удар по обычным правилам. Вернувшаяся останется с одной трещиной.",
      "rescueTarget": "Джива {n} · нужен запас {cost}",
      "rescueChosen": "Выбрана Джива {n}. Успешных ходов подряд: {progress} из 2.",
      "rescueUnavailable": "Для попытки нужны хотя бы две Дживы снаружи и два оставшихся хода.",
      "rescueCancel": "Отказаться от попытки",
      "rescueClose": "К кругу",
      "rescueReturned": "Джива вернулась из центра. Ещё одно падение поглотит её снова.",
      "canLose": "Можно потерять:",
      "lossExceeded": "Сверх лимита:",
      "turnNow": "Ход {n} из {total}",
      "turnDone": "Пройдено ходов: {n} из {total}",
      "turnAfter": "Затем ещё: {n}",
      "linksRemaining": "Нитей ещё",
      "supportRemaining": "Опор ещё",
      "toolUsage": "{name}: доступно {left} из {max}, занято {used}",
      "strength": "Шакти",
      "pull": "Кашая",
      "center": "Солнце",
      "needsTap": "поможет касание",
      "enough": "силы хватает",
      "notEnough": "силы не хватает",
      "sum": "Шакти {s} · кашая {p}",
      "linked": "Пунктирная нить поставлена. До пульса её можно отменить бесплатно.",
      "cut": "Новая нить отменена: запас возвращён.",
      "funds": "Запас нитей пуст. Нужна закалка связи с естественным излишком.",
      "limit": "Все места для связей заняты. Разорви нить, чтобы освободить место.",
      "cycle": "Эти Дживы уже в одной группе.",
      "merged": "Эта Джива уже в центре.",
      "anchor": "Теперь Shift+Enter на второй Дживе",
      "success": "Получилось",
      "fail": "Нужен другой план",
      "collapse": "Коллапс",
      "fallen": "Джива упала в центр",
      "sumFail": "Группе не хватило силы",
      "circleWin": "Круг удержан",
      "circleFail": "Круг не удержан",
      "rhythmFail": "Касание должно совпасть с ударом. Дождись, когда сходящееся кольцо коснётся края большого круга и появится «Сейчас!».",
      "mathFail": "Не всем хватило силы: красная группа сдвинулась к центру. Попробуй перераспределить связи. Кнопка подсказки покажет один следующий шаг.",
      "needLink": "Проведи связь от сильной Дживы к слабой. В этом уроке ритм не требуется.",
      "needCut": "Разорви красную нить одним касанием. Здесь проверяется связь, а не ритм.",
      "lessonWin": "Теперь понятно, что делает этот шаг. Можно перейти к следующему уроку.",
      "nextLesson": "К уроку {n}",
      "dailyNext": "К кругу дня",
      "retry": "Попробовать ещё раз",
      "repeatLesson": "Повторить этот урок",
      "repeatCircle": "Тот же круг",
      "sceneAll": "Каждая Джива осталась снаружи. Свеча качнулась и не погасла.",
      "sceneOpen": "Середина разжалась. Проход открыт всем; каждый возвращается своим движением.",
      "sceneFew": "Центр сомкнулся. Перед коллапсом снаружи осталось {n} Джив; нужно было удержать хотя бы {goal}.",
      "sceneSealed": "Все Дживы затянуло в центр. Свеча погасла.",
      "all": "Все остались",
      "opened": "Проход открыт",
      "one": "Одна осталась",
      "few": "Остались немногие",
      "sealed": "Коллапс",
      "copied": "Код скопирован",
      "manual": "Код выделен для копирования",
      "invalid": "Нужен код новой версии игры (6).",
      "empty": "Здесь останутся исходы кругов, без оценок и рейтингов.",
      "replay": "Повтор круга",
      "ghost": "Без твоих связей и поддержки",
      "return": "К результату",
      "close": "Закрыть",
      "bead": "Джива",
      "roleSiddha": "сиддха",
      "roleCloser": "смыкатель",
      "rhythmOption": "Дополнительно: попадать в ритм",
      "untimedOption": "Без таймера решений",
      "yourTurnRhythm": "Джива выбрана для опоры. Ты включила ритм: начни сжатие и коснись центра, когда он засветится.",
      "normalRhythm": "Опоры расходуются на попытку, даже при промахе. Точное касание даст до +2 Шакти; этот бонус не порождает ресурсов.",
      "supportChosenRhythm": "Джива выбрана для усиления. После плана потребуется касание в ритм: +1 или +2 Шакти.",
      "supportFull": "Все места опоры заняты. Сними её с одной Дживы, чтобы помочь другой.",
      "linksLeft": "Можно добавить нитей: {n}",
      "supportsLeft": "Можно поддержать ещё Джив: {n}",
      "planTime": "{n}",
      "noDeadline": "Без отсчёта",
      "begin": "Начать",
      "perfect": "Точно",
      "challengeSummary": "1–{range} · {time} с · шагов: {beats}",
      "challengePractice": "Практический круг",
      "emblem": "Эмблема ранга",
      "practiceShort": "Практика",
      "dailyRun": "Круг дня - дней подряд: {n}",
      "distinctions": "Отличия круга",
      "whole": "Все удержались",
      "goal": "Цель удержана",
      "threads": "Нити дали опору",
      "loreWhole": "Свеча дрогнула, но в комнате по-прежнему было слышно дыхание каждого.",
      "loreGoal": "Середина разжалась. Никто не мог пройти чужими ногами.",
      "loreThreads": "Нить не прибавила кругу силы. Она провела её туда, где одной не хватало.",
      "loreNew": "✧ Новое предание",
      "clearThreads": "Снять нити",
      "beginLesson": "Начать задание",
      "apply": "Пульс",
      "giveSupport": "Дать опору",
      "readyTimed": "Выбери нити и опору, пока идёт отсчёт.",
      "expired": "Время вышло. Сработал твой план.",
      "broke": "Края не хватило: при сжатии все неоплаченные нити распались.",
      "shortReserve": "Нитей больше, чем можно удержать: сними лишнюю до конца отсчёта, иначе связи распадутся.",
      "collapseScene": "Центр смыкается",
      "explosionScene": "Чёрное солнце взрывается",
      "resultExplosion": "Взрыв звезды",
      "resultCollapse": "Коллапс звезды",
      "impact": "Сжатие",
      "selectFirst": "Сначала выбери Дживу",
      "firstNeed": "Этой Дживе не хватает Шакти. Твоя опора восполнит нехватку.",
      "firstSafe": "Эта Джива держится сама. Подумай, какой из двух сейчас нужна опора.",
      "firstWrong": "Опора досталась той, которая удерживалась сама. Красная осталась без помощи и ушла в центр.",
      "firstPick": "В этом уроке нужна только одна опора. Коснись Дживы, которую хочешь поддержать.",
      "firstWin": "Ты выбрала, где опора действительно нужна. Обе Дживы остались снаружи.",
      "profileTitle": "Твоя Джива",
      "namePrompt": "Назвать Дживу",
      "nameLabel": "Имя Дживы",
      "nameSave": "Сохранить имя",
      "unnamed": "Безымянная Джива",
      "identity": "Джива #{id}",
      "rankNumber": "Ранг {n} из 64",
      "rankDetail": "Опыт: {xp}. До «{rank}» ещё {left}.",
      "rankMax": "Опыт: {xp}. Достигнут последний игровой ранг.",
      "rankList": "Все 64 ранга",
      "rankEntry": "{rank} - от {xp} опыта",
      "rankMeaning": "Ранг отмечает опыт игры и не меняет её правила.",
      "rewardRules": "Победа в обычном круге: 7 опыта; если остались все: 8. Поражения опыта не дают. За победу в круге дня: 50 опыта один раз в день. Поражения без дневного опыта; попытки не ограничены, каждое поражение учитывается в мастерстве. Первый успех в каждом уроке даёт 1 ед. опыта.",
      "savedName": "Имя сохранено",
      "localCookie": "Профиль хранится в cookie этого браузера. Он не отправляется в отдельный сервис.",
      "localAndroid": "Профиль хранится во внутренних данных приложения на этом устройстве.",
      "storageFailed": "Сохранить профиль не удалось. Пока опыт доступен только в этой сессии.",
      "dailyOffer": "Круг дня · 50 опыта",
      "dailyUsed": "Круг дня завершён",
      "dailyReady": "Круг дня доступен: одна награда сегодня, 50 опыта.",
      "dailyTomorrow": "Дневной круг уже завершён. Следующий будет завтра.",
      "xpGain": "+{xp} опыта",
      "rankUp": "Новый ранг: {rank}",
      "xpNext": "До следующего ранга: {left} опыта",
      "xpSaving": "Сохраняю опыт…",
      "practiceReward": "Учебный опыт за этот шаг уже получен.",
      "dailyDuplicate": "Дневная награда уже получена.",
      "noDefeatXp": "Поражение: опыт не начислен.",
      "dailyFailed": "Поражение: без дневного опыта. Попробуй круг дня ещё раз; поражение учтено в мастерстве.",
      "dailyRetry": "Повторить круг дня",
      "dailyAward": "Дневной бонус опыта учтён. Следующий круг дня - завтра."
    },
    en: {
      "title": "Black Sun",
      "back": "← Treatise",
      "menu": "Menu",
      "daily": "Daily circle",
      "training": "Restart lessons",
      "new": "Another circle",
      "settings": "Settings",
      "sound": "Sound & music",
      "haptics": "Vibration",
      "codeTitle": "Circle code and sandbox",
      "count": "Jivas",
      "custom": "Build circle",
      "share": "Copy code",
      "load": "Open code",
      "collection": "Accounts",
      "assumptions": "Game numbers and rules are not proofs about the treatise.",
      "lesson5": "You have 40 seconds to decide. Threads persist between turns; used supports burn. Rebuild carefully and leave natural surplus to replenish stock.",
      "cutLocked": "Committed thread burned. No stock refunded.",
      "supportEmpty": "No support in stock. Leave natural surplus unspent.",
      "draftHint": "New thread: cancel to refund",
      "lockedHint": "Committed thread: cutting does not refund",
      "incomeNext": "Restored after the next pulse",
      "resourceBudget": "Still recoverable this circle: {threads} threads, {supports} supports. Storage caps: {threadCap} threads including active links, {supportCap} supports.",
      "incomeSpark": "Unused natural surplus will produce a resource after the pulse",
      "threadTool": "Threads",
      "supportTool": "Support",
      "reserveLabel": "Stock",
      "threadsStock": "Thread stock",
      "supportsStock": "Support stock",
      "threadsOnBoard": "Linked: {n}/{max}",
      "supportsOnTurn": "This pulse: {n}/{max}",
      "stockUsage": "{name}: {stock}. Using {used} of {max}. Stock after pulse: {next}.",
      "helpTitle": "How to play",
      "help": "A thread combines Shakti and Kashaya. New threads cost stock: dashed threads can be canceled with a refund; solid threads have survived a pulse and burn when cut. Support is consumed by the pulse; selections are free to undo beforehand. Unused natural surplus produces support; support bonuses never count as income. A linked group with surplus over two consecutive pulses produces a thread. Income has storage caps and a lifetime circle quota. Sparks and ghost +1 labels preview restoration.",
      "keyboard": "During planning, Space or keys 1-9/0 select support. Shift+Enter on two Jivas ties them; Delete cuts a thread. Tab reaches threads: Enter cuts one. Esc pauses the countdown. If rhythm is enabled, Space during contraction is a tap.",
      "lesson": "Lesson {n} of 5",
      "today": "Daily circle",
      "circle": "Circle",
      "goal1": "Choose who needs support now",
      "goal2": "A strong Jiva can help a weak one",
      "goal3": "Share strength among five Jivas",
      "goal4": "The cost of cutting",
      "goal5": "Keep the circle and its stock alive",
      "intro": "The green Jiva holds itself. The red one lacks Shakti: Kashaya draws it inward. You can support only one. Tap the one that needs help.",
      "demoFall": "Without help, the red Jiva falls inward; the green one holds itself.",
      "demoSave": "The red Jiva needs support. With it, both remain outside.",
      "yourTurn": "Choose one of the two Jivas, then apply the plan. Supporting the one that already holds itself leaves the red one to fall.",
      "lesson2": "One Jiva has +2 to spare; the other is short by -2. Link them: one can cover the other’s shortage.",
      "lesson3": "Link spare strength to shortages. Keep all five Jivas outside.",
      "lesson4": "Tap the red thread between the two Jivas to cut it. Together they lack Shakti: the link will pull both into the center. Alone, the strong Jiva can hold itself. The committed thread burns without a refund. Together, these two Jivas will fall. This lesson needs 2 of 3 outside: losing one can be better than losing both. The circle target determines how many losses are allowed.",
      "cutDone": "The thread burned; stock did not increase. The strong Jiva can now hold itself; the weak one will merge. Two of three remain outside - this lesson’s target.",
      "normal": "Choose links and support before the deadline. Keep useful threads: solid links burn when cut. Sparks preview restored resources.",
      "readyNext": "A new contraction: Kashaya has changed. Rearrange threads and support before the timer ends, or apply your plan early.",
      "groupSpare": "Shakti {s}, Kashaya {p}: {d} remains free. It can support another Jiva.",
      "groupExact": "Shakti {s} against Kashaya {p}. The threads provide enough support for all linked Jivas.",
      "groupShort": "Shakti {s} against Kashaya {p}: short by {d}. Change a thread or select support.",
      "supportChosen": "Support assigned for this pulse. Undo it freely before the pulse.",
      "hintShare": "One side has {s} to spare; the other needs {d}. Link the highlighted Jivas to share strength.",
      "hintLink": "One possible link is highlighted. Drag from one Jiva to the other.",
      "hintCut": "This thread blocks the plan. Tap it to cut it.",
      "hintSelect": "This Jiva needs support at the hit. Tap it, then start the hit.",
      "hintReady": "Threads and support are ready. Start the hit.",
      "noHint": "Retry this lesson: some Jivas are already in the center.",
      "hint": "Show the next step",
      "skip": "Try it now",
      "watch": "Watch example",
      "try": "Your turn",
      "start": "Start hit",
      "check": "Check threads",
      "checkAgain": "Check again",
      "resume": "Resume",
      "pause": "Pause",
      "wait": "Wait",
      "now": "Now!",
      "done": "Tap received",
      "paused": "Paused",
      "waitCue": "The ring is approaching the center. Do not tap yet.",
      "nowCue": "Tap the center now",
      "doneCue": "Support given",
      "earlyShort": "Early",
      "lateShort": "Late",
      "early": "Too early: the hit has not arrived.",
      "late": "Too late: the hit has passed.",
      "tapHelp": "Support arrived on time",
      "good": "Support +{n} Shakti. Resource consumed.",
      "notTapped": "There was no tap.",
      "chooseFirst": "Select a Jiva to support first.",
      "survivalGoal": "Hold the circle until the flash",
      "survivalHelp": "Outside now: {n}; need at least {goal}. After the pulse: {next}.",
      "projection": "→ {n}",
      "forecastHelp": "Forecast assumes selected support +1. With rhythm enabled it depends on your tap.",
      "health": "Falls before merging: {n}",
      "urgentTime": "{n} seconds left",
      "nodeKey": "± is spare strength. ▲ surplus, ▼ deficit, • balanced. Two falls reach the center.",
      "linksName": "Threads",
      "supportName": "Boost",
      "aliveName": "Outside",
      "rescueOpen": "At the center: {n} · Attempt a return",
      "rescueProgress": "Returning: {n} of 2 · Conditions",
      "rescueTitle": "Return from the center",
      "rescueHelp": "For two consecutive turns, build a linked group with a large Shakti surplus and spend {n} supports on it. Its surplus goes toward the return. Missing the condition resets the attempt. All other Jivas still face the ordinary pulse. The returned Jiva keeps one crack.",
      "rescueTarget": "Jiva {n} · surplus needed: {cost}",
      "rescueChosen": "Jiva {n} selected. Consecutive successful turns: {progress} of 2.",
      "rescueUnavailable": "An attempt needs at least two Jivas outside and two remaining turns.",
      "rescueCancel": "Abandon the attempt",
      "rescueClose": "Back to the circle",
      "rescueReturned": "A Jiva returned from the center. One more fall will absorb it again.",
      "canLose": "Can lose:",
      "lossExceeded": "Over the limit:",
      "turnNow": "Turn {n} of {total}",
      "turnDone": "Turns completed: {n} of {total}",
      "turnAfter": "Then remaining: {n}",
      "linksRemaining": "Threads left",
      "supportRemaining": "Supports left",
      "toolUsage": "{name}: {left} available of {max}, {used} used",
      "strength": "Shakti",
      "pull": "Kashaya",
      "center": "Sun",
      "needsTap": "a tap will help",
      "enough": "enough strength",
      "notEnough": "not enough strength",
      "sum": "Shakti {s} · Kashaya {p}",
      "linked": "Dashed thread placed. Cancel it freely before the pulse.",
      "cut": "New thread canceled: stock refunded.",
      "funds": "No threads in stock. Temper a linked group with natural surplus.",
      "limit": "All link slots are occupied. Cut a thread to free a slot.",
      "cycle": "These Jivas are already in one group.",
      "merged": "This Jiva is already in the center.",
      "anchor": "Now Shift+Enter on the second Jiva",
      "success": "It worked",
      "fail": "Try a different plan",
      "collapse": "Collapse",
      "fallen": "The Jiva fell into the center",
      "sumFail": "The group needed more strength",
      "circleWin": "The circle held",
      "circleFail": "The circle did not hold",
      "rhythmFail": "Your tap must meet the hit. Wait for the shrinking ring to reach the large circle and for Now! to appear.",
      "mathFail": "Some Jivas needed more strength: the red group fell towards the center. Rearrange the threads. The hint button can show one next step.",
      "needLink": "Drag from the strong Jiva to the weak one. This lesson has no rhythm task.",
      "needCut": "Tap the red thread once to cut it. This checks the link, not your timing.",
      "lessonWin": "You have tried what this step does. Continue to the next lesson.",
      "nextLesson": "Go to lesson {n}",
      "dailyNext": "Daily circle",
      "retry": "Try again",
      "repeatLesson": "Repeat this lesson",
      "repeatCircle": "Same circle",
      "sceneAll": "Every Jiva stayed outside. The candle bent and stayed alight.",
      "sceneOpen": "The center opened. The passage is open to all; each returns by their own movement.",
      "sceneFew": "The center closed. Before the collapse, {n} Jivas remained outside; at least {goal} were needed.",
      "sceneSealed": "Every Jiva was pulled into the center. The candle went out.",
      "all": "Everyone remained",
      "opened": "Passage opened",
      "one": "One remained",
      "few": "Few remained",
      "sealed": "Collapse",
      "copied": "Code copied",
      "manual": "Code selected for copying",
      "invalid": "Use a code for the new game (6).",
      "empty": "Circles leave accounts here, without scores or rankings.",
      "replay": "Replay circle",
      "ghost": "Without your threads or support",
      "return": "Back to result",
      "close": "Close",
      "bead": "Jiva",
      "roleSiddha": "siddha",
      "roleCloser": "encloser",
      "rhythmOption": "Optional: time a rhythm tap",
      "untimedOption": "No decision timer",
      "yourTurnRhythm": "The Jiva is selected. You enabled rhythm: start the contraction and tap when the center lights up.",
      "normalRhythm": "Each support attempt costs a resource, even on a miss. An accurate tap adds up to +2 Shakti; this bonus cannot generate resources.",
      "supportChosenRhythm": "Jiva selected for a boost. After planning, a rhythm tap gives +1 or +2 Shakti.",
      "supportFull": "All support slots are used. Deselect one to support another.",
      "linksLeft": "More threads available: {n}",
      "supportsLeft": "More Jivas you can support: {n}",
      "planTime": "{n}",
      "noDeadline": "No countdown",
      "begin": "Begin",
      "perfect": "Perfect",
      "challengeSummary": "1–{range} · {time}s · {beats} pulses",
      "challengePractice": "Practice circle",
      "emblem": "Rank emblem",
      "practiceShort": "Practice",
      "dailyRun": "Daily circle - consecutive days: {n}",
      "distinctions": "Circle distinctions",
      "whole": "Everyone held",
      "goal": "Goal held",
      "threads": "Threads supported",
      "loreWhole": "The candle trembled, but each person’s breathing could still be heard in the room.",
      "loreGoal": "The center opened. No one could walk through on another’s feet.",
      "loreThreads": "The thread added no strength to the circle. It carried strength where one alone had too little.",
      "loreNew": "✧ New account",
      "clearThreads": "Remove threads",
      "beginLesson": "Begin lesson",
      "apply": "Pulse",
      "giveSupport": "Give support",
      "readyTimed": "Choose threads and support before time runs out.",
      "expired": "Time ran out. Your current plan took effect.",
      "broke": "The network exceeded the available thread capacity and broke at the contraction.",
      "shortReserve": "Too many threads to maintain: cut one before the deadline or the network will break.",
      "collapseScene": "The center closes",
      "explosionScene": "The black sun explodes",
      "resultExplosion": "Stellar explosion",
      "resultCollapse": "Stellar collapse",
      "impact": "Contraction",
      "selectFirst": "Choose a Jiva first",
      "firstNeed": "This Jiva lacks Shakti. Your support will cover the shortage.",
      "firstSafe": "This Jiva holds itself. Consider which of the two needs support now.",
      "firstWrong": "Support went to the Jiva that could hold itself. The red one received no help and fell inward.",
      "firstPick": "This lesson needs one support choice, not a thread. Tap the Jiva you want to help.",
      "firstWin": "You chose where support was needed. Both Jivas stayed outside.",
      "profileTitle": "Your Jiva",
      "namePrompt": "Name your Jiva",
      "nameLabel": "Jiva name",
      "nameSave": "Save name",
      "unnamed": "Unnamed Jiva",
      "identity": "Jiva #{id}",
      "rankNumber": "Rank {n} of 64",
      "rankDetail": "Experience: {xp}. {left} until {rank}.",
      "rankMax": "Experience: {xp}. You have reached the last game rank.",
      "rankList": "All 64 ranks",
      "rankEntry": "{rank} - from {xp} experience",
      "rankMeaning": "Rank records game experience and does not change the rules.",
      "rewardRules": "Winning a standard circle gives 7 experience, or 8 if everyone stays outside. Defeats give no experience. Winning the daily circle gives 50 XP once a day. Losses give no daily XP; retries are unlimited and each defeat counts toward mastery. Your first success in each lesson gives 1.",
      "savedName": "Name saved",
      "localCookie": "Your profile is stored in this browser’s cookie. It is not sent to a separate service.",
      "localAndroid": "Your profile is stored in this app’s private data on this device.",
      "storageFailed": "The profile could not be saved. Experience is available only for this session.",
      "dailyOffer": "Daily circle · 50 experience",
      "dailyUsed": "Daily circle completed",
      "dailyReady": "Daily circle available: one reward today, 50 experience.",
      "dailyTomorrow": "Today’s circle is complete. The next one arrives tomorrow.",
      "xpGain": "+{xp} experience",
      "rankUp": "New rank: {rank}",
      "xpNext": "Next rank in {left} experience",
      "xpSaving": "Saving experience…",
      "practiceReward": "This lesson’s experience has already been awarded.",
      "dailyDuplicate": "Today’s reward has already been claimed.",
      "noDefeatXp": "Defeat: no experience awarded.",
      "dailyFailed": "Defeat: no daily XP. Try this circle again; the loss counts toward mastery.",
      "dailyRetry": "Retry daily circle",
      "dailyAward": "Daily experience bonus applied. The next daily circle arrives tomorrow."
    }
  };
  let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ru';
  const t = (key, data = {}) => (words[lang][key] || key).replace(/\{(\w+)\}/g, (_, k) => String(data[k] ?? ''));
  let saved;
  try { saved = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem('iqj-sun-tap-v4')) || {}; } catch { saved = {}; }
  if (typeof saved !== 'object' || Array.isArray(saved)) saved = {};
  for (const key of ['lesson','played','wins']) saved[key] = Number.isInteger(saved[key]) ? Math.max(0,saved[key]) : 0;
  if(saved.economyTutorial===1)saved.lesson=saved.lesson>=6?5:Math.min(saved.lesson,4);
  saved.lesson = Math.min(M.LESSONS,saved.lesson);
  saved.economyTutorial=2;
  saved.endings = Array.isArray(saved.endings) ? saved.endings.filter(k => ['all','opened','few','one','sealed'].includes(k)) : [];
  saved.badges=Array.isArray(saved.badges)?saved.badges.filter(k=>['whole','goal','threads'].includes(k)):[];
  let newLore=[],perfectChain=0;
  const profileStore=P.browserStore();
  const options = { rhythm:saved.rhythm === true, untimed:saved.untimed === true,...SunAudio.defaults(saved,profileStore.kind==='android') };
  const music=SunAudio.background($('game-music'));let musicUnlocked=false,musicFocused=true;
  let player=profileStore.read(),lastReward=null,roundID='',pendingAwards=new Map();
  let ratedRound=false,awardSettlement=Promise.resolve();
  let decisionLeft=0, scene=null, sceneElapsed=0, lastExpired=false;
  let state, cfg, ghost, mode, phase = 'plan', resumePhase = 'plan', finished = false, viewing = false;
  let selected = new Set(), pointers = new Map(), rhythmPointers = new Set(), anchor = null, snapshots = [], ghosts = [];
  let elapsed = 0, due = 0, last = 0, accumulator = 0, frame = 0, attempted = false, tapScore = 0, tapOffset = null;
  let demoRound = 0, needsDemo = false, demoGlow = false, demoFall = false, hint = null, focusGroup = null, notice = '', noticeArgs = {}, threadStamp = '', audio;
  const svg = (name, attrs = {}) => { const el = document.createElementNS('http://www.w3.org/2000/svg',name); for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v); return el; };
  const timed = () => phase === 'rhythm' || phase === 'demo';
  const decisionLimit = () => options.untimed ? 0 : M.decisionSeconds(cfg);
  const clocked = () => timed() || phase==='plan' && decisionLimit()>0 || phase==='impact' || phase==='outcome';
  const mathLesson = () => cfg.lesson >= 2 && cfg.lesson <= 4;
  const fallenRadius = () => cfg.count>10?.86:.64;
  const orbit = () => cfg.lesson>0&&cfg.lesson<5 ? 235 : 220;
  const shown = () => finished && viewing ? ($('ghost').checked ? ghosts : snapshots)[Number($('rewind').value)] || state : state;
  function store() { try { localStorage.setItem(KEY,JSON.stringify({...saved,...options})); } catch {} }
  store();
  function syncMusic(retry=false){
    music.sync(musicFocused&&musicUnlocked&&options.sound&&cfg&&!cfg.lesson&&phase!=='ready'&&phase!=='paused'&&!document.hidden&&!$('menu').open&&!$('profile-dialog').open&&!$('rescue-dialog').open,retry);
  }
  function say(key,args={}) { notice = key; noticeArgs = args; }
  function point(n) {
    const needy=M.loads(state).findIndex((load,i)=>load>state.nodes[i].strength);
    const radius = (phase === 'demo' || phase === 'paused' && resumePhase === 'demo') && cfg.lesson === 1 && demoFall && n.id===needy ? .23 : n.merged ? .23 : n.falls ? fallenRadius() : 1;
    return { x:300+Math.cos(n.angle)*orbit()*radius, y:300+Math.sin(n.angle)*orbit()*radius };
  }
  function plannedBoost() {
    if (mathLesson() || finished) return {};
    if(phase==='demo')return demoRound===1?{[Math.max(0,M.loads(state).findIndex((n,i)=>n>state.nodes[i].strength))]:1}:{};
    const score = phase === 'rhythm' && attempted ? tapScore : 1;
    return Object.fromEntries([...selected].filter(id=>!state.nodes[id].merged).map(id=>[id,score]));
  }
  function localize() {
    document.documentElement.lang = lang; document.title = t('title');
    const map = {back:'back','menu-toggle':'menu','menu-title':'menu',daily:'daily',training:'training',new:'new','settings-title':'settings','rhythm-label':'rhythmOption','untimed-label':'untimedOption','sound-label':'sound','haptics-label':'haptics','code-title':'codeTitle','count-label':'count',custom:'custom',share:'share',load:'load','collection-title':'collection',assumptions:'assumptions','help-title':'helpTitle',help:'help','keyboard-help':'keyboard','replay-title':'replay','ghost-label':'ghost'};
    for (const [id,key] of Object.entries(map)) text($(id),t(key));
    text($('help'),t('help')+' '+t('nodeKey'));
    $('back').href = lang === 'en' ? 'index.en.html' : 'index.html';
    $('language').textContent = lang === 'en' ? 'Русский' : 'English';
    $('menu-close').setAttribute('aria-label',t('close'));
    $('rhythm-option').checked=options.rhythm;
    for(const id of ['untimed','sound','haptics'])$(id).checked=options[id];
    paintCollection();threadStamp = ''; render();renderProfile(false);
  }
  function paintCollection() {
    $('collection').replaceChildren();
    if(!saved.endings.length&&!saved.badges.length)$('collection').textContent=t('empty');
    for(const key of saved.endings){const p=document.createElement('p');p.textContent=t(key);$('collection').append(p);}
    for(const key of saved.badges){const p=document.createElement('p');p.className='lore-entry';
      const title=document.createElement('strong');title.textContent='✧ '+t(key);p.append(title,document.createElement('br'),document.createTextNode(t('lore'+key[0].toUpperCase()+key.slice(1))));$('collection').append(p);
    }
  }
  function dailyLocked() {
    const today=P.day();
    return !P.dailyAvailable(player,today)||[...pendingAwards.values()].some(r=>r.daily&&r.day>=today);
  }
  function renderProfile(expanded=false) {
    const r=P.rank(player.xp,lang);W.rank(r.index);
    text($('profile-name'),player.name||t('namePrompt'));
    text($('profile-rank'),r.title);
    const emblem=C.emblem(player.skill);
    for(const id of ['profile-emblem','rank-emblem'])if($(id).getAttribute('src')!==emblem)$(id).setAttribute('src',emblem);
    $('profile-emblem').alt=t('emblem');
    const run=P.dailyStreak(player,P.day());
    $('daily-series').hidden=!run;text($('daily-series'),t('dailyRun',{n:run}));
    $('profile-open').style.setProperty('--jiva-hue',String(parseInt(player.id.slice(0,6),16)%360));
    $('profile-xp').firstElementChild.style.transform='scaleX('+r.progress+')';
    $('profile-open').setAttribute('aria-label',(player.name||t('unnamed'))+', '+t('rankNumber',{n:r.number})+', '+r.title+(run?', '+t('dailyRun',{n:run}):''));
    $('daily').disabled=dailyLocked();text($('daily'),t(dailyLocked()?'dailyUsed':'dailyOffer'));
    if(!expanded&&!$('profile-dialog').open)return;
    text($('profile-title'),t('profileTitle'));text($('profile-identity'),t('identity',{id:player.id.slice(0,6).toUpperCase()}));
    text($('rank-name'),t('rankNumber',{n:r.number})+' · '+r.title);
    $('rank-progress').value=r.progress;$('rank-progress').setAttribute('aria-label',t('rankNumber',{n:r.number}));
    text($('rank-detail'),r.next===null?t('rankMax',{xp:player.xp}):t('rankDetail',{xp:player.xp,rank:P.rank(r.next,lang).title,left:r.next-player.xp}));
    text($('name-label'),t('nameLabel'));text($('name-save'),t('nameSave'));
    if(expanded)$('jiva-name').value=player.name;
    text($('reward-rules'),t('rewardRules')+' '+t('rankMeaning'));
    text($('daily-status'),t(dailyLocked()?'dailyTomorrow':'dailyReady')+(run?' · '+t('dailyRun',{n:run}):''));
    text($('profile-storage'),t(profileStore.persistent()?profileStore.kind==='android'?'localAndroid':'localCookie':'storageFailed'));
    text($('ranks-label'),t('rankList'));$('rank-list').replaceChildren();
    for(let i=0;i<P.RANKS;i++){
      const item=document.createElement('li'),rank=P.rank(P.threshold(i),lang);
      item.textContent=t('rankEntry',{rank:rank.title,xp:P.threshold(i)});
      item.className=i===r.index?'current':i<r.index?'reached':'locked';$('rank-list').append(item);
    }
    $('profile-close').setAttribute('aria-label',t('close'));
  }
  function awardRound() {
    const id=roundID;
    const metadata={id,lesson:cfg.lesson,beats:cfg.beats,count:cfg.count,success:success(),all:M.survivors(state)===cfg.count,daily:mode==='daily'&&cfg.lesson===0&&cfg.count===8&&cfg.beats===6,day:mode==='daily'?cfg.seed.slice(6):'',rated:ratedRound&&!options.untimed,level:cfg.challenge?.level||1};
    pendingAwards.set(id,metadata);renderProfile(false);
    awardSettlement=profileStore.award(metadata).then(receipt=>{
      pendingAwards.delete(id);player=receipt.profile;
      if(roundID===id)lastReward=receipt;
      renderProfile(false);if(finished)renderEnding();
    }).catch(()=>{
      pendingAwards.delete(id);if(roundID===id)lastReward={xp:0,reason:'storage-failed',rankUp:false};
      renderProfile(false);if(finished)renderEnding();
    });
  }
  function renderReward() {
    if(pendingAwards.has(roundID)){text($('reward'),t('xpSaving'));return;}
    if(!lastReward){text($('reward'),'');return;}
    const r=P.rank(player.xp,lang);W.rank(r.index);
    const parts=[];
    if(lastReward.xp>0){parts.push(t('xpGain',{xp:lastReward.xp}));if(lastReward.rankUp)parts.push(t('rankUp',{rank:r.title}));else if(r.next!==null)parts.push(t('xpNext',{left:r.next-player.xp}));}
    else if(lastReward.reason==='defeat')parts.push(t('noDefeatXp'));
    else if(lastReward.reason==='daily-failed')parts.push(t('dailyFailed'));
    else if(lastReward.reason==='daily-used')parts.push(t('dailyDuplicate'));
    else if(lastReward.reason==='storage-failed')parts.push(t('storageFailed'));
    else if(cfg.lesson)parts.push(t(success()?'practiceReward':'noDefeatXp'));
    if(lastReward.reason==='daily')parts.push(t('dailyAward'));
    if(!cfg.lesson&&!ratedRound&&mode!=='daily')parts.push(t('challengePractice'));
    text($('reward'),parts.join(' · '));
  }
  function openProfile() {
    pause();player=profileStore.read();renderProfile(true);$('profile-status').textContent='';$('profile-dialog').showModal();syncMusic();
  }
  $('profile-open').onclick=openProfile;
  $('profile-close').onclick=()=>{$('profile-dialog').close();syncMusic(true);};
  $('profile-form').onsubmit=async e=>{
    e.preventDefault();
    const result=await profileStore.rename($('jiva-name').value);player=result.profile;renderProfile(true);
    text($('profile-status'),t(profileStore.persistent()?'savedName':'storageFailed'));
  };
  function fresh(input,kind='daily',rated=false) {
    cancelAnimationFrame(frame); cfg = M.validate(input); state = M.create(cfg); ghost = M.create(cfg); mode = kind;
    musicUnlocked=false;music.sync(false);
    ratedRound=rated&&!options.untimed;
    roundID=P.id();lastReward=null;newLore=[];perfectChain=0;
    phase = M.decisionSeconds(cfg)>0 ? 'ready' : 'plan'; finished = viewing = false;
    decisionLeft=decisionLimit();scene=null;sceneElapsed=0;lastExpired=false;$('scene').hidden=true; pointers.clear(); rhythmPointers.clear(); anchor = null; hint = null; focusGroup = null; notice = '';
    selected = new Set(cfg.lesson===4?[2]:[]);
    elapsed = last = accumulator = 0; attempted = false; tapScore = 0; tapOffset = null;
    needsDemo = false; demoGlow = demoFall = false;
    snapshots = [M.clone(state)]; ghosts = [M.clone(ghost)];
    $('ending').hidden = true; $('replay-menu').hidden = true; $('ghost').checked = false;
    $('arena').classList.remove('scene-active','scene-collapse','scene-explosion','scene-impact'); $('arena').classList.toggle('intro-bead',cfg.lesson === 1);
    $('drag-line').setAttribute('hidden',''); buildBeads(); localize(); schedule();
  }
  function daily() {
    player=profileStore.read();
    if(dailyLocked()){say('dailyTomorrow');render();return;}
    fresh(M.config('daily:'+M.dateSeed()),'daily');
  }
  const tutorial = n => fresh(M.config('lesson:'+n,n),'lesson');
  const seed = () => globalThis.crypto?.randomUUID?.() || String(Date.now());
  const newCircle = () => {
    const startNext=()=>{player=profileStore.read();fresh(C.generate(seed(),player.skill.level),'free',true);};
    // Keep ordinary navigation synchronous; only pending storage needs a wait.
    if(pendingAwards.size)return awardSettlement.then(startNext);
    startNext();
  };
  function buildBeads() {
    $('beads').replaceChildren();
    for (const n of state.nodes) {
      const b = document.createElement('button'); b.type='button'; b.className='bead'; b.dataset.id=n.id;
      for (const name of ['orb-core','need-shell','strength','pull','bonus','falls','seed']) {
        const span=document.createElement('span');span.className=name;
        if(['orb-core','need-shell'].includes(name))span.setAttribute('aria-hidden','true');
        if(name==='pull'){const arrow=document.createElement('span');arrow.className='pull-arrow';arrow.textContent='↓';const demand=document.createElement('span');demand.className='demand';span.append(arrow,demand);}
        b.append(span);
      }
      b.addEventListener('pointerdown',e=>down(e,n.id)); b.addEventListener('pointermove',move); b.addEventListener('pointerup',up);
      b.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);$('drag-line').setAttribute('hidden','');for(const b of $('beads').children)b.classList.remove('target');});
      b.addEventListener('lostpointercapture',e=>pointers.delete(e.pointerId));
      b.addEventListener('click',e=>{if(e.detail===0&&phase==='plan')choose(n.id);});
      b.addEventListener('keydown',e=>{
        if(e.shiftKey&&e.key==='Enter'){e.preventDefault();keyboardLink(n.id);}
        else if(e.key===' '){e.preventDefault();if(!e.repeat){if(phase==='rhythm')rhythmTap();else if(phase==='plan')choose(n.id);}}
        else if(['Delete','Backspace'].includes(e.key)){e.preventDefault();const pair=state.links.find(([a,c])=>a===n.id||c===n.id);if(pair)link(...pair);}
      });
      $('beads').append(b);
    }
  }
  function choose(id) {
    if(phase!=='plan'||finished||state.nodes[id].merged)return;
    focusGroup=id;
    if(mathLesson()){describeGroup(id);render();return;}
    if(cfg.lesson===1)selected=selected.has(id)?new Set():new Set([id]);
    else if(selected.has(id))selected.delete(id);else{if(selected.size>=M.supportLimit(state)){say(state.resources.supports?'supportFull':'supportEmpty');render();return;}selected.add(id);}
    hint=null;
    if(cfg.lesson===1)say(M.loads(state)[id]>state.nodes[id].strength?'firstNeed':'firstSafe');
    else say(options.rhythm?'supportChosenRhythm':'supportChosen');render();
  }
  function keyboardLink(id) {
    if(phase!=='plan'||finished)return;
    if(anchor===null){anchor=id;say('anchor');}else{const from=anchor;anchor=null;if(from!==id)link(from,id);}
    render();
  }
  function nodeAt(e) {
    const r=$('arena').getBoundingClientRect(),x=(e.clientX-r.left)/r.width*600,y=(e.clientY-r.top)/r.height*600;
    let id=-1,distance=27*600/r.width;
    for(const n of state.nodes){const p=point(n),d=Math.hypot(p.x-x,p.y-y);if(d<distance){distance=d;id=n.id;}}
    return id;
  }
  function down(e,node) {
    if(phase==='rhythm'){e.preventDefault();rhythmTap();return;}
    if(phase!=='plan'||finished||e.button!==0||state.nodes[node].merged)return;
    e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{node,x:e.clientX,y:e.clientY,moved:false});
  }
  function move(e) {
    const p=pointers.get(e.pointerId);if(!p||phase!=='plan')return;
    if(Math.hypot(p.x-e.clientX,p.y-e.clientY)>12)p.moved=true;
    if(p.moved){
      const a=point(state.nodes[p.node]),r=$('arena').getBoundingClientRect(),line=$('drag-line'),target=nodeAt(e);
      const valid=target>=0&&target!==p.node&&!state.nodes[target].merged;
      for(const b of $('beads').children)b.classList.toggle('target',valid&&Number(b.dataset.id)===target);
      const end=valid?point(state.nodes[target]):{x:(e.clientX-r.left)/r.width*600,y:(e.clientY-r.top)/r.height*600};
      line.removeAttribute('hidden');line.setAttribute('d',W.strand(a,end));
    }
  }
  function up(e) {
    const p=pointers.get(e.pointerId);if(!p)return;
    pointers.delete(e.pointerId);$('drag-line').setAttribute('hidden','');for(const b of $('beads').children)b.classList.remove('target');
    if(phase!=='plan')return;
    if(p.moved){const target=nodeAt(e);if(target>=0&&target!==p.node)link(p.node,target);}else choose(p.node);
  }
  function link(a,b) {
    if(phase!=='plan'||finished)return;
    if(cfg.lesson===1){say('firstPick');render();return;}
    const result=M.toggle(state,a,b);state=result.state;hint=null;focusGroup=a;
    say({linked:'linked',cut:'cut',cutLocked:'cutLocked',cost:state.links.length>=M.linkLimit(state)?'limit':'funds',cycle:'cycle',merged:'merged',invalid:'cycle'}[result.event]);
    if(result.event==='linked'&&mathLesson())describeGroup(a);
    W.feedback(result.event==='linked'?'linked':['cut','cutLocked'].includes(result.event)?'cut':'invalid',point(state.nodes[a]),point(state.nodes[b]));
    render();
  }
  function describeGroup(id) {
    const g=M.preview(state).find(g=>g.ids.includes(id));
    if(!g)return;
    const d=g.strength-g.demand;
    say(d>0?'groupSpare':d===0?'groupExact':'groupShort',{s:g.strength,p:g.demand,d:Math.abs(d)});
  }
  $('arena').addEventListener('pointerdown',e=>{if(phase==='rhythm')rhythmPointers.add(e.pointerId);},{capture:true});
  $('arena').addEventListener('pointerdown',e=>{if(phase==='rhythm'&&!e.target.closest('#play,.bead,#pause')){e.preventDefault();rhythmTap();}});
  $('arena').addEventListener('pointerup',e=>{
    if(rhythmPointers.delete(e.pointerId))return;
    if(phase!=='plan'||finished||e.target.closest('.bead,#play,#pause,.ending'))return;
    const r=$('arena').getBoundingClientRect(),x=(e.clientX-r.left)/r.width*600,y=(e.clientY-r.top)/r.height*600;
    let best=16*600/r.width,found;
    for(const pair of state.links){const a=point(state.nodes[pair[0]]),b=point(state.nodes[pair[1]]),dx=b.x-a.x,dy=b.y-a.y;const u=M.clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1),d=Math.hypot(x-a.x-u*dx,y-a.y-u*dy);if(d<best){best=d;found=pair;}}
    if(found)link(...found);
  });
  function giveHint() {
    if(phase==='demo'){endDemo();return;}
    if(cfg.lesson===1&&phase==='plan'){elapsed=last=accumulator=0;phase='demo';demoRound=0;due=2.4;demoGlow=demoFall=false;schedule();render();return;}
    if(phase!=='plan'||finished)return;
    const plan=M.teachingPlan(state);if(!plan){hint=null;say('noHint');render();return;}
    const extra=state.links.find(([a,b])=>!plan.links.some(([x,y])=>x===a&&y===b||x===b&&y===a));
    const missing=plan.links.find(([a,b])=>!M.connected(state,a,b));
    if(extra){hint={action:'cut',pair:extra};say('hintCut');}
    else if(missing){
      hint={action:'link',pair:missing};
      const groups=M.preview(state),a=groups.find(g=>g.ids.includes(missing[0])),b=groups.find(g=>g.ids.includes(missing[1]));
      const spare=Math.max(a.strength-a.demand,b.strength-b.demand),need=Math.max(a.demand-a.strength,b.demand-b.strength);
      say(spare>0&&need>0?'hintShare':'hintLink',{s:spare,d:need});
    }
    else if(plan.support!==null&&!selected.has(plan.support)){hint={action:'select',node:plan.support};say('hintSelect');}
    else{hint={action:'start'};say('hintReady');}
    render();schedule(false);
  }
  function coaching() {
    if(phase==='demo')return t(demoRound===0?'demoFall':'demoSave');
    if(phase==='ready')return t('readyTimed');
    if(cfg.lesson===1)return t(notice==='firstNeed'||notice==='firstSafe'||notice==='firstPick'?notice:'intro');
    if(hint||notice==='groupSpare'||notice==='groupExact'||notice==='groupShort')return t(notice,noticeArgs);
    if(cfg.lesson===4&&state.cut)return t('cutDone');
    if(cfg.lesson)return t('lesson'+cfg.lesson);
    return t(options.rhythm?'normalRhythm':'nodeKey');
  }
  function paintThreads(s,base,potential) {
    const stamp=s.nodes.map(n=>n.falls+':'+n.merged).join(',')+'|'+s.links.map(p=>p.join(':')+':'+M.isLocked(s,...p)).join(',');
    if(stamp!==threadStamp){
      threadStamp=stamp;$('threads').replaceChildren();
      for(const[a,b]of s.links){const x=point(s.nodes[a]),y=point(s.nodes[b]),g=svg('g',{tabindex:0,role:'button','data-link':a+':'+b,'aria-label':t(M.isLocked(s,a,b)?'lockedHint':'draftHint')+' '+(a+1)+' / '+(b+1)});const d=W.strand(x,y),title=svg('title');title.textContent=g.getAttribute('aria-label');g.append(title,...['bloom','line','flow','hit'].map(name=>svg('path',{d,class:name})));g.addEventListener('keydown',e=>{if([' ','Enter','Delete'].includes(e.key)){e.preventDefault();link(a,b);}});$('threads').append(g);}
    }
    for(const el of $('threads').children){const id=Number(el.dataset.link.split(':')[0]),group=potential.find(g=>g.ids.includes(id));
      el.style.setProperty('--flow-gap',String(Math.max(20,50-(group?.strength||0)*2)));
      el.style.setProperty('--strand-tint','hsl('+((Math.min(...(group?.ids||[id]))*43+155)%360)+' 50% 76%)');el.setAttribute('class',(base.find(g=>g.ids.includes(id))?.safe?'safe':potential.find(g=>g.ids.includes(id))?.safe?'supported':'danger')+' '+(M.isLocked(s,...el.dataset.link.split(':').map(Number))?'locked':'draft'));}
  }
  // Remaining falls use a bounded pip track; resource stocks use explicit numbers.
  function paintPips(el,count,filled) {
    while(el.children.length<count)el.append(document.createElement('i'));
    while(el.children.length>count)el.lastElementChild.remove();
    for(let i=0;i<count;i++)el.children[i].className=i<filled?'filled':'';
  }
  function paintHud(s,forecast) {
    const alive=M.survivors(s),after=M.survivors(forecast),goal=M.goal(cfg);
    $('hud').hidden=cfg.lesson>0;$('remaining').hidden=cfg.lesson>0;
    text($('survival-label'),t('aliveName'));text($('survival-value'),String(alive));
    text($('loss-label'),t(alive>=goal?'canLose':'lossExceeded'));text($('loss-value'),String(Math.abs(alive-goal)));
    $('remaining').classList.toggle('over-budget',alive<goal);
    $('remaining').setAttribute('aria-label',t('survivalHelp',{n:alive,goal,next:after}));
    $('remaining').title=t('forecastHelp');$('remaining').classList.toggle('at-risk',after<goal);
    const income=finished?{threads:0,supports:0}:forecast.record.at(-1).income;
    $('link-limit').hidden=cfg.lesson===1;$('support-limit').hidden=mathLesson();
    for(const [id,key,stock,used,max]of [
      ['link-limit','threadsStock',s.resources.threads,s.links.length,M.linkLimit(s)],
      ['support-limit','supportsStock',Math.max(0,s.resources.supports-selected.size),selected.size,M.supportSlots(s)]]){
      const el=$(id),resource=id==='link-limit'?'threads':'supports',gain=income[resource]||0;
      text(el.querySelector('.tool-label'),t(id==='link-limit'?'threadTool':'supportTool'));
      text(el.querySelector('.reserve-label'),t('reserveLabel'));
      text(el.querySelector('.tool-available'),String(stock));
      text(el.querySelector('.tool-count'),used+'/'+max);
      el.classList.toggle('capacity-full',used>=max);el.classList.toggle('stock-empty',stock===0);
      const slots=el.querySelector('.tool-slots');
      while(slots.children.length<max)slots.append(document.createElement('i'));
      while(slots.children.length>max)slots.lastElementChild.remove();
      for(let i=0;i<max;i++){
        const occupied=i<used,locked=resource==='threads'&&occupied&&M.isLocked(s,...s.links[i]);
        slots.children[i].className=occupied?'occupied '+(locked?'committed':'draft'):'';
      }
      const growth=el.querySelector('.tool-growth');growth.hidden=!gain;text(growth,'+'+gain);growth.title=t('incomeNext');
      el.setAttribute('aria-label',t('stockUsage',{name:t(key),stock,used,max,next:forecast.resources[resource]}));
      el.title=el.getAttribute('aria-label');
    }
    const budget=M.economy(s.cfg);
    text($('resource-budget'),t('resourceBudget',{threads:budget.threadQuota-s.resources.earnedThreads,supports:budget.supportQuota-s.resources.earnedSupports,threadCap:budget.threadCap,supportCap:budget.supportCap}));
    const resolved=finished||phase==='impact'||phase==='outcome';
    const turn=resolved?s.beat:Math.min(cfg.beats,s.beat+1);
    text($('turn-value'),t(resolved?'turnDone':'turnNow',{n:turn,total:cfg.beats}));
    text($('turn-left'),resolved?'':t('turnAfter',{n:Math.max(0,cfg.beats-turn)}));
    $('turn-status').hidden=cfg.lesson>0;
    const lost=s.nodes.filter(n=>n.merged).length;
    $('rescue-open').hidden=!!cfg.lesson||!lost||finished;
    text($('rescue-open'),s.returning?t('rescueProgress',{n:s.returning.progress}):t('rescueOpen',{n:lost}));
    $('rescue-open').disabled=phase==='impact'||phase==='outcome';
  }
  function render() {
    if(!state)return;
    document.querySelector('main').classList.toggle('tutorial',!!cfg.lesson);
    $('arena').classList.add('playing-circle');
    if($('arena').dataset.phase!==phase)$('arena').dataset.phase=phase;
    const s=shown(),base=M.preview(s),boost=plannedBoost(),loads=M.loads(s);
    const forecast=finished?s:M.expire(s,boost),potential=finished?base:forecast.record.at(-1).groups;
    const income=finished?{threadSources:[],supportSources:[]}:forecast.record.at(-1).income;
    text($('goal'),cfg.lesson?t('goal'+cfg.lesson):t('survivalGoal'));
    text($('coach'),coaching());text($('round-name'),cfg.lesson?t('lesson',{n:cfg.lesson}):mode==='daily'?t('today')+' '+cfg.seed.replace(/^daily:/,''):!ratedRound?t('practiceShort'):t('circle'));
    paintHud(s,forecast);W.progress(s.beat,cfg.beats);$('web').querySelector('.rim').setAttribute('r',orbit());
    paintDeadline();
    const p=cfg.challenge;
    text($('challenge-summary'),p?t('challengeSummary',{range:p.range,time:p.seconds,beats:cfg.beats}):'');
    $('challenge-summary').title=p?t('supportsLeft',{n:p.supports})+' · '+t('linksLeft',{n:p.links}):'';
    $('menu-toggle').disabled=phase==='outcome';$('profile-open').disabled=phase==='outcome';

    for(const n of s.nodes){
      const b=$('beads').children[n.id],p=point(n),g=base.find(g=>g.ids.includes(n.id)),would=potential.find(g=>g.ids.includes(n.id));
      b.style.setProperty('--presence',String(.85+Math.min(3,n.strength)*.12));
      b.style.setProperty('--orb-size',(44+Math.min(3,n.strength)*4)+'px');
      b.style.setProperty('--group-hue',String((Math.min(...(would?.ids||[n.id]))*43+155)%360));
      b.style.setProperty('--supply-angle',(Math.min(1,(n.strength+(boost[n.id]||0))/Math.max(1,loads[n.id]))*360)+'deg');
      b.style.setProperty('--orb-delay',(-n.id*.7)+'s');
      b.style.setProperty('--bonus-x',(-Math.cos(n.angle)*18-Math.sin(n.angle)*30)+'px');
      b.style.setProperty('--bonus-y',(-Math.sin(n.angle)*18+Math.cos(n.angle)*30)+'px');
      b.style.left=p.x/6+'%';b.style.top=p.y/6+'%';b.style.setProperty('--ring',(2+n.strength)+'px');b.style.setProperty('--toward-x','calc('+((n.falls?1:-1)*Math.cos(n.angle)).toFixed(6)+' * var(--delta-distance,57px) - '+Math.sin(n.angle).toFixed(6)+' * var(--delta-tangent,0px))');b.style.setProperty('--toward-y','calc('+((n.falls?1:-1)*Math.sin(n.angle)).toFixed(6)+' * var(--delta-distance,57px) + '+Math.cos(n.angle).toFixed(6)+' * var(--delta-tangent,0px))');b.style.setProperty('--arrow',(n.angle+Math.PI/2)+'rad');
      const marked=hint&&(hint.pair?.includes(n.id)||hint.node===n.id);
      const grows=income.threadSources.includes(n.id)||income.supportSources.includes(n.id);
      const seed=b.querySelector('.seed');seed.hidden=!grows;text(seed,'✧');seed.title=t('incomeSpark');
      b.disabled=n.merged;
      b.className='bead'+(n.merged?' merged':'')+(!g?.safe&&!n.merged?would?.safe?' supported':' danger':'')+(!mathLesson()&&selected.has(n.id)?' selected':'')+(anchor===n.id?' anchor':'')+(marked?' hint':'');
      text(b.querySelector('.strength'),String(n.strength));const spare=n.strength+(boost[n.id]||0)-loads[n.id],symbol=spare>0?'▲':spare<0?'▼':'•';
      text(b.querySelector('.demand'),symbol+' '+(spare>0?'+':'')+spare);
      const help=boost[n.id]||0;
      text(b.querySelector('.bonus'),help?'+'+help:'');
      const lives=Math.max(0,(cfg.lesson===1?1:M.RULES.falls)-n.falls);
      paintPips(b.querySelector('.falls'),cfg.lesson===1?1:M.RULES.falls,lives);
      b.querySelector('.falls').title=t('health',{n:lives});
      b.classList.toggle('generating',grows);
      b.classList.toggle('unsafe',!would?.safe&&!n.merged);
      b.classList.toggle('returned',phase==='impact'&&s.record.at(-1)?.rescued===n.id);
      b.dataset.falls=n.falls;
      const label=cfg.lesson===1?t('bead'):t('bead')+' '+(n.id+1)+', '+t('strength')+' '+n.strength+', '+t('pull')+'\n'+loads[n.id];if(b.getAttribute('aria-label')!==label)b.setAttribute('aria-label',label);b.title=label+', '+t('health',{n:Math.max(0,(cfg.lesson===1?1:M.RULES.falls)-n.falls)});b.setAttribute('aria-label',b.title);
    }
    paintThreads(s,base,potential);$('sums').replaceChildren();const positions=[];
    for(const g of potential.filter(g=>cfg.lesson&&g.ids.length>1)){
      let x=0,y=0;for(const id of g.ids){const p=point(s.nodes[id]);x+=p.x/g.ids.length;y+=p.y/g.ids.length;}
      if(Math.hypot(x-300,y-300)<155){const a=s.nodes[g.ids[0]].angle;x=300+Math.cos(a)*155;y=300+Math.sin(a)*155;}
      for(const p of positions)if(Math.hypot(x-p.x,y-p.y)<90){x=M.clamp(x+55,60,540);y=M.clamp(y+50,80,520);}positions.push({x,y});
      const would=potential.find(p=>p.ids.includes(g.ids[0])),badge=document.createElement('span');badge.className='sum'+(g.safe?'':would?.safe?' supported':' danger');
      badge.dataset.strength=g.strength;badge.dataset.demand=g.demand;badge.textContent=g.strength+' '+(g.safe?'≥':'<')+' '+g.demand+' '+(g.safe?'✓':'✗');const status=document.createElement('span');status.textContent=t(g.safe?'enough':would?.safe?'needsTap':'notEnough');badge.append(status);badge.style.left=x/6+'%';badge.style.top=y/6+'%';$('sums').append(badge);
    }
    const delta=elapsed-due,window=cfg.lesson===1?.55:M.RULES.good,ready=timed()&&delta>=-.10&&delta<=window;
    const button=$('play');button.hidden=phase==='outcome'||phase==='impact'||finished&&!viewing;button.disabled=phase==='demo'||phase==='plan'&&cfg.lesson===1&&!selected.size;
    let label=finished?t('return'):phase==='ready'?t(cfg.lesson?'beginLesson':'begin')
      :phase==='paused'?t('resume'):phase==='demo'?ready?t('now'):t('wait')
      :phase==='rhythm'?attempted?tapScore?t('done'):t(tapOffset<0?'earlyShort':'lateShort'):ready?t('now'):t('wait')
      :mathLesson()?t('check'):needsDemo?t('watch'):cfg.lesson===1&&!selected.size?t('selectFirst'):cfg.lesson===1&&!options.rhythm?t('giveSupport'):t('apply');
    const perfect=phase==='rhythm'&&attempted&&tapScore===2;
    $('arena').classList.toggle('perfect',perfect);$('arena').classList.toggle('chain',perfectChain>0);$('arena').style.setProperty('--chain-turn',(Math.min(6,perfectChain)/6*360)+'deg');
    text($('pulse-verdict'),perfect?t('perfect')+(perfectChain>1?' ×'+perfectChain:''):'');
    text(button,label);button.classList.toggle('ready',ready&&!attempted);button.classList.toggle('awaiting',phase==='ready');button.classList.toggle('attempted',phase==='rhythm'&&attempted&&tapScore>0);
    text($('center-label'),'');$('pause').hidden=!(timed()||phase==='plan'&&decisionLimit()>0);text($('pause'),t('pause'));
    $('hint').hidden=finished||!(phase==='demo'||phase==='plan'&&cfg.lesson>=1);text($('hint'),t(phase==='demo'?'skip':cfg.lesson===1?'watch':'hint'));
    let cue=phase==='paused'?decisionLimit()>0&&resumePhase==='plan'?'':t('paused'):phase==='demo'?t('watch'):phase==='rhythm'?attempted?t(tapScore?'doneCue':tapOffset<0?'early':'late'):ready?t('nowCue'):t('waitCue'):'';
    if(phase!=='paused'&&!timed()&&notice&&!['groupSpare','groupExact','groupShort'].includes(notice))cue=t(notice,noticeArgs);
    if(scene)cue=t(scene.kind==='impact'?'impact':scene.kind==='collapse'?'collapseScene':'explosionScene');
    const feedback=phase==='plan'&&['linked','cut','cutLocked','funds','limit','supportEmpty','supportChosen'].includes(notice)?t(notice):phase==='rhythm'&&attempted&&tapScore?cfg.lesson===1?t('tapHelp'):t('good',{n:tapScore}):'';
    $('cue').hidden=!cfg.lesson;
    text($('cue-title'),cfg.lesson&&cue!==feedback?cue:'');text($('feedback'),cfg.lesson?feedback:'');
    $('cue').classList.toggle('release',ready);$('ending').hidden=!finished||viewing||phase==='outcome';
    syncMusic();if(finished)renderEnding();paintPulse();paintHint(performance.now()/1000);if(scene)paintScene();
  }
  let deadlineAlert='';
  function paintDeadline() {
    const active=decisionLimit()>0&&!finished&&(phase==='plan'||phase==='paused'&&resumePhase==='plan');
    const seconds=Math.max(0,Math.ceil(decisionLeft)),urgent=active&&seconds<=5&&phase==='plan';
    $('decision-clock').hidden=!active;
    text($('decision-time'),phase==='paused'?t('paused'):(urgent?'! ':'')+seconds);
    $('decision-clock').setAttribute('aria-label',phase==='paused'?t('paused'):t('urgentTime',{n:seconds}));
    $('arena').classList.toggle('deadline-active',active);$('arena').classList.toggle('urgent',urgent);
    const alert=roundID+':'+state.beat+':'+seconds;
    if(urgent&&deadlineAlert!==alert){deadlineAlert=alert;sound();}
    paintPulse();
  }
  function paintPulse() {
    const planning=decisionLimit()>0&&!finished&&(phase==='plan'||phase==='paused'&&resumePhase==='plan');
    const ring=$('pulse-ring');
    if(planning){
      ring.setAttribute('r','292');
      $('play').style.setProperty('--corona-turn',(360*M.clamp(decisionLeft/decisionLimit(),0,1))+'deg');ring.setAttribute('pathLength','1');
      // Leave an upper-left notch for the numeric countdown, clear of support halos.
      ring.style.strokeDasharray=(.94*M.clamp(decisionLeft/decisionLimit(),0,1))+' 1';
      ring.style.strokeDashoffset='0';ring.style.opacity='1';
      ring.setAttribute('transform','rotate(-119.2 300 300)');
    }else{
      $('play').style.setProperty('--corona-turn','360deg');
      const ratio=timed()?M.clamp(elapsed/due,0,1):0;
      ring.setAttribute('r',String(235-150*ratio));ring.removeAttribute('pathLength');ring.removeAttribute('transform');
      ring.style.strokeDasharray='none';ring.style.strokeDashoffset='0';ring.style.opacity=timed()?'.8':'0';
    }
    const lit=phase==='demo'?demoGlow:phase==='rhythm'&&attempted&&tapScore>0;
    $('help-beam').hidden=!lit;$('help-beam').toggleAttribute('hidden',!lit);
    if(lit){const id=phase==='demo'?Math.max(0,M.loads(state).findIndex((load,i)=>load>state.nodes[i].strength)):[...selected].find(id=>!state.nodes[id].merged)??0,p=point(state.nodes[id]);$('help-beam').setAttribute('x2',p.x);$('help-beam').setAttribute('y2',p.y);}
  }
  function paintHint(now) {
    const hand=$('ghost-hand');let p;
    if(options.rhythm&&phase==='demo'&&demoRound===1&&elapsed>=due-.10&&elapsed<due+.4)p={x:300,y:300};
    else if(phase==='plan'&&hint?.action==='link'){
      const a=point(state.nodes[hint.pair[0]]),b=point(state.nodes[hint.pair[1]]),f=motion.matches?0:M.clamp((now%2.6-.4)/1.5,0,1);p={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};
    }else if(phase==='plan'&&hint?.action==='cut'){const a=point(state.nodes[hint.pair[0]]),b=point(state.nodes[hint.pair[1]]);p={x:(a.x+b.x)/2,y:(a.y+b.y)/2};}
    else if(phase==='plan'&&hint?.action==='select')p=point(state.nodes[hint.node]);
    hand.hidden=!p||phase==='outcome'||phase==='impact';if(p){hand.style.left=p.x/6+'%';hand.style.top=p.y/6+'%';}
  }
  function sound() {
    if(options.haptics){try{navigator.vibrate?.(45);}catch{}}
    if(!options.sound)return;
    try{audio ||= new(window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=160;g.gain.setValueAtTime(.09,audio.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.18);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.2);}catch{}
  }
  function impactSound(previous) {
    if(options.haptics){try{navigator.vibrate?.(45);}catch{}}
    if(!options.sound)return;
    try{
      audio ||= new(window.AudioContext||window.webkitAudioContext)();
      const held=state.nodes.filter(n=>!n.merged&&n.falls===previous.nodes[n.id].falls);
      const notes=[220,247,277,330,370],loss=state.nodes.some(n=>n.falls>previous.nodes[n.id].falls);
      for(let i=0;i<Math.min(4,held.length)+(loss?1:0);i++){
        const low=loss&&i===Math.min(4,held.length),o=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+i*.025;
        o.type='sine';o.frequency.value=low?65:notes[(held[i].id+state.beat)%notes.length];
        g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(low?.06:.025,at+.015);g.gain.exponentialRampToValueAtTime(.0001,at+.38);
        o.connect(g);g.connect(audio.destination);o.start(at);o.stop(at+.4);
      }
    }catch{ /* The visual pulse remains sufficient when audio is unavailable. */ }
  }
  function rhythmTap() {
    if(phase!=='rhythm'||attempted)return;
    attempted=true;tapOffset=elapsed-due;tapScore=M.tapGrade(tapOffset,cfg.lesson===1);perfectChain=tapScore===2?perfectChain+1:0;render();
  }
  function start() {
    if(options.sound){try{audio ||= new(window.AudioContext||window.webkitAudioContext)();void audio.resume().catch(()=>{});}catch{}}
    if(phase==='outcome'||phase==='impact')return;
    if(!cfg.lesson){musicUnlocked=true;syncMusic(true);}
    if(finished){viewing=false;render();return;}
    if(phase==='rhythm'){rhythmTap();return;}
    if(phase==='paused'){phase=resumePhase;last=0;schedule();render();return;}
    if(phase==='ready'){phase='plan';decisionLeft=decisionLimit();notice='';schedule();render();return;}
    if(phase==='plan')commitPlan(false);
  }
  function commitPlan(expired) {
    if(phase!=='plan')return;
    hint=null;notice='';anchor=null;pointers.clear();elapsed=0;last=0;attempted=false;tapScore=0;tapOffset=null;
    lastExpired=expired;
    if(needsDemo){phase='demo';demoRound=0;due=2.4;demoGlow=demoFall=false;schedule();render();return;}
    if(mathLesson()){resolve({},expired);return;}
    if(!options.rhythm){resolve(Object.fromEntries([...selected].map(id=>[id,1])),expired);return;}
    due=M.intervals(cfg)[state.beat];phase='rhythm';
    if(options.sound){try{audio ||= new(window.AudioContext||window.webkitAudioContext)();void audio.resume().catch(()=>{});}catch{}}
    schedule();render();
  }
  // A drag may suppress compatibility clicks in WebView. Handle a completed
  // pointer press directly; click remains the keyboard/assistive activation path.
  let playPress=null;
  $('play').addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    e.preventDefault();
    if(phase==='rhythm'){playPress=null;rhythmTap();return;}
    playPress={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  $('play').addEventListener('pointerup',e=>{
    const press=playPress;playPress=null;
    if(press?.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<12){e.preventDefault();start();}
  });
  $('play').addEventListener('pointercancel',()=>{playPress=null;});
  $('play').addEventListener('keydown',e=>{
    if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)start();}
  });
  function endDemo(){phase='plan';needsDemo=false;saved.demoSeen=true;store();demoGlow=demoFall=false;elapsed=0;notice='';render();schedule();}
  function pause() {
    if(!clocked()||phase==='outcome')return;
    resumePhase=phase;phase='paused';pointers.clear();last=0;
    cancelAnimationFrame(frame);$('drag-line').setAttribute('hidden','');render();
  }
  function resolve(boost,expired=lastExpired) {
    if(options.rhythm&&tapScore!==2)perfectChain=0;
    const previous=M.clone(state);
    state=expired?M.expire(state,boost):M.pulse(state,boost);
    ghost=M.pulse(ghost,{});snapshots.push(M.clone(state));ghosts.push(M.clone(ghost));
    pointers.clear();hint=null;notice='';
    selected.clear();
    if(state.beat>=cfg.beats||!M.survivors(state)||cfg.lesson&&M.survivors(state)<M.goal(cfg)||!cfg.lesson&&!M.canStillReachGoal(state)){finish(previous);return;}
    attempted=false;elapsed=0;
    if(state.record.at(-1).rescued!==undefined)say('rescueReturned');else if(state.record.at(-1).broken)say('broke');else if(expired)say('expired');
    beginScene('impact',previous);
  }
  function tick(dt) {
    if(phase==='plan'){decisionLeft=Math.max(0,decisionLeft-dt);if(decisionLeft<=0)commitPlan(true);return;}
    if(scene){sceneElapsed+=dt;if(sceneElapsed>=scene.duration)completeScene();return;}
    elapsed+=dt;
    if(elapsed>=due&&!attempted){
      if(phase==='demo'){demoGlow=demoRound===1;demoFall=demoRound===0;}
    }
    const settle=phase==='demo'?1:cfg.lesson===1?.65:M.RULES.settle;
    if(elapsed<due+settle)return;
    if(phase==='demo'){
      if(demoRound===0){demoRound=1;elapsed=0;demoFall=demoGlow=false;}
      else endDemo();
      return;
    }
    resolve(Object.fromEntries([...selected].map(id=>[id,tapScore])));
  }
  let sounded=false;
  // Visual consequences are separate from the deterministic arithmetic.
  // Final cards stay hidden until the committed opening/closure has been shown.
  function beginScene(kind,previous,isFinal=false) {
    impactSound(previous);
    W.pulse(previous,state);
    scene={kind,final:isFinal,previous:M.clone(previous),duration:motion.matches?.22:kind==='impact'?.55:kind==='collapse'?1.9:2.2};
    sceneElapsed=0;phase=kind==='impact'&&!isFinal?'impact':'outcome';last=0;
    $('scene').hidden=false;
    $('arena').classList.add('scene-active');
    for(const key of ['collapse','explosion','impact'])$('arena').classList.toggle('scene-'+key,key===kind);
    render();schedule();
  }
  function completeScene() {
    const kind=scene.kind,isFinal=scene.final;scene=null;$('scene').hidden=true;
    $('arena').classList.remove('scene-active','scene-collapse','scene-explosion','scene-impact');
    if(kind==='impact'&&!isFinal){
      phase='plan';decisionLeft=decisionLimit();elapsed=0;
      render();schedule();
    }else{
      phase='end';render();$('ending').focus({preventScroll:true});
    }
  }
  function paintScene() {
    const canvas=$('scene'),ctx=canvas.getContext('2d');if(!ctx||!scene)return;
    const size=$('arena').clientWidth,ratio=Math.min(devicePixelRatio||1,2);
    if(canvas.width!==Math.round(size*ratio)){canvas.width=Math.round(size*ratio);canvas.height=Math.round(size*ratio);}
    ctx.setTransform(canvas.width/600,0,0,canvas.height/600,0,0);ctx.clearRect(0,0,600,600);
    const p=M.clamp(sceneElapsed/scene.duration,0,1),kind=scene.kind;
    if(motion.matches){
      ctx.fillStyle=kind==='collapse'?'#030207dd':'#d8c29b33';ctx.fillRect(0,0,600,600);
      ctx.strokeStyle=kind==='collapse'?'#a17194':'#f5dfb5';ctx.lineWidth=5;ctx.beginPath();ctx.arc(300,300,95,0,Math.PI*2);ctx.stroke();return;
    }
    if(kind==='impact'){
      ctx.globalAlpha=1-p;ctx.strokeStyle='#ebcda0';ctx.lineWidth=8*(1-p)+1;
      ctx.beginPath();ctx.arc(300,300,85+210*p,0,Math.PI*2);ctx.stroke();
      const lastHit=state.record.at(-1);
      for(const n of state.nodes){
        const prev=scene.previous.nodes[n.id],bad=n.falls>prev.falls;
        const r=n.merged?.23:n.falls?fallenRadius():1,x=300+Math.cos(n.angle)*orbit()*r,y=300+Math.sin(n.angle)*orbit()*r;
        ctx.strokeStyle=bad?'#ff9b9b':'#b6f1ce';ctx.lineWidth=4;
        ctx.beginPath();ctx.arc(x,y,22+25*p,0,Math.PI*2);ctx.stroke();
        if(n.merged&&!prev.merged){for(let i=0;i<12;i++){
          const a=i*Math.PI/6,travel=p*p,origin=point(prev);
          ctx.fillStyle='#d6acbbaa';ctx.beginPath();ctx.arc(origin.x+(300-origin.x)*travel+Math.cos(a)*18*(1-p),origin.y+(300-origin.y)*travel+Math.sin(a)*18*(1-p),1.5*(1-p),0,Math.PI*2);ctx.fill();
        }}
        if(lastHit.boost[n.id]){ctx.strokeStyle='#f5ddaa';ctx.beginPath();ctx.moveTo(300,300);ctx.lineTo(x,y);ctx.stroke();}
      }
      ctx.globalAlpha=1;return;
    }
    ctx.fillStyle=kind==='collapse'?'rgba(3,2,7,'+(.2+.75*p)+')':'rgba(13,8,22,.75)';ctx.fillRect(0,0,600,600);
    const squeeze=kind==='collapse'?Math.pow(1-p,1.8):p<.25?1-p/.25:0;
    for(const n of scene.previous.nodes){
      const initialRadius=n.merged?.23:n.falls?fallenRadius():1;
      const actual=state.nodes[n.id],destination=actual.merged?.23:actual.falls?fallenRadius():1;
      const travel=kind==='collapse'?initialRadius*squeeze:p<.25?initialRadius*squeeze:M.clamp((p-.25)/.5,0,1)*destination;
      const twist=kind==='collapse'?p*p*1.1:p<.25?p*.8:.2;
      const x=300+Math.cos(n.angle+twist)*orbit()*travel,y=300+Math.sin(n.angle+twist)*orbit()*travel;
      ctx.strokeStyle='rgba(210,174,216,'+(kind==='collapse'?1-p:.5)+')';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(300,300);ctx.lineTo(x,y);ctx.stroke();
      ctx.fillStyle=kind==='collapse'?'#d0a6c8':actual.merged?'#8d759899':'#f5e1b5';ctx.beginPath();ctx.arc(x,y,5+(1-p)*5,0,Math.PI*2);ctx.fill();
    }
    if(kind==='collapse'){
      const radius=30+Math.pow(p,2)*270;
      const glow=ctx.createRadialGradient(300,300,Math.max(1,radius-9),300,300,radius+30);
      glow.addColorStop(0,'#020106');glow.addColorStop(.7,'#3c244e');glow.addColorStop(1,'#0a071000');
      ctx.fillStyle=glow;ctx.beginPath();ctx.arc(300,300,radius+30,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#020106';ctx.beginPath();ctx.arc(300,300,radius,0,Math.PI*2);ctx.fill();
    }else{
      const outward=M.clamp((p-.25)/.75,0,1),radius=15+outward*390;
      const glow=ctx.createRadialGradient(300,300,0,300,300,Math.max(1,radius));
      glow.addColorStop(0,'rgba(255,234,196,'+(1-outward)*.8+')');glow.addColorStop(.5,'rgba(224,172,194,'+(1-outward)*.35+')');glow.addColorStop(1,'#edc99e00');
      ctx.fillStyle=glow;ctx.fillRect(0,0,600,600);
      ctx.strokeStyle='rgba(255,229,180,'+(1-outward)+')';ctx.lineWidth=3+8*(1-outward);
      ctx.beginPath();ctx.arc(300,300,radius,0,Math.PI*2);ctx.stroke();
      for(let i=0;i<36;i++){
        const a=i*Math.PI*2/36+.13*Math.sin(i*7),r=outward*(180+100*Math.sin(i*13)**2);
        ctx.strokeStyle='rgba(241,211,167,'+(1-outward)*.75+')';ctx.lineWidth=1+i%3;
        ctx.beginPath();ctx.moveTo(300+Math.cos(a)*r*.55,300+Math.sin(a)*r*.55);ctx.lineTo(300+Math.cos(a)*r,300+Math.sin(a)*r);ctx.stroke();
      }
    }
  }
  function animate(now) {
    const previousPhase=phase;
    if(clocked()){
      if(last)accumulator+=Math.min((now-last)/1000,.1);last=now;
      while(accumulator>=STEP&&clocked()){
        const wasTimed=timed(),before=elapsed;
        tick(STEP);
        if(wasTimed&&timed()&&before<due&&elapsed>=due&&!sounded){sounded=true;sound();}
        if(elapsed<before)sounded=false;
        accumulator-=STEP;
      }
      if(scene)paintScene();
      else if(previousPhase==='plan'&&phase==='plan'){paintDeadline();if(hint&&!motion.matches)paintHint(now/1000);}
      else render();
    }else if(phase==='plan'&&hint&&!motion.matches)paintHint(now/1000);
    if(clocked()||phase==='plan'&&hint&&!motion.matches)frame=requestAnimationFrame(animate);
  }
  function schedule(reset=true){cancelAnimationFrame(frame);if(reset){last=0;sounded=false;}frame=requestAnimationFrame(animate);}
  function finish(previous) {
    finished=true;viewing=false;pointers.clear();const kind=M.outcome(state);
    if(cfg.lesson&&M.taught(state))saved.lesson=Math.max(saved.lesson,cfg.lesson);
    if(!cfg.lesson){saved.played++;if(M.won(state))saved.wins++;}
    if(!cfg.lesson&&!saved.endings.includes(kind))saved.endings.push(kind);
    newLore=W.distinctions(state,M.goal(cfg)).filter(id=>!saved.badges.includes(id));
    saved.badges.push(...newLore);store();paintCollection();
    awardRound();
    $('replay-menu').hidden=false;$('rewind').max=snapshots.length-1;$('rewind').value=snapshots.length-1;
    const opens=success();
    beginScene(cfg.lesson===1&&!opens?'impact':opens?'explosion':'collapse',previous,true);
  }
  function success(){return cfg.lesson?M.taught(state):M.won(state);}
  function renderEnding() {
    const ok=success(),awards=W.distinctions(state,M.goal(cfg));
    $('result-stars').hidden=!ok||!awards.length||!!cfg.lesson||cfg.beats<(cfg.challenge?4:6);$('result-stars').setAttribute('aria-label',t('distinctions'));
    const awardStamp=lang+':'+awards.join(',')+':'+roundID;
    if($('result-stars').dataset.stamp!==awardStamp){
      $('result-stars').dataset.stamp=awardStamp;$('result-stars').replaceChildren();
      for(const [i,id] of awards.entries()){
        const el=document.createElement('span');el.className='result-star'+(awards.includes(id)?' earned':'');el.style.setProperty('--reveal-delay',(i*.15)+'s');
        const glyph=document.createElement('b'),caption=document.createElement('small');glyph.textContent=awards.includes(id)?'✦':'◇';caption.textContent=t(id);el.append(glyph,caption);$('result-stars').append(el);
      }
    }
    $('lore-open').hidden=!newLore.length;text($('lore-open'),t('loreNew'));

    text($('ending-kind'),ok?t('success'):cfg.lesson===1?t('firstPick'):cfg.lesson?t('sumFail'):t('resultCollapse'));
    text($('ending-title'),cfg.lesson?ok?t('success'):cfg.lesson===1?t('fallen'):t('fail'):t(ok?'circleWin':'circleFail'));
    let story=cfg.lesson?ok?t('lessonWin'):cfg.lesson===1?t('rhythmFail'):t('mathFail'):(!ok?t(!M.survivors(state)?'sceneSealed':'sceneFew',{n:M.survivors(state),goal:M.goal(cfg)}):t(M.outcome(state)==='all'?'sceneAll':'sceneOpen'));
    if(cfg.lesson===1)story=ok?t('firstWin'):t('firstWrong');
    if(cfg.lesson===2&&!state.linked)story=t('needLink');if(cfg.lesson===4&&!state.cut)story=t('needCut');
    text($('ending-text'),story);
    $('next').disabled=pendingAwards.has(roundID);
    text($('next'),mode==='free'||mode==='practice'?t('new'):mode==='daily'?t(ok?'new':'dailyRetry'):!ok?t('retry'):cfg.lesson&&cfg.lesson<M.LESSONS?t('nextLesson',{n:cfg.lesson+1}):cfg.lesson?t(dailyLocked()?'new':'dailyNext'):t('new'));
    $('retry').hidden=mode==='daily'||cfg.lesson>0&&!ok;text($('retry'),mode==='free'||mode==='practice'?t('repeatCircle'):ok?cfg.lesson?t('repeatLesson'):t('repeatCircle'):t('new'));renderReward();
  }
  function showRescue() {
    pause();
    text($('rescue-title'),t('rescueTitle'));text($('rescue-help'),t('rescueHelp',{n:M.supportSlots(state)}));
    text($('rescue-close'),t('rescueClose'));text($('rescue-cancel'),t('rescueCancel'));
    const remaining=cfg.beats-state.beat;
    const available=M.survivors(state)>=2&&(remaining>=2||remaining>=1&&state.returning?.progress===1);
    text($('rescue-status'),!available?t('rescueUnavailable'):state.returning?t('rescueChosen',{n:state.returning.target+1,progress:state.returning.progress}):'');
    $('rescue-targets').replaceChildren();
    for(const n of state.nodes.filter(n=>n.merged)){
      const b=document.createElement('button');b.type='button';
      b.textContent=t('rescueTarget',{n:n.id+1,cost:M.rescueCost(state,n.id)});
      b.disabled=!available||remaining<2&&state.returning?.target!==n.id;b.setAttribute('aria-pressed',String(state.returning?.target===n.id));
      b.onclick=()=>{state=M.requestReturn(state,n.id);$('rescue-dialog').close();render();};
      $('rescue-targets').append(b);
    }
    $('rescue-cancel').disabled=!state.returning;
    $('rescue-dialog').showModal();syncMusic();
  }
  $('rescue-open').onclick=showRescue;
  $('rescue-close').onclick=()=>{$('rescue-dialog').close();syncMusic(true);};
  $('rescue-cancel').onclick=()=>{state=M.requestReturn(state,null);$('rescue-dialog').close();render();};
  function openMenu(){pause();player=profileStore.read();renderProfile(false);$('menu').showModal();syncMusic();$('menu-toggle').setAttribute('aria-expanded','true');}
  function closeMenu(){$('menu').close();syncMusic(true);$('menu-toggle').setAttribute('aria-expanded','false');}
  $('menu-toggle').onclick=openMenu;$('menu-close').onclick=closeMenu;$('menu').addEventListener('close',()=>{$('menu-toggle').setAttribute('aria-expanded','false');});
  $('play').onclick=e=>{if(e.detail===0)start();};$('pause').onclick=pause;$('hint').onclick=giveHint;
  $('daily').onclick=()=>{closeMenu();daily();};$('training').onclick=()=>{saved.demoSeen=false;store();closeMenu();tutorial(1);};
  $('lore-open').onclick=()=>{openMenu();$('collection').parentElement.open=true;$('collection').scrollIntoView({block:'nearest'});};
  $('new').onclick=()=>{closeMenu();newCircle();};$('custom').onclick=()=>{const n=Number($('count').value);closeMenu();fresh(M.config(seed(),0,n),'custom');};
  $('next').onclick=()=>mode==='free'||mode==='practice'?newCircle():mode==='daily'?(success()?newCircle():daily()):!success()?fresh(cfg,mode):cfg.lesson&&cfg.lesson<M.LESSONS?tutorial(cfg.lesson+1):cfg.lesson?(dailyLocked()?newCircle():daily()):newCircle();
  $('retry').onclick=()=>mode==='free'||mode==='practice'?fresh(cfg,'practice'):mode==='daily'?newCircle():success()?fresh(cfg,mode):newCircle();
  $('rhythm-option').onchange=()=>{options.rhythm=$('rhythm-option').checked;store();render();};
  for(const id of ['untimed','sound','haptics'])$(id).onchange=()=>{options[id]=$(id).checked;store();if(id==='sound'){syncMusic(true);if(!options.sound)void audio?.suspend().catch(()=>{});}if(id==='haptics'&&!options.haptics){try{navigator.vibrate?.(0);}catch{}}if(id==='untimed'){if(options.untimed)ratedRound=false;decisionLeft=decisionLimit();schedule();}render();};
  $('language').onclick=()=>{lang=lang==='ru'?'en':'ru';const u=new URL(location.href);u.searchParams.set('lang',lang);try{history.replaceState(null,'',u);}catch{}localize();};
  $('share').onclick=async()=>{$('code').value=M.encode(cfg);try{await navigator.clipboard.writeText($('code').value);$('code-status').textContent=t('copied');}catch{$('code').focus();$('code').select();$('code-status').textContent=t('manual');}};
  $('load').onclick=()=>{try{const input=M.decode($('code').value);closeMenu();fresh(input,'custom');}catch{$('code-status').textContent=t('invalid');}};
  for(const id of ['ghost','rewind'])$(id).addEventListener(id==='rewind'?'input':'change',()=>{viewing=true;render();});
  window.addEventListener('keydown',e=>{
    if($('menu').open||$('profile-dialog').open||$('rescue-dialog').open||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Escape'){anchor=null;pause();render();}
    if(e.key===' '&&phase==='rhythm'){e.preventDefault();if(!e.repeat)rhythmTap();}
    const m=/^Digit(\d)$/.exec(e.code);if(m&&phase==='plan'){e.preventDefault();const id=m[1]==='0'?9:Number(m[1])-1;if(state.nodes[id])choose(id);}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){music.sync(false);pause();last=0;accumulator=0;cancelAnimationFrame(frame);}else{player=profileStore.read();renderProfile(false);schedule();syncMusic();}});
  window.addEventListener('blur',()=>{musicFocused=false;music.sync(false);pause();});
  window.addEventListener('focus',()=>{musicFocused=true;syncMusic();});
  window.addEventListener('iqj:save',()=>{store();musicUnlocked=false;music.sync(false);void audio?.suspend().catch(()=>{});pause();});window.addEventListener('pagehide',()=>{music.sync(false);pause();cancelAnimationFrame(frame);void audio?.close().catch(()=>{});});
  new ResizeObserver(()=>{const slot=$('board-slot'),size=Math.max(0,Math.min(slot.clientWidth,slot.clientHeight,660));$('arena').style.width=size+'px';$('arena').style.height=size+'px';$('arena').classList.toggle('compact',size<430);}).observe($('board-slot'));
  W.init();
  try{if(location.hash.startsWith('#circle='))fresh(M.decode(location.hash.slice(8)),'custom');else if(saved.lesson<M.LESSONS)tutorial(saved.lesson+1);else if(dailyLocked())newCircle();else daily();}catch{if(dailyLocked())newCircle();else daily();say('invalid');render();}
})();
