// Flashcards App - Main JavaScript

// State Management
const state = {
    decks: [],
    currentDeck: null,
    currentCardIndex: 0,
    studyMode: 'study', // 'study' or 'quiz'
    isFlipped: false,
    knownCards: new Set(),
    unknownCards: new Set(),
    shuffledOrder: [],
    isShuffled: false,
    editingCardIndex: null,
    darkMode: false
};

// Sample Decks
const sampleDecks = [
    {
        id: 'spanish-101',
        title: 'Spanish Basics',
        cards: [
            { front: 'Hello', back: 'Hola' },
            { front: 'Goodbye', back: 'Adiós' },
            { front: 'Thank you', back: 'Gracias' },
            { front: 'Please', back: 'Por favor' },
            { front: 'Yes', back: 'Sí' },
            { front: 'No', back: 'No' },
            { front: 'Good morning', back: 'Buenos días' },
            { front: 'Good night', back: 'Buenas noches' },
            { front: 'How are you?', back: '¿Cómo estás?' },
            { front: 'My name is...', back: 'Me llamo...' }
        ]
    },
    {
        id: 'world-capitals',
        title: 'World Capitals',
        cards: [
            { front: 'France', back: 'Paris' },
            { front: 'Japan', back: 'Tokyo' },
            { front: 'Brazil', back: 'Brasília' },
            { front: 'Australia', back: 'Canberra' },
            { front: 'Egypt', back: 'Cairo' },
            { front: 'Canada', back: 'Ottawa' },
            { front: 'India', back: 'New Delhi' },
            { front: 'Germany', back: 'Berlin' },
            { front: 'Italy', back: 'Rome' },
            { front: 'Mexico', back: 'Mexico City' }
        ]
    },
    {
        id: 'coding-terms',
        title: 'Coding Terms',
        cards: [
            { front: 'Function', back: 'A reusable block of code that performs a specific task' },
            { front: 'Variable', back: 'A container for storing data values' },
            { front: 'Array', back: 'An ordered list of values' },
            { front: 'Object', back: 'A collection of key-value pairs' },
            { front: 'Loop', back: 'A structure that repeats a block of code' },
            { front: 'API', back: 'Application Programming Interface - allows software to communicate' },
            { front: 'JSON', back: 'JavaScript Object Notation - a data format' },
            { front: 'DOM', back: 'Document Object Model - represents the page structure' },
            { front: 'Git', back: 'A version control system for tracking code changes' },
            { front: 'Callback', back: 'A function passed as an argument to another function' }
        ]
    }
];

// DOM Elements
const elements = {
    // Views
    decksView: document.getElementById('decksView'),
    studyView: document.getElementById('studyView'),
    createView: document.getElementById('createView'),
    
    // Tabs
    tabBtns: document.querySelectorAll('.tab-btn'),
    
    // Decks
    decksGrid: document.getElementById('decksGrid'),
    addDeckBtn: document.getElementById('addDeckBtn'),
    
    // Study
    studyContainer: document.getElementById('studyContainer'),
    emptyStudy: document.getElementById('emptyStudy'),
    studyDeckName: document.getElementById('studyDeckName'),
    studyMode: document.getElementById('studyMode'),
    modeToggle: document.getElementById('modeToggle'),
    shuffleBtn: document.getElementById('shuffleBtn'),
    backToDecks: document.getElementById('backToDecks'),
    goToDecks: document.getElementById('goToDecks'),
    
    // Card
    flashcard: document.getElementById('flashcard'),
    cardFront: document.getElementById('cardFront'),
    cardBack: document.getElementById('cardBack'),
    prevCard: document.getElementById('prevCard'),
    nextCard: document.getElementById('nextCard'),
    markKnown: document.getElementById('markKnown'),
    markUnknown: document.getElementById('markUnknown'),
    
    // Progress
    progressFill: document.getElementById('progressFill'),
    progressText: document.getElementById('progressText'),
    knownCount: document.getElementById('knownCount'),
    unknownCount: document.getElementById('unknownCount'),
    
    // Quiz
    quizInputContainer: document.getElementById('quizInputContainer'),
    quizInput: document.getElementById('quizInput'),
    checkAnswer: document.getElementById('checkAnswer'),
    
    // Create
    newDeckTitle: document.getElementById('newDeckTitle'),
    cardsToAdd: document.getElementById('cardsToAdd'),
    addCardForm: document.getElementById('addCardForm'),
    saveDeck: document.getElementById('saveDeck'),
    
    // Modals
    addDeckModal: document.getElementById('addDeckModal'),
    modalDeckTitle: document.getElementById('modalDeckTitle'),
    confirmDeck: document.getElementById('confirmDeck'),
    cancelDeck: document.getElementById('cancelDeck'),
    editCardModal: document.getElementById('editCardModal'),
    editCardFront: document.getElementById('editCardFront'),
    editCardBack: document.getElementById('editCardBack'),
    saveEdit: document.getElementById('saveEdit'),
    cancelEdit: document.getElementById('cancelEdit'),
    deleteCard: document.getElementById('deleteCard'),
    
    // Theme
    themeToggle: document.getElementById('themeToggle')
};

