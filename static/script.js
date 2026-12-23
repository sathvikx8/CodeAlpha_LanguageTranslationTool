
async function translateText() {
    const inputText = document.getElementById("inputText").value.trim();
    const source = document.getElementById("source").value;
    const target = document.getElementById("target").value;
    const outputText = document.getElementById("outputText");
    const message = document.getElementById("message");
    const button = document.getElementById("translateBtn");

    if (!inputText) {
        message.textContent = "Please enter some text first!";
        outputText.value = "";
        return;
    }

    button.disabled = true;
    button.textContent = "Translating...";
    message.textContent = "Please wait...";
    outputText.value = "";

    try {
        const response = await fetch("/translate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text: inputText,
                source: source,
                target: target
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Translation failed");
        }

        outputText.value = data.translated_text;
        message.textContent = "Translation completed successfully!";

    } catch (error) {
        message.textContent = "Error: " + error.message;
    } finally {
        button.disabled = false;
        button.textContent = "Translate";
    }
}


// Copy translated text
async function copyText() {
    const outputText = document.getElementById("outputText").value;
    const message = document.getElementById("message");

    if (!outputText) {
        message.textContent = "No translated text to copy!";
        return;
    }

    try {
        await navigator.clipboard.writeText(outputText);
        message.textContent = "Translation copied successfully!";
    } catch (error) {
        message.textContent = "Unable to copy text.";
    }
}


// Text-to-speech functionality

function speakText() {
    const outputText = document.getElementById("outputText").value.trim();
    const target = document.getElementById("target").value;
    const message = document.getElementById("message");

    if (!outputText) {
        message.textContent = "Translate some text first!";
        return;
    }

    if (!window.speechSynthesis) {
        message.textContent = "Your browser does not support speech.";
        return;
    }

    const languageCodes = {
        en: "en-US",
        te: "te-IN",
        hi: "hi-IN",
        ta: "ta-IN",
        kn: "kn-IN",
        ml: "ml-IN",
        fr: "fr-FR",
        de: "de-DE",
        es: "es-ES",
        ja: "ja-JP"
    };

    const lang = languageCodes[target] || target;

    window.speechSynthesis.cancel();

    const speak = () => {
        const voices = window.speechSynthesis.getVoices();

        const voice = voices.find(v =>
            v.lang.toLowerCase() === lang.toLowerCase()
        );

        if (!voice) {
            message.textContent =
                "No voice installed for " + lang +
                ". Try Microsoft Edge or install a supported voice.";
            return;
        }

        const speech = new SpeechSynthesisUtterance(outputText);
        speech.voice = voice;
        speech.lang = lang;
        speech.rate = 0.85;

        speech.onstart = () => {
            message.textContent = "Playing audio...";
        };

        speech.onend = () => {
            message.textContent = "Audio completed.";
        };

        speech.onerror = (event) => {
            message.textContent = "Audio error: " + event.error;
        };

        window.speechSynthesis.speak(speech);
    };

    const voices = window.speechSynthesis.getVoices();

    if (voices.length > 0) {
        speak();
    } else {
        window.speechSynthesis.onvoiceschanged = speak;
    }
}
