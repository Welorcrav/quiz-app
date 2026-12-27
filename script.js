// =========================
// SOZLAMALAR
// =========================
var SECRET_PIN = "1205";
var ADMIN_NAME = "welor";
var ADMIN_PIN = "1909";

var BOT_TOKEN = "9148037999:AAFmMUVQr9D1NZ7hYnyNDV8VuizLUt8vMJY";
var CHAT_ID = "8954570167";

// =========================
// FIREBASE SOZLAMALARI
// =========================
var firebaseConfig = {
    apiKey: "AIzaSyAiknGH9L37kAv0-UpnvRacP-3nLqz5OrE",
    authDomain: "mysterious-questions.firebaseapp.com",
    projectId: "mysterious-questions",
    storageBucket: "mysterious-questions.firebasestorage.app",
    messagingSenderId: "871425341863",
    appId: "1:871425341863:web:247fd70eb16843c0751e82",
    measurementId: "G-5X3YY6YV8B"
};

firebase.initializeApp(firebaseConfig);
var db = firebase.firestore();

// =========================
// ESKI 11 TA SAVOL-JAVOB
// =========================
var legacyQuestions = [
    { id: 1, name: "Jahongir", question: "salom", answer: "salom" },
    { id: 2, name: "Ozoda", question: "Asosan xayotdan xafamisz yoki mamnun ?", answer: "mamnunman chunki sog'lomman va ota onam hayotlar" },
    { id: 3, name: "Ozoda", question: "Nechta qiz bilan gaplashgansiz", answer: "0" },
    { id: 4, name: "Ozoda", question: "Hech oylab korganmisiz nima uchun insonlar xiyonat qiladi ? ( Nima uchun bu savolni beryotkanimi sababini bilmeman😂)", answer: "ha o'ylab korganman lekin javobini topolmaganman 😅" },
    { id: 5, name: "Ozoda", question: "Ismez nma edi ozi", answer: "Jahongir 😄" },
    { id: 6, name: "Ozoda", question: "Nechta sertifikatiz bor xalqaro yoki milliy", answer: "Ingiliz tilidan kirib chiqdim endi IELTS  boshleman" },
    { id: 7, name: "Ozoda", question: "Qiziqshlariz nima", answer: "1)  Futbol\n2) Drawing\n3) Video o'yinlar oynash ayniqsa horror" },
    { id: 8, name: "Ozoda", question: "Qora choy yoki kok choy😂", answer: "ko'k choy chunki qora choy achchiqroq boladida😅" },
    { id: 9, name: "Ozoda", question: "Kechki ovqatga taklif qsam rozimisz yoki oziz taklif qilasmi", answer: "o'zim taklif qilardim siz taklif qilsez ham qarshiligim yo;q" },
    { id: 10, name: "Ozoda", question: "Qayerlik ediz", answer: "Jizzax Sharof Rashidov tumani Xayrabod mahallasi Bulung'ur ko'chasi 5-uy" },
    { id: 11, name: "Ozoda", question: "Real or barsa?", answer: "Barca lekin (Realni yomon koraman deganimas)" }
];

// =========================
// QUIZ SAVOLLARI RO'YXATI
// =========================
var questions = [
    { type: "O'zingiz haqingizda", text: "O'zingizga ham yoqmaydigan, lekin baribir qilaveradigan bitta odatingiz?" },
    { type: "Fikr", text: "Odamlarga tez ishonasizmi yoki oldin ancha sinab ko'rasizmi?" },
    { type: "Kundalik", text: "Kechasi soat 2 da uxlolmay yotsangiz, odatda nima haqida o'ylaysiz?" },
    { type: "Chuqurroq", text: "Yaqin insonlaringizda ham yoqmaydigan, lekin indamay ketaveradigan narsa nima?" },
    { type: "Holat", text: "Kayfiyatingiz tushib ketganda o'zingizni qanday ovutasiz?" },
    { type: "Chuqurroq", text: "Hamma sizning qaysi gapingizni yoki harakatingizni noto'g'ri tushunadi deb o'ylaysiz?" },
    { type: "O'zingiz haqingizda", text: "Biror narsa sizni ranjitsa, darrov aytasizmi yo ichingizda saqlab yurasizmi?" },
    { type: "Fikr", text: "O'zingiz uchun eng muhim deb biladigan bitta qoida yoki prinsip qaysi?" },
    { type: "Samimiy", text: "Meni qanaqa odam deb o'ylaysiz? Rostini ayting, xafa bo'lmayman." },
    { type: "Samimiy", text: "Shu savollarga javob yozish sizga qiziq bo'ldimi?" }
];

var currentIndex = 0;
var playerName = "";
var qaUnsubscribe = null;
var dailyUnsubscribe = null;
var dailyTimerInterval = null;
var menuDailyTimer = null;
var menuDailyUnsubscribe = null;
var allUsersCache = [];
var allQuestionsCache = [];
var selectedAdminUser = null;

// =========================
// EKRANLARNI ALMASHISH FUNKSIYASI
// =========================
function showScreen(screenId) {
    document.getElementById('gate').style.display = "none";
    document.getElementById('menu').style.display = "none";
    document.getElementById('game').style.display = "none";
    document.getElementById('askScreen').style.display = "none";
    document.getElementById('dailyScreen').style.display = "none";
    document.getElementById('finish').style.display = "none";
    document.getElementById('adminScreen').style.display = "none";
    document.getElementById('thisOrThatScreen').style.display = "none";
    document.getElementById('globeScreen').style.display = "none";

    document.getElementById(screenId).style.display = "block";
}

