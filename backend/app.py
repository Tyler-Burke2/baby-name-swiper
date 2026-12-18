from flask import Flask
from database import init_database, get_database_connection

def create_app():
    app = Flask(__name__)

    @app.route("/hello")
    def hello():
        return "Hello!"

    @app.route("/api/sessions", methods=["POST"])
    def create_session():
        connection = get_database_connection()
        cursor = connection.execute(
            "INSERT INTO session DEFAULT VALUES"
        )
        connection.commit()
        new_id = cursor.lastrowid
        connection.close()
        return {"session_id": new_id}, 201
    
    @app.route("/api/names", methods=["GET"])
    def get_names():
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

    init_database()
    return app

app = create_app()
if __name__ == "__main__":
    app.run(debug=True, port=5001)

