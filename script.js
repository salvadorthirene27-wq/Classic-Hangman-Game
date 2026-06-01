const words = [
    // Science
    { word: "ASTRONOMY", category: "Science", hint: "The study of stars, planets, and space." },
    { word: "PHOTOSYNTHESIS", category: "Science", hint: "Process by which plants make their own food." },
    { word: "GRAVITY", category: "Science", hint: "The force that attracts a body towards the center of the earth." },
    { word: "MOLECULE", category: "Science", hint: "A group of atoms bonded together." },
    { word: "EVOLUTION", category: "Science", hint: "The process by which different kinds of living organisms are thought to have developed." },
    // Web Development
    { word: "JAVASCRIPT", category: "Web Development", hint: "A programming language commonly used to create interactive effects within web browsers." },
    { word: "FRONTEND", category: "Web Development", hint: "The part of a website that the user interacts with directly." },
    { word: "RESPONSIVE", category: "Web Development", hint: "A design approach that makes web pages render well on a variety of devices and window or screen sizes." },
    { word: "FRAMEWORK", category: "Web Development", hint: "A platform for developing software applications." },
    { word: "LOCALHOST", category: "Web Development", hint: "The default name representing the local computer address." },
    // Math
    { word: "ALGEBRA", category: "Math", hint: "The part of mathematics in which letters and other general symbols are used to represent numbers and quantities." },
    { word: "GEOMETRY", category: "Math", hint: "The branch of mathematics concerned with the properties and relations of points, lines, surfaces, solids, and higher dimensional analogs." },
    { word: "CALCULUS", category: "Math", hint: "The mathematical study of continuous change." },
    { word: "EQUATION", category: "Math", hint: "A statement that the values of two mathematical expressions are equal." },
    { word: "FRACTION", category: "Math", hint: "A numerical quantity that is not a whole number." }
];

let currentWordObj;
let guessedLetters = [];
let mistakes = 0;
const MAX_MISTAKES = 6;

// DOM Elements
const wordDisplay = document.getElementById('word-display');
const keyboardContainer = document.getElementById('keyboard');
const mistakeCounter = document.getElementById('mistake-counter');
const hintDisplay = document.getElementById('hint');
const hangmanParts = document.querySelectorAll('.man');
const modalOverlay = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');
const modalWord = document.getElementById('modal-word');
const modalIcon = document.getElementById('modal-icon');
const nextWordBtn = document.getElementById('next-word-btn');
const modalContent = document.querySelector('.modal-content');

// Initialize Game
function initGame() {
    // Reset state
    guessedLetters = [];
    mistakes = 0;
    
    // Pick random word
    currentWordObj = words[Math.floor(Math.random() * words.length)];
    
    // Update UI
    hintDisplay.textContent = `Category: ${currentWordObj.category} - Hint: ${currentWordObj.hint}`;
    updateMistakeCounter();
    
    // Hide hangman parts
    hangmanParts.forEach(part => part.classList.remove('visible'));
    
    // Hide modal
    modalOverlay.classList.remove('active');
    
    // Render word and keyboard
    renderWord();
    renderKeyboard();
}

function updateMistakeCounter() {
    mistakeCounter.textContent = `Mistakes: ${mistakes} / ${MAX_MISTAKES}`;
}

function renderWord() {
    wordDisplay.innerHTML = '';
    currentWordObj.word.split('').forEach(letter => {
        const letterBox = document.createElement('div');
        letterBox.classList.add('letter-box');
        if (guessedLetters.includes(letter)) {
            letterBox.textContent = letter;
        } else {
            letterBox.textContent = '';
        }
        wordDisplay.appendChild(letterBox);
    });
}

function renderKeyboard() {
    keyboardContainer.innerHTML = '';
    for (let i = 65; i <= 90; i++) {
        const letter = String.fromCharCode(i);
        const button = document.createElement('button');
        button.classList.add('key');
        button.textContent = letter;
        button.addEventListener('click', () => handleGuess(letter));
        keyboardContainer.appendChild(button);
    }
}

function handleGuess(letter) {
    if (guessedLetters.includes(letter) || mistakes >= MAX_MISTAKES || checkWin()) return;
    
    guessedLetters.push(letter);
    
    const buttons = document.querySelectorAll('.key');
    const clickedBtn = Array.from(buttons).find(btn => btn.textContent === letter);
    
    if (currentWordObj.word.includes(letter)) {
        clickedBtn.classList.add('correct');
        clickedBtn.disabled = true;
        renderWord();
        if (checkWin()) {
            gameOver(true);
        }
    } else {
        clickedBtn.classList.add('incorrect');
        clickedBtn.disabled = true;
        mistakes++;
        updateMistakeCounter();
        drawHangman();
        if (mistakes >= MAX_MISTAKES) {
            gameOver(false);
        }
    }
}

function drawHangman() {
    if (mistakes > 0 && mistakes <= MAX_MISTAKES) {
        document.querySelector(`.part-${mistakes - 1}`).classList.add('visible');
    }
}

function checkWin() {
    return currentWordObj.word.split('').every(letter => guessedLetters.includes(letter));
}

function gameOver(isVictory) {
    modalOverlay.classList.add('active');
    modalWord.textContent = currentWordObj.word;
    
    modalContent.className = 'modal-content'; // reset classes
    
    if (isVictory) {
        modalIcon.innerHTML = '🏆';
        modalTitle.textContent = 'You Won!';
        modalContent.classList.add('victory');
    } else {
        modalIcon.innerHTML = '';
        const clonedSvg = document.querySelector('.hangman-svg').cloneNode(true);
        clonedSvg.style.maxWidth = '120px';
        clonedSvg.style.margin = '0 auto';
        clonedSvg.querySelectorAll('.man').forEach(part => part.classList.add('visible'));
        modalIcon.appendChild(clonedSvg);
        modalTitle.textContent = 'Game Over';
        modalContent.classList.add('defeat');
    }
}

// Physical keyboard support
window.addEventListener('keydown', (e) => {
    if (modalOverlay.classList.contains('active')) return;
    
    const letter = e.key.toUpperCase();
    if (/^[A-Z]$/.test(letter)) {
        handleGuess(letter);
    }
});

// Next word button
nextWordBtn.addEventListener('click', initGame);

// Start game initially
initGame();