// Initialization
function init() {
    loadDecks();
    loadTheme();
    renderDecks();
    setupEventListeners();
}

// Load decks from localStorage or use sample decks
function loadDecks() {
    const saved = localStorage.getItem('flashcards_decks');
    if (saved) {
        state.decks = JSON.parse(saved);
    } else {
        state.decks = [...sampleDecks];
        saveDecks();
    }
}

// Save decks to localStorage
function saveDecks() {
    localStorage.setItem('flashcards_decks', JSON.stringify(state.decks));
}

// Load theme preference
function loadTheme() {
    const saved = localStorage.getItem('flashcards_darkMode');
    if (saved === 'true') {
        state.darkMode = true;
        document.documentElement.setAttribute('data-theme', 'dark');
        elements.themeToggle.textContent = '☀️';
    }
}

// Toggle theme
function toggleTheme() {
    state.darkMode = !state.darkMode;
    if (state.darkMode) {
        document.documentElement.setAttribute('data-theme', 'dark');
        elements.themeToggle.textContent = '☀️';
    } else {
        document.documentElement.removeAttribute('data-theme');
        elements.themeToggle.textContent = '🌙';
    }
    localStorage.setItem('flashcards_darkMode', state.darkMode);
}

// Render decks grid
function renderDecks() {
    elements.decksGrid.innerHTML = '';
    
    state.decks.forEach(deck => {
        const card = document.createElement('div');
        card.className = 'deck-card';
        card.innerHTML = `
            <h3>${escapeHtml(deck.title)}</h3>
            <div class="deck-stats">${deck.cards.length} cards</div>
            <div class="deck-actions">
                <button class="btn-primary study-deck" data-id="${deck.id}">Study</button>
                <button class="btn-secondary edit-deck" data-id="${deck.id}">Edit</button>
            </div>
        `;
        elements.decksGrid.appendChild(card);
    });
    
    // Add event listeners to deck buttons
    document.querySelectorAll('.study-deck').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            startStudy(btn.dataset.id);
        });
    });
    
    document.querySelectorAll('.edit-deck').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            editDeck(btn.dataset.id);
        });
    });
}

// Start studying a deck
function startStudy(deckId) {
    const deck = state.decks.find(d => d.id === deckId);
    if (!deck || deck.cards.length === 0) {
        alert('This deck has no cards!');
        return;
    }
    
    state.currentDeck = deck;
    state.currentCardIndex = 0;
    state.isFlipped = false;
    state.knownCards.clear();
    state.unknownCards.clear();
    state.shuffledOrder = [...Array(deck.cards.length).keys()];
    state.isShuffled = false;
    
    elements.studyDeckName.textContent = deck.title;
    elements.emptyStudy.classList.add('hidden');
    elements.studyContainer.classList.remove('hidden');
    
    updateCard();
    updateProgress();
    updateStats();
    
    switchTab('study');
}

// Get current card index (respects shuffle)
function getCurrentIndex() {
    if (state.isShuffled) {
        return state.shuffledOrder[state.currentCardIndex];
    }
    return state.currentCardIndex;
}

