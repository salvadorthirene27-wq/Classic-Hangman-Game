// We store our list of words, their categories, and hints in an array.
// Each item is an object with three properties: word, category, and hint.
const words = [
    // Science words
    { word: "ASTRONOMY", category: "Science", hint: "The study of stars, planets, and space." },
    { word: "PHOTOSYNTHESIS", category: "Science", hint: "Process by which plants make their own food." },
    { word: "GRAVITY", category: "Science", hint: "The force that attracts a body towards the center of the earth." },
    { word: "MOLECULE", category: "Science", hint: "A group of atoms bonded together." },
    { word: "EVOLUTION", category: "Science", hint: "The process by which different kinds of living organisms are thought to have developed." },
    // Web Development words
    { word: "JAVASCRIPT", category: "Web Development", hint: "A programming language commonly used to create interactive effects within web browsers." },
    { word: "FRONTEND", category: "Web Development", hint: "The part of a website that the user interacts with directly." },
    { word: "RESPONSIVE", category: "Web Development", hint: "A design approach that makes web pages render well on a variety of devices and window or screen sizes." },
    { word: "FRAMEWORK", category: "Web Development", hint: "A platform for developing software applications." },
    { word: "LOCALHOST", category: "Web Development", hint: "The default name representing the local computer address." },
    // Math words
    { word: "ALGEBRA", category: "Math", hint: "The part of mathematics in which letters and other general symbols are used to represent numbers and quantities." },
    { word: "GEOMETRY", category: "Math", hint: "The branch of mathematics concerned with the properties and relations of points, lines, surfaces, solids, and higher dimensional analogs." },
    { word: "CALCULUS", category: "Math", hint: "The mathematical study of continuous change." },
    { word: "EQUATION", category: "Math", hint: "A statement that the values of two mathematical expressions are equal." },
    { word: "FRACTION", category: "Math", hint: "A numerical quantity that is not a whole number." }
];

// Variables to keep track of the game's current state
let currentWordObj; // Stores the current word object being played
let guessedLetters = []; // Array to remember all the letters the player has guessed so far
let mistakes = 0; // Number of incorrect guesses
const MAX_MISTAKES = 6; // Maximum allowed incorrect guesses before losing

// Finding HTML elements on the page so we can change them with JavaScript
const wordDisplay = document.getElementById('word-display');
const keyboardContainer = document.getElementById('keyboard');
const mistakeCounter = document.getElementById('mistake-counter');
const hintDisplay = document.getElementById('hint');
// querySelectorAll finds all elements that match the class name '.man'
const hangmanParts = document.querySelectorAll('.man'); 
const modalOverlay = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');
const modalWord = document.getElementById('modal-word');
const modalIcon = document.getElementById('modal-icon');
const nextWordBtn = document.getElementById('next-word-btn');
const modalContent = document.querySelector('.modal-content');

// This function prepares everything needed to start a new game
function initGame() {
    // 1. Reset game state variables back to their starting values
    guessedLetters = [];
    mistakes = 0;
    
    // 2. Pick a random word from our 'words' array
    // Math.random() gives a decimal number between 0 and 1, which we multiply by the array's length.
    // Math.floor rounds it down to a whole number to use as a valid index.
    const randomIndex = Math.floor(Math.random() * words.length);
    currentWordObj = words[randomIndex];
    
    // 3. Update the hint text on the screen using string concatenation (joining strings with +)
    // (This replaces the old backtick template strings that used $ signs)
    hintDisplay.textContent = "Category: " + currentWordObj.category + " - Hint: " + currentWordObj.hint;
    
    // 4. Update the mistake counter on the screen
    updateMistakeCounter();
    
    // 5. Hide all the hangman drawing parts by removing the 'visible' class
    for (let i = 0; i < hangmanParts.length; i++) {
        hangmanParts[i].classList.remove('visible');
    }
    
    // 6. Hide the Game Over / Victory popup modal
    modalOverlay.classList.remove('active');
    
    // 7. Show the blank spaces for the new word and create the keyboard buttons
    renderWord();
    renderKeyboard();
}

// Updates the text that shows how many mistakes have been made
function updateMistakeCounter() {
    // We combine the strings and variables using the + operator
    mistakeCounter.textContent = "Mistakes: " + mistakes + " / " + MAX_MISTAKES;
}

// Draws the blank spaces for the word, and fills in letters that were guessed correctly
function renderWord() {
    // First, clear any existing letters in the display
    wordDisplay.innerHTML = "";
    
    // Split the current word into an array of individual letters
    const lettersOfWord = currentWordObj.word.split("");
    
    // Loop through each letter in the word
    for (let i = 0; i < lettersOfWord.length; i++) {
        const letter = lettersOfWord[i];
        
        // Create a new div element for the letter box
        const letterBox = document.createElement('div');
        letterBox.classList.add('letter-box');
        
        // If the player has already guessed this letter, show it
        if (guessedLetters.includes(letter)) {
            letterBox.textContent = letter;
        } else {
            // Otherwise, keep it blank
            letterBox.textContent = "";
        }
        
        // Add this letter box to the screen inside our word display container
        wordDisplay.appendChild(letterBox);
    }
}

