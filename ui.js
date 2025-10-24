import { startGame } from './game.js';
import { showStats } from './stats.js';
import { router } from './router.js';
import { fetchCategories } from './api.js';

const root = document.getElementById('app');

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

export async function renderSetupPage() {
    root.innerHTML = `
    <h2>Trivia Setup</h2>
    <label>Category:</label>
    <select id="category"></select>
    <label>Difficulty:</label>
    <select id="difficulty">
        <option value="">Any Difficulty</option>
        <option value="easy">Easy</option>
        <option value="medium">Medium</option>
        <option value="hard">Hard</option>
    </select>
    <label>Type:</label>
    <select id="type">
        <option value="">Any Type</option>
        <option value="multiple">Multiple Choice</option>
        <option value="boolean">True / False</option>
    </select>
    <label>Number of Questions:</label>
    <input type="number" id="amount" value="10" min="1" max="50"/>
    <button id="startBtn">Start Game</button>
    <button id="statsBtn">View Stats</button>
    `;

    const categories = await fetchCategories();
    const categorySelect = document.getElementById('category');
    categorySelect.innerHTML = `<option value="">Any Category</option>` +
        categories.map(cat => `<option value="${cat.id}">${escapeHtml(cat.name)}</option>`).join('');

    document.getElementById('startBtn').addEventListener('click', () => {
        const options = {
            amount: document.getElementById('amount').value,
            category: document.getElementById('category').value,
            difficulty: document.getElementById('difficulty').value,
            type: document.getElementById('type').value,
        };
        router.go('game', options);
    });
    
    document.getElementById('statsBtn').addEventListener('click', () => {
        router.go('stats');
    });
}

export function renderStatsPage() {
    showStats(root);
}