// =========================
// ESKI 11 TA SAVOLNI FIRESTORE'GA KO'CHIRISH
// =========================
function seedLegacyQuestions() {
    if (localStorage.getItem('legacy_migrated_v1') === 'true') {
        return;
    }

    var batch = db.batch();
    for (var i = 0; i < legacyQuestions.length; i++) {
        var item = legacyQuestions[i];
        var docRef = db.collection('qa_messages').doc('legacy_' + item.id);
        batch.set(docRef, {
            orderNum: item.id,
            name: item.name,
            question: item.question,
            answer: item.answer,
            createdAt: 1700000000000 + (item.id * 1000)
        }, { merge: true });
    }

    batch.commit().then(function () {
        localStorage.setItem('legacy_migrated_v1', 'true');
    }).catch(function () {});
}

// =========================
// FOYDALANUVCHINI RO'YXATGA SAQLASH
// =========================
function saveUserToFirestore(nameVal) {
    var safeId = nameVal.toLowerCase().replace(/[^a-z0-9_]/g, "_");
    db.collection('users').doc(safeId).set({
        name: nameVal,
        lastLogin: Date.now()
    }, { merge: true });
}

// =========================
// SAHIFA OCHILGANDA LOGINNI TIKLASH
// =========================
function restoreSession() {
    var role = localStorage.getItem('quiz_role');
    var savedName = localStorage.getItem('quiz_name');

    if (role === "admin") {
        showScreen('adminScreen');
        openAdminUsersView();
    } else if (role === "user" && savedName) {
        playerName = savedName;
        document.getElementById('menuGreeting').innerText = "Salom, " + playerName;
        document.getElementById('playerNameDisplay').innerText = playerName;
        document.getElementById('finishTitle').innerText = "Rahmat, " + playerName;
        showScreen('menu');
        updateMenuDailyButton();
    } else {
        showScreen('gate');
    }
}

// =========================
// AKKAUNTDAN CHIQISH
// =========================
function logout() {
    if (qaUnsubscribe) {
        qaUnsubscribe();
        qaUnsubscribe = null;
    }
    if (dailyUnsubscribe) {
        dailyUnsubscribe();
        dailyUnsubscribe = null;
    }
    if (dailyTimerInterval) {
        clearInterval(dailyTimerInterval);
        dailyTimerInterval = null;
    }
    if (menuDailyUnsubscribe) {
        menuDailyUnsubscribe();
        menuDailyUnsubscribe = null;
    }
    if (menuDailyTimer) {
        clearInterval(menuDailyTimer);
        menuDailyTimer = null;
    }
    playerName = "";
    selectedAdminUser = null;
    localStorage.removeItem('quiz_role');
    localStorage.removeItem('quiz_name');
    document.getElementById('nameField').value = "";
    document.getElementById('pinField').value = "";
    showScreen('gate');
}

// =========================
// HODISALARNI ULASH
// =========================
document.getElementById('loginBtn').addEventListener('click', checkPin);
document.getElementById('startQuizBtn').addEventListener('click', startQuiz);
document.getElementById('openDailyBtn').addEventListener('click', openDailyScreen);
document.getElementById('openAskBtn').addEventListener('click', openAskScreen);
document.getElementById('nextBtn').addEventListener('click', submitAnswer);
document.getElementById('sendQuestionBtn').addEventListener('click', sendUserQuestion);
document.getElementById('backFromGameBtn').addEventListener('click', goToMenu);
document.getElementById('backFromAskBtn').addEventListener('click', goToMenu);
document.getElementById('askBackArrow').addEventListener('click', goToMenu);
document.getElementById('gameBackArrow').addEventListener('click', goToMenu);
document.getElementById('dailyBackArrow').addEventListener('click', goToMenu);
document.getElementById('adminBackArrow').addEventListener('click', openAdminUsersView);
document.getElementById('goToAskFromFinishBtn').addEventListener('click', openAskScreen);
document.getElementById('restartBtn').addEventListener('click', restartGame);
document.getElementById('refreshQaBtn').addEventListener('click', function () {
    listenToQuestions('user');
});
document.getElementById('refreshDailyBtn').addEventListener('click', loadDailyQuestionsForUser);
document.getElementById('addDailyBtn').addEventListener('click', addDailyQuestion);
document.getElementById('adminRefreshBtn').addEventListener('click', function () {
    loadAdminData();
});
document.getElementById('adminLogoutBtn').addEventListener('click', logout);
document.getElementById('userLogoutBtn').addEventListener('click', logout);

document.getElementById('pinField').addEventListener('keypress', function (e) {
    if (e.key === "Enter") {
        checkPin();
    }
});

// =========================
// KIRISH VA MENYU
// =========================
function checkPin() {
    var nameVal = document.getElementById('nameField').value.trim();
    var pinVal = document.getElementById('pinField').value.trim();
    var err = document.getElementById('pinError');

    if (nameVal === "") {
        err.innerText = "Iltimos, ismingizni kiriting.";
        return;
    }

    if (nameVal.toLowerCase() === ADMIN_NAME && pinVal === ADMIN_PIN) {
        err.innerText = "";
        localStorage.setItem('quiz_role', 'admin');
        localStorage.setItem('quiz_name', ADMIN_NAME);
        showScreen('adminScreen');
        openAdminUsersView();
        return;
    }

    if (pinVal === SECRET_PIN) {
        err.innerText = "";
        playerName = nameVal;
        localStorage.setItem('quiz_role', 'user');
        localStorage.setItem('quiz_name', playerName);
        saveUserToFirestore(playerName);
        document.getElementById('menuGreeting').innerText = "Salom, " + playerName;
        document.getElementById('playerNameDisplay').innerText = playerName;
        document.getElementById('finishTitle').innerText = "Rahmat, " + playerName;
        showScreen('menu');
        updateMenuDailyButton();
    } else {
        err.innerText = "Kod noto'g'ri.";
        document.getElementById('pinField').value = "";
    }
}

function goToMenu() {
    document.getElementById('userQuestionMsg').innerText = "";
    showScreen('menu');
    updateMenuDailyButton();
}

