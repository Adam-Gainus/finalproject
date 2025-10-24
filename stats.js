let games = [];
export function initStats() {
    games = JSON.parse(localStorage.getItem('triviaStats') || '[]');
}

export function saveGame(game) {
    games.push(game);
    localStorage.setItem('triviaStats', JSON.stringify(games));
}

export function showStats(root) {
    if (games.length === 0) {
        root.innerHTML = '<h2>No Stats Yet</h2><button id="Back">Back</button>';
    } else {
        const avg = (games.reduce((a,g) => a + g.score, 0) / games.length).toFixed(2);
        const rows = games.map(g =>
            `<tr><td>${new Date(g.date).toLocaleString()}</td><td>${g.score}/${g.total}</td><td>${g.timeTaken}s</td></tr>`
        ).join('');
        root.innerHTML = `
            <h2>Stats</h2>
            <p>Total Games: ${games.length} | Average Score: ${avg}</p>
            <table><tr><th>Date</th><th>Score</th><th>Time</th></tr>${rows}</table>
            <button id="clear">Clear Stats</button>
            <button id="back">Back</button>
        `;
    }
    document.getElementById('back').onclick = () => location.reload();
    const clear = document.getElementById('clear');
    if (clear) {
        clear.onclick = () => {
            localStorage.removeItem('triviaStats');
            location.reload();
        };
    }    
}
