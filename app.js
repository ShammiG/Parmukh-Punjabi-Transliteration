// Globals
let currentLang = "punjabi";
let isEnglishMode = false;
const textArea = document.getElementById('textInput');
const langSelect = document.getElementById('languageSelect');
const modeToggleBtn = document.getElementById('modeToggleBtn');
const counterDisplay = document.getElementById('counterDisplay');
const numberToggleBtn = document.getElementById('numberToggleBtn');
let isEnglishNumbers = true;

// Number Toggle Logic
numberToggleBtn.addEventListener('click', () => {
    isEnglishNumbers = !isEnglishNumbers;
    if (isEnglishNumbers) {
        numberToggleBtn.innerHTML = "Numbers: English";
        numberToggleBtn.className = "status-btn neutral-status";
    } else {
        numberToggleBtn.innerHTML = "Numbers: Native";
        numberToggleBtn.className = "status-btn active-status";
    }
    textArea.focus();
});

// Initialize PramukhIME
window.addEventListener('DOMContentLoaded', () => {
    if (typeof pramukhIME !== 'undefined' && typeof PramukhIndic !== 'undefined') {
        pramukhIME.addKeyboard(PramukhIndic);
        pramukhIME.setLanguage(currentLang, 'pramukhindic');
        pramukhIME.enable();
    } else {
        console.error("PramukhIME library is not loaded. Check file paths.");
    }
});

// --- SPLIT VIRTUAL KEYBOARD LOGIC ---
const topQuickBar = document.getElementById('topQuickBar');
const virtualKeyboard = document.getElementById('virtualKeyboard');

// Top Bar: Numbers, Vowels & Matras
const topKeyboards = {
    punjabi: [
        ['੧', '੨', '੩', '੪', '੫', '੬', '੭', '੮', '੯', '੦'],
        ['ਾ', 'ਿ', 'ੀ', 'ੁ', 'ੂ', 'ੇ', 'ੈ', 'ੋ', 'ੌ', 'ਂ', 'ੰ', 'ੱ', '|']
    ]
};

// Side Panel: Ek Onkar, Consonants & Spacebar
const sideKeyboards = {
    punjabi: [
        ['ੴ'],
        ['ੳ', 'ਅ', 'ੲ', 'ਸ', 'ਹ'],
        ['ਕ', 'ਖ', 'ਗ', 'ਘ', 'ਙ'],
        ['ਚ', 'ਛ', 'ਜ', 'ਝ', 'ਞ'],
        ['ਟ', 'ਠ', 'ਡ', 'ਢ', 'ਣ'],
        ['ਤ', 'ਥ', 'ਦ', 'ਧ', 'ਨ'],
        ['ਪ', 'ਫ', 'ਬ', 'ਭ', 'ਮ'],
        ['ਯ', 'ਰ', 'ਲ', 'ਵ', 'ੜ'],
        ['ਸ਼', 'ਖ਼', 'ਗ਼', 'ਜ਼', 'ਫ਼', 'ਲ਼'],
        ['SPACE']
    ]
};

// Helper function to create a clickable key
function createKeyButton(char) {
    let btn = document.createElement('button');
    btn.className = 'kb-key';
    
    if (char === 'SPACE') {
        btn.classList.add('kb-space');
        btn.innerText = 'Space';
    } else {
        btn.innerText = char;
    }
    
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        let start = textArea.selectionStart;
        let end = textArea.selectionEnd;
        let text = textArea.value;
        let insertChar = char === 'SPACE' ? ' ' : char;
        
        textArea.value = text.substring(0, start) + insertChar + text.substring(end);
        textArea.selectionStart = textArea.selectionEnd = start + insertChar.length;
        textArea.focus();
        updateCounters();
    });
    
    return btn;
}