function startQuiz() {
    currentIndex = 0;
    showScreen('game');
    showQuestion();
}

function openAskScreen() {
    document.getElementById('userQuestionInput').value = "";
    document.getElementById('userQuestionMsg').innerText = "";
    showScreen('askScreen');
    listenToQuestions('user');
}

// =========================
// QUIZ SAVOLLARI MANTIQI
// =========================
function showQuestion() {
    var q = questions[currentIndex];
    document.getElementById('counterText').innerText = "Savol " + (currentIndex + 1) + " / " + questions.length;
    document.getElementById('categoryTag').innerText = q.type;
    document.getElementById('questionText').innerText = q.text;
    document.getElementById('answerInput').value = "";
    document.getElementById('gameError').innerText = "";

    var percent = ((currentIndex + 1) / questions.length) * 100;
    document.getElementById('progressFill').style.width = percent + "%";

    if (currentIndex === questions.length - 1) {
        document.getElementById('nextBtn').innerText = "Yuborish";
    } else {
        document.getElementById('nextBtn').innerText = "Keyingi savol";
    }
}

function sendToTelegram(text) {
    var url = "https://api.telegram.org/bot" + BOT_TOKEN + "/sendMessage";
    fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            chat_id: CHAT_ID,
            text: text
        })
    });
}

function submitAnswer() {
    var answer = document.getElementById('answerInput').value.trim();
    var err = document.getElementById('gameError');

    if (answer === "") {
        err.innerText = "Iltimos, qisqa bo'lsa ham javob yozing.";
        return;
    }

    err.innerText = "";
    var q = questions[currentIndex];
    var msg = "📩 Yangi javob (" + (currentIndex + 1) + "/" + questions.length + ")\n" +
              "👤 Ism: " + playerName + "\n" +
              "❓ " + q.text + "\n\n" +
              "✍️ Javob: " + answer;

    sendToTelegram(msg);

    currentIndex = currentIndex + 1;
    if (currentIndex < questions.length) {
        showQuestion();
    } else {
        showScreen('finish');
    }
}

// =========================
// SAVOL YUBORISH (FIRESTORE + TELEGRAM)
// =========================
function sendUserQuestion() {
    var qText = document.getElementById('userQuestionInput').value.trim();
    var statusEl = document.getElementById('userQuestionMsg');

    if (qText === "") {
        statusEl.style.color = "#991b1b";
        statusEl.innerText = "Avval savolingizni yozing.";
        return;
    }

    statusEl.style.color = "#78716c";
    statusEl.innerText = "Yuborilmoqda...";

    db.collection('qa_messages').add({
        name: playerName,
        question: qText,
        answer: "",
        createdAt: Date.now()
    }).then(function () {
        document.getElementById('userQuestionInput').value = "";
        statusEl.style.color = "#185936";
        statusEl.innerText = "Savolingiz yuborildi! Javob shu yerda chiqadi.";

        var tgMsg = "❓ Yangi savol (Firebase)\n👤 Ism: " + playerName + "\n\n💬 " + qText;
        sendToTelegram(tgMsg);
    }).catch(function () {
        statusEl.style.color = "#991b1b";
        statusEl.innerText = "Yuborishda xatolik bo'ldi.";
    });
}

// =========================
// VAQTNI FORMATLASH (TAYMER UCHUN)
// =========================
function formatCountdown(ms) {
    if (ms <= 0) {
        return "0 soniya";
    }
    var totalSeconds = Math.floor(ms / 1000);
    var days = Math.floor(totalSeconds / 86400);
    var hours = Math.floor((totalSeconds % 86400) / 3600);
    var minutes = Math.floor((totalSeconds % 3600) / 60);
    var seconds = totalSeconds % 60;

    var parts = [];
    if (days > 0) {
        parts.push(days + " kun");
    }
    if (hours > 0 || days > 0) {
        parts.push(hours + " soat");
    }
    if (minutes > 0 || hours > 0 || days > 0) {
        parts.push(minutes + " daqiqa");
    }
    parts.push(seconds + " soniya");

    return parts.join(" ");
}

// =========================
// MENYU: "KUNLIK SAVOLNI OLISH" TUGMASINI VAQTGA QARAB YOPISH/OCHISH
// =========================
function updateMenuDailyButton() {
    var btn = document.getElementById('openDailyBtn');
    if (!btn || !playerName) {
        return;
    }

    if (menuDailyUnsubscribe) {
        menuDailyUnsubscribe();
    }
    if (menuDailyTimer) {
        clearInterval(menuDailyTimer);
        menuDailyTimer = null;
    }

    menuDailyUnsubscribe = db.collection('daily_questions')
        .onSnapshot(function (snapshot) {
            if (menuDailyTimer) {
                clearInterval(menuDailyTimer);
                menuDailyTimer = null;
            }

            var now = Date.now();
            var hasOpenQuestion = false;
            var earliestFuture = 0;

            snapshot.forEach(function (doc) {
                var item = doc.data();
                var isForMe = false;

                if (item.target === "all") {
                    isForMe = true;
                } else if (item.target && item.target.toLowerCase() === playerName.toLowerCase()) {
                    isForMe = true;
                }

                if (isForMe) {
                    var rel = 0;
                    if (item.releaseAt) {
                        rel = item.releaseAt;
                    }

                    if (rel <= now) {
                        hasOpenQuestion = true;
                    } else {
                        if (earliestFuture === 0 || rel < earliestFuture) {
                            earliestFuture = rel;
                        }
                    }
                }
            });

            if (hasOpenQuestion) {
                btn.disabled = false;
                btn.style.opacity = "1";
                btn.style.cursor = "pointer";
                btn.innerText = "Kunlik savolni olish";
                return;
            }

            if (earliestFuture > 0) {
                btn.disabled = true;
                btn.style.opacity = "0.6";
                btn.style.cursor = "not-allowed";
                btn.innerText = "Yopiq (" + formatCountdown(earliestFuture - now) + ")";

                menuDailyTimer = setInterval(function () {
                    var diff = earliestFuture - Date.now();
                    if (diff <= 0) {
                        clearInterval(menuDailyTimer);
                        menuDailyTimer = null;
                        btn.disabled = false;
                        btn.style.opacity = "1";
                        btn.style.cursor = "pointer";
                        btn.innerText = "Kunlik savolni olish";
                    } else {
                        btn.innerText = "Yopiq (" + formatCountdown(diff) + ")";
                    }
                }, 1000);
                return;
            }

            btn.disabled = true;
            btn.style.opacity = "0.6";
            btn.style.cursor = "not-allowed";
            btn.innerText = "Hozircha kunlik savol yo'q";
        });
}

