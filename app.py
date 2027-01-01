from datetime import datetime
import json
import os
from flask import Flask, jsonify, request, send_from_directory

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "manifest_data.json")

app = Flask(__name__, static_folder=BASE_DIR, static_url_path="")


def load_data():
    if not os.path.exists(DATA_FILE):
        return {"logs": [], "checkins": {}}
    try:
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError):
        return {"logs": [], "checkins": {}}


def save_data(data):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


@app.route("/")
def index():
    return send_from_directory(BASE_DIR, "index.html")


@app.route("/<path:filename>")
def static_files(filename):
    return send_from_directory(BASE_DIR, filename)


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "service": "Speedboat Check-In Samarinda-Melak",
        "timestamp": datetime.now().isoformat(),
    })


@app.route("/api/logs", methods=["GET"])
def get_logs():
    data = load_data()
    return jsonify(data.get("logs", []))


@app.route("/api/checkin", methods=["POST"])
def record_checkin():
    body = request.get_json(silent=True) or {}
    boat = str(body.get("boat", "")).strip()
    seat = body.get("seat")
    method = str(body.get("method", "Web/API")).strip()

    if not boat or not seat:
        return jsonify({"error": "boat dan seat wajib diisi"}), 400

    data = load_data()
    data.setdefault("checkins", {}).setdefault(boat, {})[str(seat)] = {
        "status": "boarded",
        "speed": boat,
        "time": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "method": method,
    }
    data.setdefault("logs", []).insert(0, {
        "waktu": datetime.now().strftime("%H:%M:%S"),
        "pesan": f"BERHASIL: Kursi {seat} ({boat}) telah boarding.",
        "metode": method,
        "tipe": "success",
    })
    data["logs"] = data["logs"][:100]
    save_data(data)
    return jsonify({"status": "saved", "boat": boat, "seat": seat})


if __name__ == "__main__":
    print("Server berjalan di http://127.0.0.1:5000")
    app.run(host="0.0.0.0", port=5000, debug=True)
