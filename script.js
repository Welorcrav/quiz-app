// =========================
// SOZLAMALAR
// =========================
var SECRET_PIN = "1205";
var ADMIN_NAME = "welor";
var ADMIN_PIN = "1909";

var BOT_TOKEN = "9148037999:AAFmMUVQr9D1NZ7hYnyNDV8VuizLUt8vMJY";
var CHAT_ID = "8954570167";
var RENDER_API_URL = "https://quiz-app-oae6.onrender.com/send_question";
var QUESTIONS_API_URL = "https://quiz-app-oae6.onrender.com/questions";

// =========================
// SAVOLLAR RO'YXATI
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

// =========================
// EKRANLARNI ALMASHISH FUNKSIYASI
// =========================
function showScreen(screenId) {
    document.getElementById('gate').style.display = "none";
    document.getElementById('menu').style.display = "none";
    document.getElementById('game').style.display = "none";
    document.getElementById('askScreen').style.display = "none";
    document.getElementById('finish').style.display = "none";
    document.getElementById('adminScreen').style.display = "none";

    document.getElementById(screenId).style.display = "block";
}

// =========================
// SAHIFA OCHILGANDA LOGINNI TIKLASH
// =========================
function restoreSession() {
    var role = localStorage.getItem('quiz_role');
    var savedName = localStorage.getItem('quiz_name');

    if (role === "admin") {
        showScreen('adminScreen');
        loadAdminQuestions();
    } else if (role === "user" && savedName) {
        playerName = savedName;
        document.getElementById('menuGreeting').innerText = "Salom, " + playerName;
        document.getElementById('playerNameDisplay').innerText = playerName;
        document.getElementById('finishTitle').innerText = "Rahmat, " + playerName;
        showScreen('menu');
    } else {
        showScreen('gate');
    }
}

// =========================
// HODISALARNI ULASH
// =========================
document.getElementById('loginBtn').addEventListener('click', checkPin);
document.getElementById('startQuizBtn').addEventListener('click', startQuiz);
document.getElementById('openAskBtn').addEventListener('click', openAskScreen);
document.getElementById('nextBtn').addEventListener('click', submitAnswer);
document.getElementById('sendQuestionBtn').addEventListener('click', sendUserQuestion);
document.getElementById('backFromGameBtn').addEventListener('click', goToMenu);
document.getElementById('backFromAskBtn').addEventListener('click', goToMenu);
document.getElementById('goToAskFromFinishBtn').addEventListener('click', openAskScreen);
document.getElementById('restartBtn').addEventListener('click', restartGame);
document.getElementById('refreshQaBtn').addEventListener('click', loadQuestions);
document.getElementById('adminRefreshBtn').addEventListener('click', loadAdminQuestions);
document.getElementById('adminLogoutBtn').addEventListener('click', function () {
    localStorage.removeItem('quiz_role');
    localStorage.removeItem('quiz_name');
    document.getElementById('nameField').value = "";
    document.getElementById('pinField').value = "";
    showScreen('gate');
});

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

    // Agar admin (welor / 1909) bo'lsa -> Admin paneli ochiladi
    if (nameVal.toLowerCase() === ADMIN_NAME && pinVal === ADMIN_PIN) {
        err.innerText = "";
        localStorage.setItem('quiz_role', 'admin');
        localStorage.setItem('quiz_name', ADMIN_NAME);
        showScreen('adminScreen');
        loadAdminQuestions();
        return;
    }

    // Oddiy foydalanuvchi (1205)
    if (pinVal === SECRET_PIN) {
        err.innerText = "";
        playerName = nameVal;
        localStorage.setItem('quiz_role', 'user');
        localStorage.setItem('quiz_name', playerName);
        document.getElementById('menuGreeting').innerText = "Salom, " + playerName;
        document.getElementById('playerNameDisplay').innerText = playerName;
        document.getElementById('finishTitle').innerText = "Rahmat, " + playerName;
        showScreen('menu');
    } else {
        err.innerText = "Kod noto'g'ri.";
        document.getElementById('pinField').value = "";
    }
}

function goToMenu() {
    document.getElementById('userQuestionMsg').innerText = "";
    showScreen('menu');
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
    loadQuestions();
}

// =========================
// SAVOL-JAVOB MANTIQI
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

    fetch(RENDER_API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            name: playerName,
            question: qText
        })
    }).then(function (res) {
        if (res.ok) {
            document.getElementById('userQuestionInput').value = "";
            statusEl.style.color = "#185936";
            statusEl.innerText = "Savolingiz yuborildi! Javob shu yerda chiqadi.";
            loadQuestions();
        } else {
            statusEl.style.color = "#991b1b";
            statusEl.innerText = "Yuborishda xatolik bo'ldi.";
        }
    }).catch(function () {
        statusEl.style.color = "#991b1b";
        statusEl.innerText = "Server bilan bog'lanib bo'lmadi.";
    });
}

// =========================
// SAYTDAGI SAVOL-JAVOBLAR (FOYDALANUVCHI)
// =========================
function loadQuestions() {
    var listEl = document.getElementById('qaList');
    fetch(QUESTIONS_API_URL)
        .then(function (res) {
            return res.json();
        })
        .then(function (items) {
            listEl.innerHTML = "";
            if (!items || items.length === 0) {
                listEl.innerHTML = '<p class="qa-empty">Hozircha savollar yo\'q.</p>';
                return;
            }
            for (var i = 0; i < items.length; i++) {
                var item = items[i];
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
        })
        .catch(function () {
            listEl.innerHTML = '<p class="qa-empty">Yuklab bo\'lmadi.</p>';
        });
}

// =========================
// ADMIN PANELI SAVOL-JAVOBLAR (WELOR / 1909)
// =========================
function loadAdminQuestions() {
    var listEl = document.getElementById('adminQaList');
    fetch(QUESTIONS_API_URL)
        .then(function (res) {
            return res.json();
        })
        .then(function (items) {
            listEl.innerHTML = "";
            if (!items || items.length === 0) {
                listEl.innerHTML = '<p class="qa-empty">Hozircha savollar yo\'q.</p>';
                return;
            }
            for (var i = 0; i < items.length; i++) {
                var item = items[i];
                var card = document.createElement('div');
                card.className = "qa-card";

                var nameEl = document.createElement('div');
                nameEl.className = "qa-name";
                nameEl.innerText = "#" + item.id + " — " + item.name;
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
                    aEl.innerText = "Javob berilmagan (Telegram'da Reply qiling)";
                }
                card.appendChild(aEl);

                listEl.appendChild(card);
            }
        })
        .catch(function () {
            listEl.innerHTML = '<p class="qa-empty">Yuklab bo\'lmadi.</p>';
        });
}

function restartGame() {
    currentIndex = 0;
    showScreen('game');
    showQuestion();
}

// Sahifa ochilishi bilan sessiyani tekshirish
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

drawSnow();