import './style.css'

const sourceText = document.getElementById('source-text');
const targetText = document.getElementById('target-text');
const sourceLangSelect = document.getElementById('source-lang-select');
const targetLangSelect = document.getElementById('target-lang-select');
const translateBtn = document.getElementById('translate-btn');
const swapBtn = document.getElementById('swap-btn');
const charCount = document.getElementById('char-count');
const loader = document.getElementById('loader');

// Action Buttons
const copySourceBtn = document.getElementById('copy-source');
const copyTargetBtn = document.getElementById('copy-target');
const speakSourceBtn = document.getElementById('speak-source');
const speakTargetBtn = document.getElementById('speak-target');

const languages = {
    "en": "English",
    "es": "Spanish",
    "fr": "French",
    "de": "German",
    "it": "Italian",
    "pt": "Portuguese",
    "ru": "Russian",
    "ja": "Japanese",
    "zh-CN": "Chinese (Simplified)",
    "hi": "Hindi",
    "ar": "Arabic",
    "ko": "Korean",
    "nl": "Dutch",
    "tr": "Turkish",
    "pl": "Polish",
    "vi": "Vietnamese"
};

// Initialize
function init() {
    populateLanguages();
    setupEventListeners();
}

function populateLanguages() {
    sourceLangSelect.innerHTML = '';
    targetLangSelect.innerHTML = '';

    for (const [code, name] of Object.entries(languages)) {
        const optionSource = document.createElement('option');
        optionSource.value = code;
        optionSource.textContent = name;
        sourceLangSelect.appendChild(optionSource);

        const optionTarget = document.createElement('option');
        optionTarget.value = code;
        optionTarget.textContent = name;
        targetLangSelect.appendChild(optionTarget);
    }

    // Set defaults
    sourceLangSelect.value = 'en';
    targetLangSelect.value = 'es';
}

function setupEventListeners() {
    translateBtn.addEventListener('click', translateText);
    swapBtn.addEventListener('click', swapLanguages);

    sourceText.addEventListener('input', () => {
        charCount.textContent = sourceText.value.length;
    });

    copySourceBtn.addEventListener('click', () => copyToClipboard(sourceText.value));
    copyTargetBtn.addEventListener('click', () => copyToClipboard(targetText.textContent));

    speakSourceBtn.addEventListener('click', () => speakText(sourceText.value, sourceLangSelect.value));
    speakTargetBtn.addEventListener('click', () => speakText(targetText.textContent, targetLangSelect.value));
}

async function translateText() {
    const text = sourceText.value.trim();
    if (!text) return;

    const sourceLang = sourceLangSelect.value;
    const targetLang = targetLangSelect.value;

    loader.classList.remove('hidden');
    targetText.textContent = ''; // Clear previous

    try {
        // Using Google Translate 'gtx' endpoint (unofficial free tier for demo)
        const apiUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;

        const response = await fetch(apiUrl);
        const data = await response.json();

        // Google API returns nested arrays where data[0][0][0] is the translated text
        // It might return multiple segments, so we join them
        if (data && data[0]) {
            const translatedText = data[0].map(segment => segment[0]).join('');
            targetText.textContent = translatedText;
        } else {
            targetText.textContent = "Translation failed.";
        }
    } catch (error) {
        console.error("Fetch error:", error);
        targetText.textContent = "Network error. Please try again.";
    } finally {
        loader.classList.add('hidden');
    }
}

function swapLanguages() {
    const tempLang = sourceLangSelect.value;
    sourceLangSelect.value = targetLangSelect.value;
    targetLangSelect.value = tempLang;

    const tempText = sourceText.value;
    sourceText.value = targetText.textContent;
    targetText.textContent = tempText;

    charCount.textContent = sourceText.value.length;
}

function copyToClipboard(text) {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
        // Could add a toast notification here
        console.log("Copied to clipboard");
    }).catch(err => {
        console.error("Failed to copy:", err);
    });
}

function speakText(text, lang) {
    if (!text) return;

    // Cancel previous speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    // MyMemory uses codes like 'en-GB', which usually work for SpeechSynthesis
    utterance.lang = lang;

    window.speechSynthesis.speak(utterance);
}

// Start
init();