// Update card display
function updateCard() {
    if (!state.currentDeck) return;
    
    const index = getCurrentIndex();
    const card = state.currentDeck.cards[index];
    
    elements.cardFront.textContent = card.front;
    elements.cardBack.textContent = card.back;
    elements.flashcard.classList.remove('flipped');
    state.isFlipped = false;
    
    // Reset quiz input
    elements.quizInput.value = '';
    elements.quizInput.classList.remove('correct', 'incorrect');
}

// Update progress bar
function updateProgress() {
    if (!state.currentDeck) return;
    
    const total = state.currentDeck.cards.length;
    const current = state.currentCardIndex + 1;
    const percentage = (current / total) * 100;
    
    elements.progressFill.style.width = `${percentage}%`;
    elements.progressText.textContent = `${current} / ${total}`;
}

// Update stats
function updateStats() {
    elements.knownCount.textContent = `Known: ${state.knownCards.size}`;
    elements.unknownCount.textContent = `Unknown: ${state.unknownCards.size}`;
}

// Flip card
function flipCard() {
    if (state.studyMode === 'quiz' && !state.isFlipped) {
        // In quiz mode, only flip after checking answer
        return;
    }
    state.isFlipped = !state.isFlipped;
    elements.flashcard.classList.toggle('flipped', state.isFlipped);
}

// Next card
function nextCard() {
    if (!state.currentDeck) return;
    
    if (state.currentCardIndex < state.currentDeck.cards.length - 1) {
        state.currentCardIndex++;
        updateCard();
        updateProgress();
    } else {
        // Loop back to start
        state.currentCardIndex = 0;
        updateCard();
        updateProgress();
    }
}

// Previous card
function prevCard() {
    if (!state.currentDeck) return;
    
    if (state.currentCardIndex > 0) {
        state.currentCardIndex--;
        updateCard();
        updateProgress();
    } else {
        // Loop to end
        state.currentCardIndex = state.currentDeck.cards.length - 1;
        updateCard();
        updateProgress();
    }
}

// Mark card as known
function markKnown() {
    if (!state.currentDeck) return;
    
    const index = getCurrentIndex();
    state.knownCards.add(index);
    state.unknownCards.delete(index);
    updateStats();
    
    // Visual feedback
    elements.flashcard.classList.add('pulse');
    setTimeout(() => elements.flashcard.classList.remove('pulse'), 300);
    
    nextCard();
}

// Mark card as unknown
function markUnknown() {
    if (!state.currentDeck) return;
    
    const index = getCurrentIndex();
    state.unknownCards.add(index);
    state.knownCards.delete(index);
    updateStats();
    
    // Visual feedback
    elements.flashcard.classList.add('shake');
    setTimeout(() => elements.flashcard.classList.remove('shake'), 400);
    
    nextCard();
}

// Toggle shuffle
function toggleShuffle() {
    state.isShuffled = !state.isShuffled;
    
    if (state.isShuffled) {
        // Fisher-Yates shuffle
        for (let i = state.shuffledOrder.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [state.shuffledOrder[i], state.shuffledOrder[j]] = [state.shuffledOrder[j], state.shuffledOrder[i]];
        }
        elements.shuffleBtn.style.background = 'var(--accent-primary)';
        elements.shuffleBtn.style.color = 'white';
    } else {
        state.shuffledOrder = [...Array(state.currentDeck.cards.length).keys()];
        elements.shuffleBtn.style.background = '';
        elements.shuffleBtn.style.color = '';
    }
    
    state.currentCardIndex = 0;
    updateCard();
    updateProgress();
}

// Toggle study mode
function toggleStudyMode() {
    if (state.studyMode === 'study') {
        state.studyMode = 'quiz';
        elements.studyMode.textContent = 'Quiz Mode';
        elements.modeToggle.textContent = 'Switch to Study';
        elements.quizInputContainer.classList.remove('hidden');
        elements.flashcard.style.cursor = 'default';
    } else {
        state.studyMode = 'study';
        elements.studyMode.textContent = 'Study Mode';
        elements.modeToggle.textContent = 'Switch to Quiz';
        elements.quizInputContainer.classList.add('hidden');
        elements.flashcard.style.cursor = 'pointer';
    }
    updateCard();
}

