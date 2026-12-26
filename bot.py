import os
import re
import threading
from flask import Flask, request, jsonify
import telebot

BOT_TOKEN = "9148037999:AAFmMUVQr9D1NZ7hYnyNDV8VuizLUt8vMJY"
ADMIN_ID = 8954570167

bot = telebot.TeleBot(BOT_TOKEN)
app = Flask(__name__)

# Barcha savol-javoblar ro'yxati
qa_list = []

# Xabar ID -> savol ID bog'lanishi
reply_map = {}


def add_cors(resp):
    resp.headers.add("Access-Control-Allow-Origin", "*")
    resp.headers.add("Access-Control-Allow-Headers", "Content-Type")
    resp.headers.add("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
    return resp


@app.route("/", methods=["GET"])
def home():
    return "Bot ishlayapti!", 200


@app.route("/questions", methods=["GET", "OPTIONS"])
def get_questions():
    if request.method == "OPTIONS":
        return add_cors(jsonify({"ok": True})), 200
    return add_cors(jsonify(qa_list[::-1])), 200


@app.route("/send_question", methods=["POST", "OPTIONS"])
def send_question():
    if request.method == "OPTIONS":
        return add_cors(jsonify({"ok": True})), 200

    data = request.get_json() or {}
    name = str(data.get("name", "Noma'lum")).strip()
    question = str(data.get("question", "")).strip()

    if question == "":
        return add_cors(jsonify({"ok": False, "error": "Savol bo'sh"})), 400

    qa_id = len(qa_list) + 1
    qa_item = {
        "id": qa_id,
        "name": name,
        "question": question,
        "answer": ""
    }
    qa_list.append(qa_item)

    text = "❓ Yangi savol #" + str(qa_id) + "\n" + "👤 Ism: " + name + "\n\n" + "💬 " + question + "\n\n(Shunga Reply qilib javob yozing — u saytda chiqadi)"
    sent_msg = bot.send_message(ADMIN_ID, text)
    reply_map[sent_msg.message_id] = qa_id

    return add_cors(jsonify({"ok": True, "id": qa_id})), 200


@bot.message_handler(commands=["start"])
def handle_start(message):
    bot.reply_to(message, "Salom! Saytdan kelgan savollarga shu yerdan Reply qilib javob bersangiz, javobingiz saytda ko'rinadi.")


@bot.message_handler(func=lambda m: int(m.chat.id) == ADMIN_ID and m.reply_to_message is not None)
def handle_admin_reply(message):
    replied_msg = message.reply_to_message
    qa_id = reply_map.get(replied_msg.message_id)

    # Agar reply_map da topilmasa, xabar matnidagi "#1" raqamidan topamiz
    if qa_id is None and replied_msg.text:
        match = re.search(r"#(\d+)", replied_msg.text)
        if match:
            qa_id = int(match.group(1))

    if qa_id is None:
        bot.reply_to(message, "⚠️ Bu savolning raqami topilmadi.")
        return

    found = False
    for item in qa_list:
        if item["id"] == qa_id:
            item["answer"] = message.text.strip()
            found = True
            break

    if found:
        bot.reply_to(message, "✅ Javob saytga joylandi! (#" + str(qa_id) + ")")
    else:
        bot.reply_to(message, "⚠️ Server qayta ishga tushgani uchun #" + str(qa_id) + " savol ro'yxatdan o'chib ketgan.")


def run_bot():
    bot.infinity_polling(skip_pending=True)


if __name__ == "__main__":
    t = threading.Thread(target=run_bot)
    t.daemon = True
    t.start()

    port = int(os.environ.get("PORT", 10000))
    app.run(host="0.0.0.0", port=port)