// =========================
// ADMIN: KUNLIK SAVOL QO'SHISH (VAQTI BILAN)
// =========================
function addDailyQuestion() {
    var targetVal = document.getElementById('dailyTargetInput').value.trim();
    var timeVal = document.getElementById('dailyTimeInput').value;
    var qVal = document.getElementById('dailyQuestionInput').value.trim();
    var msgEl = document.getElementById('adminDailyMsg');

    if (qVal === "") {
        msgEl.style.color = "#991b1b";
        msgEl.innerText = "Savol matnini yozing.";
        return;
    }

    var targetName = "all";
    if (targetVal !== "") {
        targetName = targetVal;
    }

    var releaseTime = 0;
    if (timeVal && timeVal !== "") {
        releaseTime = new Date(timeVal).getTime();
    }

    db.collection('daily_questions').add({
        target: targetName,
        question: qVal,
        releaseAt: releaseTime,
        answers: {},
        createdAt: Date.now()
    }).then(function () {
        document.getElementById('dailyQuestionInput').value = "";
        document.getElementById('dailyTimeInput').value = "";
        msgEl.style.color = "#185936";
        if (releaseTime > Date.now()) {
            msgEl.innerText = "Kunlik savol belgilangan vaqtga qo'yildi!";
        } else {
            msgEl.innerText = "Kunlik savol qo'shildi!";
        }
        setTimeout(function () {
            msgEl.innerText = "";
        }, 2500);
    }).catch(function () {
        msgEl.style.color = "#991b1b";
        msgEl.innerText = "Xatolik yuz berdi.";
    });
}

// =========================
// FOYDALANUVCHI: KUNLIK SAVOLLARNI KO'RISH VA JAVOB BERISH
// =========================
function openDailyScreen() {
    showScreen('dailyScreen');
    loadDailyQuestionsForUser();
}

function loadDailyQuestionsForUser() {
    if (dailyUnsubscribe) {
        dailyUnsubscribe();
    }
    if (dailyTimerInterval) {
        clearInterval(dailyTimerInterval);
        dailyTimerInterval = null;
    }

    var listEl = document.getElementById('dailyList');
    listEl.innerHTML = '<p class="qa-empty">Yuklanmoqda...</p>';

    dailyUnsubscribe = db.collection('daily_questions')
        .orderBy('createdAt', 'desc')
        .onSnapshot(function (snapshot) {
            if (dailyTimerInterval) {
                clearInterval(dailyTimerInterval);
                dailyTimerInterval = null;
            }

            listEl.innerHTML = "";
            var foundCount = 0;
            var countdownItems = [];

            snapshot.forEach(function (doc) {
                var item = doc.data();
                var docId = doc.id;

                var isForMe = false;
                if (item.target === "all") {
                    isForMe = true;
                } else if (item.target && item.target.toLowerCase() === playerName.toLowerCase()) {
                    isForMe = true;
                }

                if (isForMe) {
                    foundCount = foundCount + 1;
                    var now = Date.now();
                    var releaseAt = 0;
                    if (item.releaseAt) {
                        releaseAt = item.releaseAt;
                    }

                    var card = document.createElement('div');
                    card.className = "qa-card";

                    var nameEl = document.createElement('div');
                    nameEl.className = "qa-name";
                    nameEl.innerText = "Kunlik savol #" + foundCount;
                    card.appendChild(nameEl);

                    if (releaseAt > now) {
                        var lockText = document.createElement('div');
                        lockText.className = "qa-q";
                        lockText.style.color = "#78716c";
                        lockText.innerText = "Bu savol hali ochilmadi. Qolgan vaqt:";
                        card.appendChild(lockText);

                        var timerEl = document.createElement('div');
                        timerEl.className = "qa-a";
                        timerEl.style.borderLeftColor = "#5c1010";
                        timerEl.style.color = "#5c1010";
                        timerEl.style.background = "#faf5f5";
                        timerEl.style.fontWeight = "500";
                        timerEl.innerText = formatCountdown(releaseAt - now);
                        card.appendChild(timerEl);

                        countdownItems.push({ el: timerEl, targetTime: releaseAt });
                    } else {
                        var myKey = playerName.toLowerCase();
                        var myAnswer = "";
                        if (item.answers && item.answers[myKey]) {
                            myAnswer = item.answers[myKey];
                        }

                        var qEl = document.createElement('div');
                        qEl.className = "qa-q";
                        qEl.innerText = item.question;
                        card.appendChild(qEl);

                        var ansInput = document.createElement('textarea');
                        ansInput.className = "answer-area";
                        ansInput.style.minHeight = "56px";
                        ansInput.style.fontSize = "13px";
                        ansInput.placeholder = "Javobingizni yozing...";
                        if (myAnswer !== "") {
                            ansInput.value = myAnswer;
                        }
                        card.appendChild(ansInput);

                        var saveBtn = document.createElement('button');
                        saveBtn.type = "button";
                        saveBtn.className = "qa-refresh-btn";
                        saveBtn.style.marginTop = "8px";
                        saveBtn.innerText = "Javobni saqlash";

                        saveBtn.addEventListener('click', (function (id, qText, inputEl, btnEl) {
                            return function () {
                                var val = inputEl.value.trim();
                                if (val === "") {
                                    return;
                                }
                                var updateObj = {};
                                updateObj["answers." + playerName.toLowerCase()] = val;

                                db.collection('daily_questions').doc(id).update(updateObj).then(function () {
                                    btnEl.innerText = "Saqlandi!";
                                    var tgMsg = "📝 Kunlik savolga javob\n👤 Ism: " + playerName + "\n❓ " + qText + "\n\n✍️ Javob: " + val;
                                    sendToTelegram(tgMsg);
                                    setTimeout(function () {
                                        btnEl.innerText = "Javobni saqlash";
                                    }, 1500);
                                });
                            };
                        })(docId, item.question, ansInput, saveBtn));

                        card.appendChild(saveBtn);
                    }

                    listEl.appendChild(card);
                }
            });

            if (foundCount === 0) {
                listEl.innerHTML = '<p class="qa-empty">Hozircha siz uchun kunlik savol yo\'q.</p>';
            }

            if (countdownItems.length > 0) {
                dailyTimerInterval = setInterval(function () {
                    var currentNow = Date.now();
                    var shouldReload = false;

                    for (var i = 0; i < countdownItems.length; i++) {
                        var diff = countdownItems[i].targetTime - currentNow;
                        if (diff <= 0) {
                            shouldReload = true;
                        } else {
                            countdownItems[i].el.innerText = formatCountdown(diff);
                        }
                    }

                    if (shouldReload) {
                        clearInterval(dailyTimerInterval);
                        dailyTimerInterval = null;
                        loadDailyQuestionsForUser();
                    }
                }, 1000);
            }
        });
}

