import os
import threading
from flask import Flask, request, jsonify
import telebot

# =========================
# SOZLAMALAR
# =========================
BOT_TOKEN = "9148037999:AAFmMUVQr9D1NZ7hYnyNDV8VuizLUt8vMJY"
ADMIN_ID = 8954570167

bot = telebot.TeleBot(BOT_TOKEN)
app = Flask(__name__)

# Oxirgi /start bosgan foydalanuvchi va Reply bog'lanishi
last_user_id = None
message_map = {}  # {admin_ga_kelgan_msg_id: user_chat_id}


# =========================
# TELEGRAM BOT HANDLERLARI
# =========================
@bot.message_handler(commands=['start'])
def handle_start(message):
    global last_user_id
    chat_id = message.chat.id

    if chat_id != ADMIN_ID:
        last_user_id = chat_id
        bot.send_message(
            chat_id,
            "Salom! Saytda yozib qoldirgan savollaringizga javoblar shu yerga keladi."
        )
        bot.send_message(
            ADMIN_ID,
            f"🔔 Yangi foydalanuvchi /start bosdi (ID: {chat_id})"
        )
    else:
        bot.send_message(
            chat_id,
            "Bot ishlayapti. Kelgan savolga Reply qilib javob yozing."
        )


@bot.message_handler(func=lambda message: message.chat.id == ADMIN_ID)
def handle_admin_reply(message):
    if message.reply_to_message:
        original_id = message.reply_to_message.message_id
        if original_id in message_map:
            target_chat_id = message_map[original_id]
            bot.send_message(target_chat_id, f"💬 Javob:\n\n{message.text}")
            bot.send_message(ADMIN_ID, "✅ Javobingiz yuborildi.")
        else:
            bot.send_message(ADMIN_ID, "Bu xabar kimga tegishli ekanini topolmadim.")
    else:
        bot.send_message(ADMIN_ID, "Javob yuborish uchun savol xabariga Reply qiling.")


# =========================
# SAYTDAN SAVOL QABUL QILISH
# =========================
@app.route('/send_question', methods=['POST', 'OPTIONS'])
def send_question():
    if request.method == 'OPTIONS':
        return jsonify({"ok": True}), 200

    data = request.get_json()
    if not data:
        return jsonify({"ok": False}), 400

    name = data.get("name", "Noma'lum")
    question = data.get("question", "").strip()

    if question == "":
        return jsonify({"ok": False}), 400

    text = f"❓ YANGI SAVOL\n👤 Ism: {name}\n\n💬 {question}"
    sent_msg = bot.send_message(ADMIN_ID, text)

    if last_user_id is not None:
        message_map[sent_msg.message_id] = last_user_id

    return jsonify({"ok": True}), 200


@app.route('/')
def home():
    return "Bot serveri ishlayapti."


@app.after_request
def add_cors(response):
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type'
    response.headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS'
    return response


# =========================
# ISHGA TUSHIRISH
# =========================
def run_bot():
    bot.infinity_polling()


if __name__ == "__main__":
    t = threading.Thread(target=run_bot)
    t.start()
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)