// Render both the Top Bar and Side Panel
// Render both the Top Bar and Side Panel
function renderVirtualKeyboard(lang) {
    topQuickBar.innerHTML = '';
    virtualKeyboard.innerHTML = '';
    
    let topLayout = topKeyboards[lang];
    let sideLayout = sideKeyboards[lang];
    
    // 1. Handle Top Quick Bar (Always show if language supports it)
    if (topLayout) {
        topQuickBar.classList.remove('hidden'); // Force show
        topLayout.forEach(row => {
            let rowDiv = document.createElement('div');
            rowDiv.className = 'kb-row';
            row.forEach(char => rowDiv.appendChild(createKeyButton(char)));
            topQuickBar.appendChild(rowDiv);
        });
    } else {
        topQuickBar.classList.add('hidden'); // Hide if e.g. English is selected
    }

    // 2. Handle Side Panel
    if (!sideLayout) {
        virtualKeyboard.innerHTML = '<p style="text-align:center; color:var(--text-muted);">No virtual keyboard available for this language yet.</p>';
        return;
    }

    sideLayout.forEach(row => {
        let rowDiv = document.createElement('div');
        rowDiv.className = 'kb-row';
        row.forEach(char => rowDiv.appendChild(createKeyButton(char)));
        virtualKeyboard.appendChild(rowDiv);
    });
}

// Toggle Keyboard Visibility (Toggles ONLY the Side panel)
const keyboardPanel = document.getElementById('keyboardPanel');
const toggleVirtualKb = document.getElementById('toggleVirtualKb');
const closeKbBtn = document.getElementById('closeKbBtn');

toggleVirtualKb.addEventListener('click', () => {
    keyboardPanel.classList.toggle('hidden');
});

closeKbBtn.addEventListener('click', () => {
    keyboardPanel.classList.add('hidden');
});

// Dropdown Language Change
langSelect.addEventListener('change', function() {
    currentLang = this.value;
    isEnglishMode = false;
    
    if (currentLang === 'english' || currentLang === 'readableenglish') {
        pramukhIME.setLanguage('english', 'pramukhime');
        modeToggleBtn.innerHTML = `Mode: ${langSelect.options[langSelect.selectedIndex].text}`;
        modeToggleBtn.className = "status-btn neutral-status";
        isEnglishMode = true;
    } else {
        pramukhIME.setLanguage(currentLang, 'pramukhindic');
        modeToggleBtn.innerHTML = `Mode: ${langSelect.options[langSelect.selectedIndex].text}`;
        modeToggleBtn.className = "status-btn active-status";
    }
    textArea.focus();
    renderVirtualKeyboard(currentLang);
});

// Mode Toggle (F9 or Button)
modeToggleBtn.addEventListener('click', function() {
    if(currentLang === 'english' || currentLang === 'readableenglish') return;
    
    if (!isEnglishMode) {
        pramukhIME.setLanguage('english', 'pramukhime');
        modeToggleBtn.innerHTML = "Mode: English";
        modeToggleBtn.className = "status-btn neutral-status";
        isEnglishMode = true;
    } else {
        pramukhIME.setLanguage(currentLang, 'pramukhindic');
        modeToggleBtn.innerHTML = `Mode: ${langSelect.options[langSelect.selectedIndex].text}`;
        modeToggleBtn.className = "status-btn active-status";
        isEnglishMode = false;
    }
    textArea.focus();
});

// --- LIVE TYPING NUMBER INTERCEPTOR ---
textArea.addEventListener('keypress', function(e) {
    // Only intercept if we are live typing in a native language AND want English numbers
    if (typingMode === 'character' && !isEnglishMode && isEnglishNumbers) {
        
        // If the user pressed a digit between 0 and 9
        if (/[0-9]/.test(e.key)) {
            e.preventDefault();
            e.stopPropagation(); // Block PramukhIME from seeing this keystroke
            
            let start = this.selectionStart;
            let end = this.selectionEnd;
            
            // Inject the English number manually
            this.value = this.value.substring(0, start) + e.key + this.value.substring(end);
            this.selectionStart = this.selectionEnd = start + 1;
            updateCounters();
        }
    }
}, true); // `true` forces it to run before the engine catches it

function safeConvert(text) {
    if (!isEnglishNumbers) return pramukhIME.convert(text); // Native behavior
    
    // Split text by numbers, convert only the text parts, and glue them back together!
    let parts = text.split(/([0-9]+)/);
    let result = '';
    for (let i = 0; i < parts.length; i++) {
        if (/[0-9]+/.test(parts[i])) {
            result += parts[i]; // Keep English numbers
        } else {
            result += pramukhIME.convert(parts[i]); // Translate the words
        }
    }
    return result;
}