// =========================
// ADMIN PANEL: FOYDALANUVCHILAR KNOPKALARI VA SAVOLLAR
// =========================
function openAdminUsersView() {
    selectedAdminUser = null;
    document.getElementById('adminBackArrow').style.display = "none";
    document.getElementById('adminTitle').innerText = "Admin paneli";
    document.getElementById('adminSubtitle').innerText = "Ro'yxatdan o'tgan foydalanuvchilar:";
    document.getElementById('adminListHeader').innerText = "Foydalanuvchilar";
    document.getElementById('adminUsersList').style.display = "flex";
    document.getElementById('adminQaList').style.display = "none";

    loadAdminData();
}

function loadAdminData() {
    if (qaUnsubscribe) {
        qaUnsubscribe();
        qaUnsubscribe = null;
    }

    db.collection('users').get().then(function (userSnap) {
        allUsersCache = [];
        userSnap.forEach(function (doc) {
            var u = doc.data();
            if (u.name) {
                allUsersCache.push(u.name);
            }
        });

        qaUnsubscribe = db.collection('qa_messages')
            .orderBy('createdAt', 'desc')
            .onSnapshot(function (snapshot) {
                allQuestionsCache = [];
                snapshot.forEach(function (doc) {
                    var item = doc.data();
                    item._docId = doc.id;
                    allQuestionsCache.push(item);

                    var found = false;
                    for (var i = 0; i < allUsersCache.length; i++) {
                        if (allUsersCache[i].toLowerCase() === item.name.toLowerCase()) {
                            found = true;
                            break;
                        }
                    }
                    if (!found) {
                        allUsersCache.push(item.name);
                    }
                });

                if (selectedAdminUser === null) {
                    renderAdminUsersButtons();
                } else {
                    renderAdminUserQuestions(selectedAdminUser);
                }
            });
    }).catch(function () {
        document.getElementById('adminUsersList').innerHTML = '<p class="qa-empty">Yuklab bo\'lmadi (Firestore qoidalarini tekshiring).</p>';
    });
}

function renderAdminUsersButtons() {
    var container = document.getElementById('adminUsersList');
    container.innerHTML = "";

    if (allUsersCache.length === 0) {
        container.innerHTML = '<p class="qa-empty">Hozircha ro\'yxatdan o\'tganlar yo\'q.</p>';
        return;
    }

    for (var i = 0; i < allUsersCache.length; i++) {
        var uName = allUsersCache[i];

        var count = 0;
        for (var j = 0; j < allQuestionsCache.length; j++) {
            if (allQuestionsCache[j].name.toLowerCase() === uName.toLowerCase()) {
                count = count + 1;
            }
        }

        var btn = document.createElement('button');
        btn.type = "button";
        btn.className = "user-filter-btn";

        var nameSpan = document.createElement('span');
        nameSpan.innerText = uName;
        btn.appendChild(nameSpan);

        var countSpan = document.createElement('span');
        countSpan.className = "user-filter-count";
        countSpan.innerText = count + " ta savol";
        btn.appendChild(countSpan);

        btn.addEventListener('click', (function (chosenName) {
            return function () {
                selectedAdminUser = chosenName;
                document.getElementById('adminBackArrow').style.display = "flex";
                document.getElementById('adminTitle').innerText = chosenName;
                document.getElementById('adminSubtitle').innerText = "Ushbu foydalanuvchi bergan savollar:";
                document.getElementById('adminListHeader').innerText = "Savollar";
                document.getElementById('adminUsersList').style.display = "none";
                document.getElementById('adminQaList').style.display = "flex";
                renderAdminUserQuestions(chosenName);
            };
        })(uName));

        container.appendChild(btn);
    }
}

