# backend/run.py
from app import create_app
from app.db import get_db
from flask import jsonify

app = create_app()

@app.route("/ping_db", methods=["GET"])
def ping_db():
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute("SELECT 1")
        alive = (cur.fetchone()[0] == 1)
        return jsonify(db_alive=alive)
    except Exception as e:
        return jsonify(error=str(e)), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)
