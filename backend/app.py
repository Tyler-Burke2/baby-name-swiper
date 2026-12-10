from flask import Flask
from database import init_database


def create_app():
    app = Flask(__name__)
    @app.route("/hello")
    def hello():
       return "Hello!"
    init_database()
    return app

app = create_app()
if __name__ == "__main__":
    app.run(debug=True)

