from flask import Flask, render_template, request
import requests

app = Flask(__name__)

BACKEND_API = "http://localhost:8000/predict"

@app.route("/", methods=["GET", "POST"])
def index():
    result = None
    confidence = None

    if request.method == "POST":
        image = request.files.get("image")
        if image:
            files = {
                "file": (image.filename, image.stream, image.mimetype)
            }
            r = requests.post(BACKEND_API, files=files)
            if r.status_code == 200:
                data = r.json()
                result = data.get("label")
                confidence = data.get("confidence")

    return render_template(
        "index.html",
        result=result,
        confidence=confidence
    )

if __name__ == "__main__":
    app.run(debug=True)