// Check quiz answer
function checkQuizAnswer() {
    const userAnswer = elements.quizInput.value.trim().toLowerCase();
    if (!userAnswer) return;
    
    const index = getCurrentIndex();
    const correctAnswer = state.currentDeck.cards[index].back.toLowerCase();
    
    if (userAnswer === correctAnswer || correctAnswer.includes(userAnswer)) {
        elements.quizInput.classList.add('correct');
        elements.quizInput.classList.remove('incorrect');
        flipCard();
        setTimeout(() => {
            markKnown();
        }, 1500);
    } else {
        elements.quizInput.classList.add('incorrect');
        elements.quizInput.classList.remove('correct');
        flipCard();
        setTimeout(() => {
            markUnknown();
        }, 1500);
    }
}

// Switch tab
function switchTab(tabName) {
    elements.tabBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    
    if (tabName === 'decks') {
        elements.decksView.classList.add('active');
    } else if (tabName === 'study') {
        elements.studyView.classList.add('active');
        if (!state.currentDeck) {
            elements.studyContainer.classList.add('hidden');
            elements.emptyStudy.classList.remove('hidden');
        }
    } else if (tabName === 'create') {
        elements.createView.classList.add('active');
    }
}

// Add card form row
function addCardFormRow() {
    const row = document.createElement('div');
    row.className = 'card-form';
    row.innerHTML = `
        <input type="text" class="card-front-input" placeholder="Front (question/term)">
        <input type="text" class="card-back-input" placeholder="Back (answer/definition)">
    `;
    elements.cardsToAdd.appendChild(row);
}

// Save new deck
function saveNewDeck() {
    const title = elements.newDeckTitle.value.trim();
    if (!title) {
        alert('Please enter a deck title');
        return;
    }
    
    const cards = [];
    const rows = elements.cardsToAdd.querySelectorAll('.card-form');
    
    rows.forEach(row => {
        const front = row.querySelector('.card-front-input').value.trim();
        const back = row.querySelector('.card-back-input').value.trim();
        if (front && back) {
            cards.push({ front, back });
        }
    });
    
    if (cards.length === 0) {
        alert('Please add at least one card');
        return;
    }
    
    const newDeck = {
        id: 'deck-' + Date.now(),
        title,
        cards
    };
    
    state.decks.push(newDeck);
    saveDecks();
    renderDecks();
    
    // Reset form
    elements.newDeckTitle.value = '';
    elements.cardsToAdd.innerHTML = `
        <div class="card-form">
            <input type="text" class="card-front-input" placeholder="Front (question/term)">
            <input type="text" class="card-back-input" placeholder="Back (answer/definition)">
        </div>
    `;
    
    alert('Deck created successfully!');
    switchTab('decks');
}

// Edit deck
function editDeck(deckId) {
    const deck = state.decks.find(d => d.id === deckId);
    if (!deck) return;
    
    // Populate create form with deck data
    elements.newDeckTitle.value = deck.title;
    elements.cardsToAdd.innerHTML = '';
    
    deck.cards.forEach((card, index) => {
        const row = document.createElement('div');
        row.className = 'card-form';
        row.innerHTML = `
            <input type="text" class="card-front-input" value="${escapeHtml(card.front)}" placeholder="Front">
            <input type="text" class="card-back-input" value="${escapeHtml(card.back)}" placeholder="Back">
        `;
        elements.cardsToAdd.appendChild(row);
    });
    
    // Change save button to update
    elements.saveDeck.textContent = 'Update Deck';
    elements.saveDeck.onclick = () => updateDeck(deckId);
    
    switchTab('create');
}

