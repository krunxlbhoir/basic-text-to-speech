const synthesis = window.speechSynthesis;
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();

const textInput = document.getElementById("textInput");
const voiceSelect = document.getElementById("voiceSelect");
const speedSelect = document.getElementById("speedSelect");
const micStatus = document.getElementById("micStatus");

// --- Tab Logic ---
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn, .tab-content').forEach(el => el.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.target).classList.add('active');
    });
});

// --- Speech Synthesis (TTS) ---
function loadVoices() {
    let voices = synthesis.getVoices();
    voiceSelect.innerHTML = voices
        .map(voice => `<option value="${voice.name}">${voice.name} (${voice.lang})</option>`)
        .join('');

    // Requirement: Default to "Albert" if available
    const albert = voices.find(v => v.name.includes("Albert"));
    if (albert) voiceSelect.value = albert.name;
}

// Fixed: voiceschanged doesn't fire on all browsers immediately
synthesis.onvoiceschanged = loadVoices;
loadVoices();

document.getElementById("textToSpeechButton").addEventListener("click", () => {
    const text = textInput.value;
    if (!text) return alert("Please enter some text!");

    synthesis.cancel(); // Stop current speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = synthesis.getVoices().find(v => v.name === voiceSelect.value);
    utterance.rate = parseFloat(speedSelect.value);
    
    synthesis.speak(utterance);
});

// --- Speech Recognition (STT) ---
recognition.continuous = false;
recognition.lang = 'en-US';

document.getElementById("micButton").addEventListener("click", () => {
    recognition.start();
    micStatus.innerText = "Listening...";
    micStatus.style.color = "#ef4444";
});

recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    textInput.value = transcript;
    micStatus.innerText = "Finished recording";
    micStatus.style.color = "var(--text-muted)";
};

if (!("SpeechRecognition" in window || "webkitSpeechRecognition" in window)) {
    alert("Speech Recognition is not supported in this browser.");
}


recognition.onerror = (event) => {
    console.error("Speech Error:", event.error);

    if (event.error === "network") {
        micStatus.innerText = "Network error. Use HTTPS or localhost.";
    } else if (event.error === "not-allowed") {
        micStatus.innerText = "Microphone permission denied.";
    } else if (event.error === "no-speech") {
        micStatus.innerText = "No speech detected. Try again.";
    } else {
        micStatus.innerText = `Error: ${event.error}`;
    }

    micStatus.style.color = "#ef4444";
};
