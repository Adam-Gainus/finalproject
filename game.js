import { fetchQuestions } from './api.js';
import { saveGame } from './stats.js';
import { router } from './router.js';

let score = 0;
let index = 0;
let questions = [];
let timer;
let timeTaken = 0;

export async function startGame(settings = {}) {
    const root = document.getElementById('app');
    
    // Show loading state
    root.innerHTML = `
        <div class="rounded-lg border border-gray-100 p-6 bg-white shadow text-center">
            <h3 class="text-lg font-semibold">Loading questions...</h3>
            <p class="mt-2 text-gray-600">Please wait while we fetch your trivia questions</p>
            <div class="mt-4">
                <div class="animate-spin w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full mx-auto"></div>
            </div>
        </div>
    `;
    
    try {
        questions = await fetchQuestions(settings);
        score = 0;
        index = 0;
        timeTaken = 0;
        showQuestion();
    } catch (error) {
        console.error('Failed to load questions:', error);
        root.innerHTML = `
            <div class="rounded-lg border border-red-100 p-6 bg-red-50 shadow text-center">
                <h3 class="text-lg font-semibold text-red-800">Failed to load questions</h3>
                <p class="mt-2 text-red-600">${error.message}</p>
                <button id="retryBtn" class="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                    Try Again
                </button>
            </div>
        `;
        document.getElementById('retryBtn').onclick = () => startGame(settings);
    }
}

function showQuestion() {
    const root = document.getElementById('app');
    const question = questions[index];
    const options = shuffle([...question.incorrect_answers, question.correct_answer]);

    // Decode HTML entities in question and answers
    const decodedQuestion = decodeHtmlEntities(question.question);
    const decodedOptions = options.map(option => decodeHtmlEntities(option));
    const decodedCorrect = decodeHtmlEntities(question.correct_answer);

    root.innerHTML = `
        <div class="rounded-lg border border-gray-100 p-6 bg-white shadow">
            <div class="flex justify-between items-center mb-4">
                <h3 class="text-lg font-semibold">Question ${index + 1}/${questions.length}</h3>
                <div id="timer" class="text-xl font-mono bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full">15</div>
            </div>
            <p class="text-gray-800 mb-6">${decodedQuestion}</p>
            <div id="answers" class="grid gap-3"></div>
        </div>
    `;

    const answersDiv = document.getElementById('answers');
    decodedOptions.forEach((option, idx) => {
        const btn = document.createElement('button');
        btn.textContent = option;
        btn.className = 'answer-btn w-full text-left px-4 py-3 rounded-md bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 transition-colors';
        btn.onclick = () => checkAnswer(option, decodedCorrect);
        answersDiv.appendChild(btn);
    });

    startTimer(15, () => nextQuestion());
}

// Helper function to decode HTML entities
function decodeHtmlEntities(text) {
    const textarea = document.createElement('textarea');
    textarea.innerHTML = text;
    return textarea.value;
}

function checkAnswer(selected, correct) {
    stopTimer();
    if (selected === correct) score++;
    nextQuestion();
}

function nextQuestion() {
    stopTimer();
    if (++index < questions.length) showQuestion();
    else endGame();
}

function endGame() {
    stopTimer();
    saveGame({
        date: Date.now(),
        score,
        total: questions.length,
        timeTaken
    });
    
    const percentage = Math.round((score / questions.length) * 100);
    const root = document.getElementById('app');
    
    root.innerHTML = `
        <div class="rounded-lg border border-gray-100 p-6 bg-white shadow text-center">
            <h2 class="text-2xl font-bold text-gray-800 mb-4">Game Complete! 🎉</h2>
            <div class="mb-6">
                <div class="text-4xl font-bold text-indigo-600 mb-2">${score} / ${questions.length}</div>
                <div class="text-lg text-gray-600">${percentage}% correct</div>
                <div class="text-sm text-gray-500 mt-2">Time: ${timeTaken} seconds</div>
            </div>
            <button id="backBtn" class="px-6 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors">
                Play Again
            </button>
        </div>
    `;
    
    document.getElementById('backBtn').onclick = () => {
        // Reset to initial state
        const app = document.getElementById('app');
        app.innerHTML = `
            <div class="rounded-lg border border-gray-100 p-6 bg-gradient-to-b from-white to-slate-50 shadow-inner text-center">
                <p class="text-gray-700">Press <strong>Start Quiz</strong> to begin. Questions and answers will appear here.</p>
            </div>
        `;
    };
}

function startTimer(seconds, onTimeout) {
    let remaining = seconds;
    const tEl = document.getElementById('timer');
    timer = setInterval(() => {
        remaining--;
        timeTaken++;
        tEl.textContent = remaining;
        if (remaining <= 0) {
            clearInterval(timer);
            onTimeout();
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(timer);
}

function shuffle(arr) {
    return arr.sort(() => Math.random() - 0.5);
}