function renderAdminUserQuestions(userName) {
    var listEl = document.getElementById('adminQaList');
    listEl.innerHTML = "";

    var filtered = [];
    for (var i = 0; i < allQuestionsCache.length; i++) {
        if (allQuestionsCache[i].name.toLowerCase() === userName.toLowerCase()) {
            filtered.push(allQuestionsCache[i]);
        }
    }

    for (var k = 0; k < filtered.length; k++) {
        var item = filtered[k];
        var docId = item._docId;

        var card = document.createElement('div');
        card.className = "qa-card";

        var numLabel = "#" + (filtered.length - k);
        if (item.orderNum) {
            numLabel = "#" + item.orderNum;
        }

        var nameEl = document.createElement('div');
        nameEl.className = "qa-name";
        nameEl.innerText = numLabel + " — " + item.name;
        card.appendChild(nameEl);

        var qEl = document.createElement('div');
        qEl.className = "qa-q";
        qEl.innerText = item.question;
        card.appendChild(qEl);

        var replyInput = document.createElement('textarea');
        replyInput.className = "answer-area";
        replyInput.style.minHeight = "56px";
        replyInput.style.marginTop = "6px";
        replyInput.style.fontSize = "13px";
        replyInput.placeholder = "Javobingizni yozing...";
        if (item.answer && item.answer !== "") {
            replyInput.value = item.answer;
        }
        card.appendChild(replyInput);

        var btnRow = document.createElement('div');
        btnRow.style.display = "flex";
        btnRow.style.gap = "8px";
        btnRow.style.marginTop = "8px";

        var saveBtn = document.createElement('button');
        saveBtn.type = "button";
        saveBtn.className = "qa-refresh-btn";
        saveBtn.innerText = "Saqlash";
        saveBtn.addEventListener('click', (function (id, inputEl) {
            return function () {
                var newAns = inputEl.value.trim();
                db.collection('qa_messages').doc(id).update({
                    answer: newAns
                });
            };
        })(docId, replyInput));
        btnRow.appendChild(saveBtn);

        var delBtn = document.createElement('button');
        delBtn.type = "button";
        delBtn.className = "qa-refresh-btn";
        delBtn.style.color = "#991b1b";
        delBtn.style.borderColor = "#fca5a5";
        delBtn.innerText = "O'chirish";
        delBtn.addEventListener('click', (function (id) {
            return function () {
                if (confirm("Bu savolni o'chirmoqchimisiz?")) {
                    db.collection('qa_messages').doc(id).delete();
                }
            };
        })(docId));
        btnRow.appendChild(delBtn);

        card.appendChild(btnRow);
        listEl.appendChild(card);
    }

    // Kunlik savollarga bergan javoblarini ham ko'rsatamiz
    db.collection('daily_questions').orderBy('createdAt', 'desc').get().then(function (snap) {
        var userKey = userName.toLowerCase();
        var hasDaily = false;
        snap.forEach(function (doc) {
            var d = doc.data();
            if (d.answers && d.answers[userKey]) {
                hasDaily = true;
                var card = document.createElement('div');
                card.className = "qa-card";
                card.style.borderLeft = "3px solid #5c1010";

                var tag = document.createElement('div');
                tag.className = "qa-name";
                tag.innerText = "Kunlik savol javobi — " + userName;
                card.appendChild(tag);

                var qEl = document.createElement('div');
                qEl.className = "qa-q";
                qEl.innerText = d.question;
                card.appendChild(qEl);

                var aEl = document.createElement('div');
                aEl.className = "qa-a";
                aEl.innerText = "Javob: " + d.answers[userKey];
                card.appendChild(aEl);

                listEl.appendChild(card);
            }
        });

        if (filtered.length === 0 && !hasDaily) {
            listEl.innerHTML = '<p class="qa-empty">Bu foydalanuvchi hali savol yoki javob yubormagan.</p>';
        }
    });
}

// =========================
// ODDIY FOYDALANUVCHI UCHUN REAL-TIME SAVOLLAR (FAQAT O'ZINIKI)
// =========================
function listenToQuestions(mode) {
    if (qaUnsubscribe) {
        qaUnsubscribe();
    }

    var listEl = document.getElementById('qaList');

    qaUnsubscribe = db.collection('qa_messages')
        .orderBy('createdAt', 'desc')
        .onSnapshot(function (snapshot) {
            listEl.innerHTML = "";
            var hasMyQuestions = false;

            snapshot.forEach(function (doc) {
                var item = doc.data();

                if (item.name && playerName && item.name.toLowerCase() === playerName.toLowerCase()) {
                    hasMyQuestions = true;

                    var card = document.createElement('div');
                    card.className = "qa-card";

                    var nameEl = document.createElement('div');
                    nameEl.className = "qa-name";
                    nameEl.innerText = item.name;
                    card.appendChild(nameEl);

                    var qEl = document.createElement('div');
                    qEl.className = "qa-q";
                    qEl.innerText = item.question;
                    card.appendChild(qEl);

                    var aEl = document.createElement('div');
                    if (item.answer && item.answer !== "") {
                        aEl.className = "qa-a";
                        aEl.innerText = "Javob: " + item.answer;
                    } else {
                        aEl.className = "qa-pending";
                        aEl.innerText = "Javob kutilmoqda...";
                    }
                    card.appendChild(aEl);

                    listEl.appendChild(card);
                }
            });

            if (!hasMyQuestions) {
                listEl.innerHTML = '<p class="qa-empty">Siz hali savol yubormagansiz.</p>';
            }
        }, function () {
            listEl.innerHTML = '<p class="qa-empty">Yuklab bo\'lmadi (Firestore qoidalarini tekshiring).</p>';
        });
}

function restartGame() {
    currentIndex = 0;
    showScreen('game');
    showQuestion();
}

// Sahifa ochilganda ishga tushirish
seedLegacyQuestions();
restoreSession();

// =========================
// QOR PARCHALARI (110 ta, 6 qirrali)
// =========================
var canvas = document.getElementById('snowCanvas');
var ctx = canvas.getContext('2d');
var w = canvas.width = window.innerWidth;
var h = canvas.height = window.innerHeight;