// Creates the on-screen keyboard buttons from A to Z
function renderKeyboard() {
    // Clear out any old buttons
    keyboardContainer.innerHTML = "";
    
    // Character codes for A to Z are 65 to 90
    for (let i = 65; i <= 90; i++) {
        // Convert the number (like 65) into a letter (like 'A')
        const letter = String.fromCharCode(i);
        
        // Create a button element
        const button = document.createElement('button');
        button.classList.add('key');
        button.textContent = letter;
        
        // When this button is clicked, run the handleGuess function for this letter
        button.addEventListener('click', function() {
            handleGuess(letter);
        });
        
        // Add the button to the keyboard container on the screen
        keyboardContainer.appendChild(button);
    }
}

// Processes a letter guess when a player clicks a button or types on the keyboard
function handleGuess(letter) {
    // Check if the game is over, or if the letter was already guessed. If so, do nothing.
    if (guessedLetters.includes(letter) || mistakes >= MAX_MISTAKES || checkWin()) {
        return;
    }
    
    // Add the newly guessed letter to our array
    guessedLetters.push(letter);
    
    // Find the on-screen button that matches the guessed letter
    const buttons = document.querySelectorAll('.key');
    let clickedBtn = null;
    for (let i = 0; i < buttons.length; i++) {
        if (buttons[i].textContent === letter) {
            clickedBtn = buttons[i];
            break;
        }
    }
    
    // Check if the guessed letter is inside the current word
    if (currentWordObj.word.includes(letter)) {
        // Correct guess!
        if (clickedBtn) {
            clickedBtn.classList.add('correct');
            clickedBtn.disabled = true; // Disable the button so it can't be clicked again
        }
        
        // Redraw the word to show the newly revealed letters
        renderWord();
        
        // Check if the player has won the game
        if (checkWin()) {
            gameOver(true); // true means victory
        }
    } else {
        // Incorrect guess!
        if (clickedBtn) {
            clickedBtn.classList.add('incorrect');
            clickedBtn.disabled = true;
        }
        
        // Increase the mistake count and update the screen
        mistakes++;
        updateMistakeCounter();
        drawHangman();
        
        // Check if the player has reached the maximum allowed mistakes
        if (mistakes >= MAX_MISTAKES) {
            gameOver(false); // false means defeat
        }
    }
}

// Shows the next part of the hangman drawing when a mistake is made
function drawHangman() {
    if (mistakes > 0 && mistakes <= MAX_MISTAKES) {
        // Calculate which part to show. For 1 mistake, it shows '.part-0', etc.
        const className = ".part-" + (mistakes - 1);
        const partElement = document.querySelector(className);
        
        // If we found the element, make it visible
        if (partElement) {
            partElement.classList.add('visible');
        }
    }
}

// Checks if the player has revealed all the letters in the word
function checkWin() {
    const lettersOfWord = currentWordObj.word.split("");
    
    // We check every letter in the word to see if it is in our guessedLetters array
    for (let i = 0; i < lettersOfWord.length; i++) {
        const letter = lettersOfWord[i];
        if (!guessedLetters.includes(letter)) {
            // If even one letter is missing, they haven't won yet
            return false;
        }
    }
    
    // If we checked every letter and none are missing, the player wins!
    return true;
}

// Ends the game, showing a popup with the result
function gameOver(isVictory) {
    // Show the modal overlay
    modalOverlay.classList.add('active');
    
    // Show what the actual word was
    modalWord.textContent = currentWordObj.word;
    
    // Reset any extra classes on the modal content box
    modalContent.className = 'modal-content';
    
    if (isVictory) {
        // What happens if they win
        modalIcon.innerHTML = '🏆';
        modalTitle.textContent = 'You Won!';
        modalContent.classList.add('victory');
    } else {
        // What happens if they lose
        modalIcon.innerHTML = '';
        
        // Create a copy of the hangman SVG drawing to show inside the popup
        const hangmanSvg = document.querySelector('.hangman-svg');
        const clonedSvg = hangmanSvg.cloneNode(true);
        clonedSvg.style.maxWidth = '120px';
        clonedSvg.style.margin = '0 auto';
        
        // Make all parts of the copied hangman visible
        const parts = clonedSvg.querySelectorAll('.man');
        for (let i = 0; i < parts.length; i++) {
            parts[i].classList.add('visible');
        }
        
        // Add the drawing to the popup
        modalIcon.appendChild(clonedSvg);
        modalTitle.textContent = 'Game Over';
        modalContent.classList.add('defeat');
    }
}

// Allow the user to play by typing on their physical keyboard
window.addEventListener('keydown', function(event) {
    // If the game over popup is showing, ignore keyboard input
    if (modalOverlay.classList.contains('active')) {
        return;
    }
    
    // Get the key they pressed and make it uppercase (e.g., 'a' becomes 'A')
    const letter = event.key.toUpperCase();
    
    // Check if the key is a valid letter from A to Z
    // We use a regular expression: ^ means start, [A-Z] means any uppercase letter, $ means end
    if (/^[A-Z]$/.test(letter)) {
        handleGuess(letter);
    }
});

// When the "Next Word" button is clicked in the popup, start a new game
nextWordBtn.addEventListener('click', initGame);

// Run this function once when the page loads to start the very first game
initGame();
