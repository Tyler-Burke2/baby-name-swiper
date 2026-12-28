# BABY NAME SWIPER

# Activate venv: source venv/bin/activate
# Run from the project root so that swiper.db path resolves: python3 backend/app.py
# Then this in a new terminal: python3 -m http.server 5500 --directory frontend
# Then open this: http://127.0.0.1:5500


from flask import Flask, request
from database import init_database, get_database_connection
from flask_cors import CORS

# FUNCTION FOR ALL THE ENDPOINTS
def create_app():
    app = Flask(__name__)
    CORS(app)

    @app.route("/hello")
    def hello():
        return "Hello!"

    # CREATE SESSION ENDPOINT
    @app.route("/api/sessions", methods=["POST"])
    def create_session():
        # Create an empty session. Return new session_id
        connection = get_database_connection()
        cursor = connection.execute(
            "INSERT INTO session DEFAULT VALUES"
        )
        connection.commit()
        new_id = cursor.lastrowid
        connection.close()
        return {"session_id": new_id}, 201

    # GET LIST OF NAMES ENDPOINT
    @app.route("/api/names", methods=["GET"])
    def get_names():
        # Return all 100 names as JSON ordered by name_id
        connection = get_database_connection()
        rows = connection.execute(
            "SELECT name_id, name, gender FROM name ORDER BY name_id"
        ).fetchall()
        connection.close()
        names = []
        for row in rows:
            names.append({
                "name_id": row["name_id"],
                "name": row["name"],
                "gender": row["gender"]
            })
        return names

    # SAVE PLAYER SWIPES ENDPOINT
    @app.route("/api/swipes", methods=["POST"])
    def save_swipes():
        # Save a swipe from JSON: session_id, player_number, name_id, liked 
        data = request.get_json()
        session_id = data["session_id"]
        player_number = data["player_number"]
        name_id = data["name_id"]
        liked = data["liked"]

        connection = get_database_connection()
        # TODO: duplicate swipes currently crash on the UNIQUE rule
        # return a clean error instead
        connection.execute(
            "INSERT INTO swipe (session_id, player_number, name_id, liked) VALUES (?, ?, ?, ?)", (session_id,  player_number, name_id, int(liked))
        )
        connection.commit()
        connection.close()
        return {"message": "Swipe saved"}, 201

    # GET THE RESULTS ENDPOINT
    @app.route("/api/results/<int:session_id>", methods=["GET"])
    def get_results(session_id):
        # Return both liked, both passed, and split lists once both 
        # players have swiped through name list, otherwise report counts.
        connection = get_database_connection()
        row = connection.execute(
            "SELECT COUNT(*) FROM swipe WHERE session_id = ? AND player_number = 1", (session_id,)
        ).fetchone()
        count_1 = row[0]
        row = connection.execute(
            "SELECT COUNT(*) FROM swipe WHERE session_id = ? AND player_number = 2", (session_id,)
        ).fetchone()
        count_2 = row[0]
        if count_1 < 100 or count_2 < 100:
            connection.close()
            return {"complete": False, "player_1_count": count_1, "player_2_count": count_2}
        rows = connection.execute(
            """
            SELECT n.name_id, n.name, n.gender,
                s1.liked AS player_1_like,
                s2.liked AS player_2_like
            FROM name n
            JOIN swipe s1 ON s1.name_id = n.name_id AND s1.player_number = 1
            JOIN swipe s2 ON s2.name_id = n.name_id AND s2.player_number = 2
            WHERE s1.session_id = ? AND s2.session_id = ?
            ORDER BY n.name_id
            """,
            (session_id, session_id)
        ).fetchall()
        connection.close()

        both_liked = []
        both_passed = []
        split = []

        for row in rows:
            name = {"name_id": row["name_id"], "name": row["name"], "gender": row["gender"]}
            if row["player_1_like"] == 1 and row["player_2_like"] == 1:
                both_liked.append(name)
            elif row["player_1_like"] == 0 and row["player_2_like"] == 0:
                both_passed.append(name)
            else:
                split.append(name)

        return {"complete": True, "both_liked": both_liked, "both_passed": both_passed, "split": split}

    init_database()
    return app

# RUN THE FUNCTION THAT WILL CREATE THE APP
app = create_app()
if __name__ == "__main__":
    # Port 5001 because macOS AirPlay Receiver uses port 5000.
    app.run(debug=True, port=5001)