var flakes = [];
for (var i = 0; i < 110; i++) {
    flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 8 + 4,
        vy: Math.random() * 1.4 + 0.55,
        vx: Math.random() * 0.6 - 0.3,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.025,
        alpha: Math.random() * 0.5 + 0.4
    });
}

function drawSnowflakeShape(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.angle);
    ctx.strokeStyle = "rgba(255, 255, 255, " + f.alpha + ")";
    ctx.lineWidth = 1.2;
    ctx.lineCap = "round";

    var r = f.size;

    for (var arm = 0; arm < 6; arm++) {
        ctx.rotate(Math.PI / 3);

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, -r * 0.65);
        ctx.lineTo(-r * 0.25, -r * 0.85);
        ctx.moveTo(0, -r * 0.65);
        ctx.lineTo(r * 0.25, -r * 0.85);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, -r * 0.35);
        ctx.lineTo(-r * 0.2, -r * 0.5);
        ctx.moveTo(0, -r * 0.35);
        ctx.lineTo(r * 0.2, -r * 0.5);
        ctx.stroke();
    }

    ctx.restore();
}

function drawSnow() {
    ctx.clearRect(0, 0, w, h);

    for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        drawSnowflakeShape(f);

        f.y = f.y + f.vy;
        f.x = f.x + f.vx + Math.sin(f.y * 0.01) * 0.25;
        f.angle = f.angle + f.spin;

        if (f.y > h + 15) {
            f.y = -15;
            f.x = Math.random() * w;
        }
        if (f.x > w + 15) {
            f.x = -15;
        } else if (f.x < -15) {
            f.x = w + 15;
        }
    }

    requestAnimationFrame(drawSnow);
}

window.addEventListener('resize', function () {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
});

// =========================
// ADMIN: "KIMGA?" DROPDOWN VA TEZKOR VAQT TANLASH
// =========================
var targetInputEl = document.getElementById('dailyTargetInput');
var targetDropdownEl = document.getElementById('dailyTargetDropdown');
var dailyTimeInputEl = document.getElementById('dailyTimeInput');
var dailyTimePreviewEl = document.getElementById('dailyTimePreview');

function openTargetDropdown() {
    targetDropdownEl.innerHTML = "";

    // 1-variant: Hammaga
    var allBtn = document.createElement('button');
    allBtn.type = "button";
    allBtn.className = "target-option";
    allBtn.style.fontWeight = "500";
    allBtn.innerText = "Hammaga";
    allBtn.addEventListener('click', function () {
        targetInputEl.value = "";
        targetDropdownEl.style.display = "none";
    });
    targetDropdownEl.appendChild(allBtn);

    // 2-variant: Ro'yxatdan o'tgan barcha foydalanuvchilar
    for (var i = 0; i < allUsersCache.length; i++) {
        var uName = allUsersCache[i];
        var optBtn = document.createElement('button');
        optBtn.type = "button";
        optBtn.className = "target-option";
        optBtn.innerText = uName;
        optBtn.addEventListener('click', (function (chosen) {
            return function () {
                targetInputEl.value = chosen;
                targetDropdownEl.style.display = "none";
            };
        })(uName));
        targetDropdownEl.appendChild(optBtn);
    }

    targetDropdownEl.style.display = "block";
}

targetInputEl.addEventListener('click', function (e) {
    e.stopPropagation();
    openTargetDropdown();
});

// Boshqa joyni bossa ro'yxat yopiladi
document.addEventListener('click', function (e) {
    if (e.target !== targetInputEl && !targetDropdownEl.contains(e.target)) {
        targetDropdownEl.style.display = "none";
    }
});

// datetime-local formatiga o'tkazish (YYYY-MM-DDTHH:MM)
function toLocalInputFormat(dateObj) {
    var y = dateObj.getFullYear();
    var m = String(dateObj.getMonth() + 1).padStart(2, '0');
    var d = String(dateObj.getDate()).padStart(2, '0');
    var hh = String(dateObj.getHours()).padStart(2, '0');
    var mm = String(dateObj.getMinutes()).padStart(2, '0');
    return y + "-" + m + "-" + d + "T" + hh + ":" + mm;
}

function updateTimePreview() {
    var val = dailyTimeInputEl.value;
    if (!val || val === "") {
        dailyTimePreviewEl.innerText = "Darhol chiqadi";
        return;
    }
    var chosenDate = new Date(val);
    var diff = chosenDate.getTime() - Date.now();
    if (diff <= 0) {
        dailyTimePreviewEl.innerText = "Darhol chiqadi";
    } else {
        dailyTimePreviewEl.innerText = "Ochishga: " + formatCountdown(diff) + " qoladi";
    }
}

dailyTimeInputEl.addEventListener('input', updateTimePreview);

var presetBtns = document.querySelectorAll('.quick-time-btn');
for (var p = 0; p < presetBtns.length; p++) {
    presetBtns[p].addEventListener('click', function () {
        var preset = this.getAttribute('data-preset');
        var now = new Date();

        if (preset === "now") {
            dailyTimeInputEl.value = "";
            updateTimePreview();
            return;
        }
        if (preset === "1h") {
            now.setHours(now.getHours() + 1);
        } else if (preset === "3h") {
            now.setHours(now.getHours() + 3);
        } else if (preset === "tom9") {
            now.setDate(now.getDate() + 1);
            now.setHours(9, 0, 0, 0);
        } else if (preset === "tom20") {    
            now.setDate(now.getDate() + 1);
            now.setHours(20, 0, 0, 0);
        }

        dailyTimeInputEl.value = toLocalInputFormat(now);
        updateTimePreview();
    });
}

