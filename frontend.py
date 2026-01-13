from flask import Flask, render_template, request, redirect, url_for
import requests

app = Flask(__name__)

# URL backend AI xử lý nhận diện hành vi bạo lực
BACKEND_API = "http://localhost:8000/predict"

@app.route("/", methods=["GET", "POST"])
def index():
    result = None
    confidence = None

    if request.method == "POST":
        file = request.files.get("image")
        if file:
            files = {"file": (file.filename, file.stream, file.mimetype)}
            response = requests.post(BACKEND_API, files=files)
            if response.status_code == 200:
                data = response.json()
                result = data.get("label")
                confidence = data.get("confidence")

    return render_template("index.html", result=result, confidence=confidence)

if __name__ == "__main__":
    app.run(debug=True)