// Update existing deck
function updateDeck(deckId) {
    const title = elements.newDeckTitle.value.trim();
    if (!title) {
        alert('Please enter a deck title');
        return;
    }
    
    const cards = [];
    const rows = elements.cardsToAdd.querySelectorAll('.card-form');
    
    rows.forEach(row => {
        const front = row.querySelector('.card-front-input').value.trim();
        const back = row.querySelector('.card-back-input').value.trim();
        if (front && back) {
            cards.push({ front, back });
        }
    });
    
    if (cards.length === 0) {
        alert('Please add at least one card');
        return;
    }
    
    const deckIndex = state.decks.findIndex(d => d.id === deckId);
    if (deckIndex !== -1) {
        state.decks[deckIndex] = { ...state.decks[deckIndex], title, cards };
        saveDecks();
        renderDecks();
        
        // Reset form and button
        elements.newDeckTitle.value = '';
        elements.cardsToAdd.innerHTML = `
            <div class="card-form">
                <input type="text" class="card-front-input" placeholder="Front (question/term)">
                <input type="text" class="card-back-input" placeholder="Back (answer/definition)">
            </div>
        `;
        elements.saveDeck.textContent = 'Save Deck';
        elements.saveDeck.onclick = saveNewDeck;
        
        alert('Deck updated successfully!');
        switchTab('decks');
    }
}

// Show add deck modal
function showAddDeckModal() {
    elements.modalDeckTitle.value = '';
    elements.addDeckModal.classList.remove('hidden');
}

// Hide add deck modal
function hideAddDeckModal() {
    elements.addDeckModal.classList.add('hidden');
}

// Create deck from modal
function createDeckFromModal() {
    const title = elements.modalDeckTitle.value.trim();
    if (!title) {
        alert('Please enter a deck title');
        return;
    }
    
    const newDeck = {
        id: 'deck-' + Date.now(),
        title,
        cards: []
    };
    
    state.decks.push(newDeck);
    saveDecks();
    renderDecks();
    hideAddDeckModal();
    
    // Switch to create tab to add cards
    editDeck(newDeck.id);
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Setup event listeners
function setupEventListeners() {
    // Tabs
    elements.tabBtns.forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    
    // Theme
    elements.themeToggle.addEventListener('click', toggleTheme);
    
    // Decks
    elements.addDeckBtn.addEventListener('click', showAddDeckModal);
    
    // Study
    elements.backToDecks.addEventListener('click', () => switchTab('decks'));
    elements.goToDecks.addEventListener('click', () => switchTab('decks'));
    elements.flashcard.addEventListener('click', flipCard);
    elements.prevCard.addEventListener('click', prevCard);
    elements.nextCard.addEventListener('click', nextCard);
    elements.markKnown.addEventListener('click', markKnown);
    elements.markUnknown.addEventListener('click', markUnknown);
    elements.shuffleBtn.addEventListener('click', toggleShuffle);
    elements.modeToggle.addEventListener('click', toggleStudyMode);
    elements.checkAnswer.addEventListener('click', checkQuizAnswer);
    elements.quizInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') checkQuizAnswer();
    });
    
    // Create
    elements.addCardForm.addEventListener('click', addCardFormRow);
    elements.saveDeck.addEventListener('click', saveNewDeck);
    
    // Modals
    elements.confirmDeck.addEventListener('click', createDeckFromModal);
    elements.cancelDeck.addEventListener('click', hideAddDeckModal);
    elements.cancelEdit.addEventListener('click', () => {
        elements.editCardModal.classList.add('hidden');
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (elements.studyView.classList.contains('active') && state.currentDeck) {
            if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                flipCard();
            } else if (e.key === 'ArrowLeft') {
                prevCard();
            } else if (e.key === 'ArrowRight') {
                nextCard();
            } else if (e.key === 'k' || e.key === 'K') {
                markKnown();
            } else if (e.key === 'u' || e.key === 'U') {
                markUnknown();
            }
        }
    });
    
    // Close modals on backdrop click
    elements.addDeckModal.addEventListener('click', (e) => {
        if (e.target === elements.addDeckModal) hideAddDeckModal();
    });
    elements.editCardModal.addEventListener('click', (e) => {
        if (e.target === elements.editCardModal) {
            elements.editCardModal.classList.add('hidden');
        }
    });
}

// Start the app
document.addEventListener('DOMContentLoaded', init);