// =========================
// 1-O'YIN: "BU YOKI U" (THIS OR THAT)
// =========================
var totPairs = [
    { a: "Qishki oqshomda issiq choy", b: "Yozgi tunda muzqaymoq" },
    { a: "Kecha (tinchlik)", b: "Tong (yangi boshlanish)" },
    { a: "Uyda film ko'rish", b: "Ko'chada sayr qilish" },
    { a: "Qor yog'ishi", b: "Yomg'ir yog'ishi" },
    { a: "Musiqa tinglash", b: "Kitob o'qish" },
    { a: "Shirinliklar", b: "Achchiq taomlar" },
    { a: "Telefon orqali yozishish", b: "Yuzma-yuz gaplashish" },
    { a: "Dengiz bo'yi", b: "Tog'lar bag'ri" },
    { a: "Kutilmagan sovg'a", b: "Samimiy maqtov" },
    { a: "Ko'k choy", b: "Qora choy" }
];

var totIndex = 0;
var totResults = [];

document.getElementById('openThisOrThatBtn').addEventListener('click', startThisOrThat);
document.getElementById('totBackArrow').addEventListener('click', goToMenu);
document.getElementById('totMenuBtn').addEventListener('click', goToMenu);
document.getElementById('totRestartBtn').addEventListener('click', startThisOrThat);

document.getElementById('totOptionA').addEventListener('click', function () {
    chooseTotOption('a');
});
document.getElementById('totOptionB').addEventListener('click', function () {
    chooseTotOption('b');
});

function startThisOrThat() {
    totIndex = 0;
    totResults = [];
    document.getElementById('totPlayBox').style.display = "block";
    document.getElementById('totFinishBox').style.display = "none";
    showScreen('thisOrThatScreen');
    showTotPair();
}

function showTotPair() {
    var pair = totPairs[totIndex];
    document.getElementById('totCounter').innerText = "Tanlov " + (totIndex + 1) + " / " + totPairs.length;
    var pct = ((totIndex + 1) / totPairs.length) * 100;
    document.getElementById('totProgressFill').style.width = pct + "%";

    document.getElementById('totOptionA').innerText = pair.a;
    document.getElementById('totOptionB').innerText = pair.b;
}

function chooseTotOption(side) {
    var pair = totPairs[totIndex];
    var chosen = pair.a;
    if (side === 'b') {
        chosen = pair.b;
    }

    totResults.push((totIndex + 1) + ") " + chosen);
    totIndex = totIndex + 1;

    if (totIndex < totPairs.length) {
        showTotPair();
    } else {
        document.getElementById('totPlayBox').style.display = "none";
        document.getElementById('totFinishBox').style.display = "block";

        var tgMsg = "🎯 Bu yoki U o'yini natijalari\n👤 Ism: " + playerName + "\n\n" + totResults.join("\n");
        sendToTelegram(tgMsg);
    }
}

// =========================
// 2-O'YIN: "SIRLI QOR SHARI / BASHORAT"
// =========================
var globePredictions = [
    "Yaqin kunlarda sizni kutilmagan, lekin juda yoqimli xabar kutmoqda ✨",
    "Bugun o'zingizga biroz ko'proq ishonish uchun eng yaxshi kun.",
    "Kimdir sizning tabassumingizni juda qadrlaydi — o'zingiz bilmasangiz ham.",
    "O'ylab yurgan kichik rejangiz o'ylaganingizdan tezroq amalga oshadi.",
    "Bugun shoshilmang — eng yaxshi qarorlar tinchlikda keladi.",
    "Yaqin orada qalbingizni isitadigan chiroyli suhbat bo'ladi.",
    "O'tmishdagi kichik xatolarni unuting, oldinda juda yaxshi kunlar bor.",
    "Siz ko'p narsaga qodirsiz, faqat birinchi qadamni tashlash kifoya.",
    "Bugungi kichik mehribonlik ertaga katta yaxshilik bo'lib qaytadi.",
    "Qishki sovuqda ham kayfiyatingizni ko'taradigan inson yoningizda."
];

document.getElementById('openGlobeBtn').addEventListener('click', openGlobeScreen);
document.getElementById('globeBackArrow').addEventListener('click', goToMenu);
document.getElementById('globeMenuBtn').addEventListener('click', goToMenu);
document.getElementById('snowGlobeBtn').addEventListener('click', shakeSnowGlobe);

function getTodayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
}

function openGlobeScreen() {
    showScreen('globeScreen');
    var savedDate = localStorage.getItem('globe_date');
    var savedText = localStorage.getItem('globe_text');
    var msgEl = document.getElementById('globeMessage');
    var noteEl = document.getElementById('globeSubNote');

    if (savedDate === getTodayKey() && savedText) {
        msgEl.innerText = savedText;
        noteEl.innerText = "Bugungi bashoratingizni ochib bo'ldingiz. Ertaga yana qaytib keling!";
    } else {
        msgEl.innerText = "Bugungi bashoratingizni olish uchun sharga bosing";
        noteEl.innerText = "";
    }
}

function shakeSnowGlobe() {
    var savedDate = localStorage.getItem('globe_date');
    var noteEl = document.getElementById('globeSubNote');
    if (savedDate === getTodayKey()) {
        noteEl.innerText = "Bugungi bashorat allaqachon ochilgan — ertaga yangisi chiqadi!";
        return;
    }

    var globeBtn = document.getElementById('snowGlobeBtn');
    var msgEl = document.getElementById('globeMessage');

    globeBtn.classList.remove('shake');
    void globeBtn.offsetWidth;
    globeBtn.classList.add('shake');

    msgEl.innerText = "Qor shari aylanmoqda...";

    setTimeout(function () {
        var idx = Math.floor(Math.random() * globePredictions.length);
        var text = globePredictions[idx];
        msgEl.innerText = text;
        noteEl.innerText = "Ertaga yana yangi bashorat chiqadi ✨";

        localStorage.setItem('globe_date', getTodayKey());
        localStorage.setItem('globe_text', text);

        var tgMsg = "🔮 Qor shari bashorati ochildi\n👤 Ism: " + playerName + "\n💬 " + text;
        sendToTelegram(tgMsg);
    }, 650);
}

drawSnow();