// Update Transliteration (Update Button)
document.getElementById('updateTextBtn').addEventListener('click', function() {
    if (currentLang === 'english' || currentLang === 'readableenglish') return;
    let currentText = textArea.value;
    if(currentText.trim() !== '') {
        let convertedText = safeConvert(currentText); // <--- CHANGED TO safeConvert
        textArea.value = convertedText;
        updateCounters();
    }
    textArea.focus();
});

// --- TYPING MODES LOGIC ---
let typingMode = document.querySelector('input[name="typingMode"]:checked').value;
const modeRadios = document.querySelectorAll('input[name="typingMode"]');

modeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
        typingMode = e.target.value;
        if (typingMode === 'character') {
            pramukhIME.enable();
        } else {
            pramukhIME.disable();
        }
        textArea.focus();
    });
});

window.addEventListener('DOMContentLoaded', () => {
    if (typingMode !== 'character' && typeof pramukhIME !== 'undefined') {
        setTimeout(() => pramukhIME.disable(), 100);
    }
    renderVirtualKeyboard(currentLang);
});

// Word by Word Translation Logic
textArea.addEventListener('keyup', function(e) {
    if (typingMode === 'word' && !isEnglishMode && currentLang !== 'english' && currentLang !== 'readableenglish') {
        if (e.key === ' ' || e.key === 'Enter') {
            let cursorPos = this.selectionStart;
            let textBeforeSpace = this.value.substring(0, cursorPos - 1);
            let lastSpace = textBeforeSpace.lastIndexOf(' ');
            let lastNewline = textBeforeSpace.lastIndexOf('\n');
            let wordStart = Math.max(lastSpace, lastNewline) + 1;
            let word = textBeforeSpace.substring(wordStart);
            
            if (word.trim().length > 0) {
                let convertedWord = safeConvert(word); // <--- CHANGED TO safeConvert
                let textAfterSpace = this.value.substring(cursorPos - 1);
                this.value = this.value.substring(0, wordStart) + convertedWord + textAfterSpace;
                let newCursorPos = wordStart + convertedWord.length + 1;
                this.selectionStart = this.selectionEnd = newCursorPos;
                updateCounters();
            }
        }
    }
});

// Counters
function updateCounters() {
    let text = textArea.value;
    let charCount = text.length;
    let wordCount = text.split(/\s+/).filter(word => word.length > 0).length;
    counterDisplay.innerText = `Words: ${wordCount} | Chars: ${charCount}`;
}
textArea.addEventListener('input', updateCounters);

// Theme Toggle
const themeToggleBtn = document.getElementById('themeToggleBtn');
themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    if(document.body.classList.contains('dark-mode')) {
        themeToggleBtn.innerText = '☀️ Light Mode';
    } else {
        themeToggleBtn.innerText = '🌙 Dark Mode';
    }
});

// Utility Buttons
document.getElementById('copyBtn').addEventListener('click', function() {
    textArea.select();
    document.execCommand('copy');
});

document.getElementById('clearBtn').addEventListener('click', function() {
    textArea.value = '';
    updateCounters();
    textArea.focus();
});

document.getElementById('printBtn').addEventListener('click', function() {
    let printWindow = window.open('', '', 'width=800,height=600');
    printWindow.document.write(`
        <html><head>
        <title>Print Document</title>
        <style>body { font-family: 'Raavi', 'Gurmukhi MN', Arial, sans-serif; font-size: 20px; white-space: pre-wrap; padding: 20px; }</style>
        </head><body>
    `);
    printWindow.document.write(textArea.value);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
});

document.getElementById('downloadTxtBtn').addEventListener('click', function() {
    let blob = new Blob([textArea.value], { type: 'text/plain' });
    let link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'Typing_Document.txt';
    link.click();
});

document.getElementById('downloadDocxBtn').addEventListener('click', function() {
    let sourceHTML = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'><head><meta charset='utf-8'></head><body>" + 
                     "<div style=\"font-family: 'Raavi', 'Arial Unicode MS'; font-size: 16pt;\">" + 
                     textArea.value.replace(/\n/g, "<br>") + "</div></body></html>";
    let source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    let link = document.createElement("a");
    link.href = source;
    link.download = 'Typing_Document.doc';
    link.click();
});