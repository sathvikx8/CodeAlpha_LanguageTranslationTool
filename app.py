
import os
import requests
from flask import Flask, render_template, request, jsonify

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(
    __name__,
    template_folder=os.path.join(BASE_DIR, "templates"),
    static_folder=os.path.join(BASE_DIR, "static")
)

API_URL = "https://api.mymemory.translated.net/get"


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/translate", methods=["POST"])
def translate():
    try:
        data = request.get_json(silent=True) or {}

        text = data.get("text", "").strip()
        source = data.get("source", "en")
        target = data.get("target", "te")

        if not text:
            return jsonify({"error": "Please enter some text."}), 400

        if source == "auto":
            return jsonify({
                "error": "Please select the source language."
            }), 400

        if source == target:
            return jsonify({"translated_text": text})

        if len(text.encode("utf-8")) > 500:
            return jsonify({
                "error": "Please enter text within 500 bytes."
            }), 400

        params = {
            "q": text,
            "langpair": f"{source}|{target}",
            "mt": "1"
        }

        response = requests.get(
            API_URL,
            params=params,
            timeout=20
        )

        response.raise_for_status()
        result = response.json()

        if result.get("responseStatus") != 200:
            return jsonify({
                "error": result.get(
                    "responseDetails",
                    "Translation service failed."
                )
            }), 502

        translated_text = result.get(
            "responseData", {}
        ).get("translatedText", "")

        if not translated_text:
            return jsonify({
                "error": "No translation was returned."
            }), 502

        return jsonify({
            "translated_text": translated_text
        })

    except requests.exceptions.Timeout:
        return jsonify({
            "error": "Translation service timed out. Try again."
        }), 504

    except requests.exceptions.RequestException as e:
        return jsonify({
            "error": "Unable to connect to translation service.",
            "details": str(e)
        }), 502

    except Exception as e:
        return jsonify({
            "error": str(e)
        }), 500


if __name__ == "__main__":
    app.run(debug=True)
