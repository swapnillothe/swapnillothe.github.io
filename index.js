// ---------------------------------------------------------------------------
// Swapnil Lothe — portfolio landing page
// Client-side only. (The previous version accidentally included an Express
// server here, which threw `require is not defined` in the browser and stopped
// the LeetCode stats from ever loading.)
// ---------------------------------------------------------------------------

const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.innerText = text;
    return node;
};

// (Reveal-on-scroll is handled by a small inline script in index.html so the
// page is never stuck hidden if this file fails to load.)

// --- Rotating tagline ------------------------------------------------------
function initTyping() {
    const target = document.getElementById('tagline');
    if (!target) return;
    const phrases = [
        'Software Engineer / Consultant',
        'Problem solver',
        'Lifelong learner',
        'Clean-code advocate',
    ];
    let p = 0, c = 0, deleting = false;
    const tick = () => {
        const word = phrases[p];
        c += deleting ? -1 : 1;
        target.textContent = word.slice(0, c);
        let delay = deleting ? 45 : 90;
        if (!deleting && c === word.length) { delay = 1600; deleting = true; }
        else if (deleting && c === 0) { deleting = false; p = (p + 1) % phrases.length; delay = 350; }
        setTimeout(tick, delay);
    };
    tick();
}

// --- LeetCode stats --------------------------------------------------------
const DIFF_ORDER = ['Easy', 'Medium', 'Hard'];

function statCard(difficulty, count, total) {
    const card = el('div', `stat-card ${difficulty.toLowerCase()}`);
    card.appendChild(el('span', 'stat-count', String(count)));
    card.appendChild(el('span', 'stat-label', difficulty));
    if (total) {
        const bar = el('div', 'stat-bar');
        const fill = el('div', 'stat-bar-fill');
        requestAnimationFrame(() => {
            fill.style.width = Math.min(100, Math.round((count / total) * 100)) + '%';
        });
        bar.appendChild(fill);
        card.appendChild(bar);
    }
    return card;
}

function fillLeetCodeStats() {
    const container = document.getElementById('leetcode-stats');
    if (!container) return;
    fetch('https://proxy-sl.vercel.app/api/leetcode')
        .then(response => response.json())
        .then(({ data }) => data.matchedUser.submitStats.acSubmissionNum)
        .then(stats => {
            container.innerHTML = '';
            const solved = (stats.find(s => s.difficulty === 'All') || {}).count || 0;
            const TARGET = 10;
            const target = Math.round((solved / TARGET) + 1) * TARGET;

            const summary = el('div', 'stat-summary');
            summary.appendChild(el('span', 'stat-summary-num', String(solved)));
            summary.appendChild(el('span', 'stat-summary-text', 'problems solved'));
            container.appendChild(summary);

            const grid = el('div', 'stat-grid');
            DIFF_ORDER.forEach(diff => {
                const match = stats.find(s => s.difficulty === diff);
                grid.appendChild(statCard(diff, match ? match.count : 0, solved));
            });
            container.appendChild(grid);

            container.appendChild(el('p', 'stat-target', `Next target: ${target} problems`));
        })
        .catch(error => {
            console.error('Error loading LeetCode stats:', error);
            container.innerHTML = '';
            container.appendChild(el('p', 'stat-error',
                'Could not load stats right now — check my profile on LeetCode.'));
        });
}

// --- Boot ------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    initTyping();
    fillLeetCodeStats();
});

// Refresh the stats when the tab regains focus.
window.addEventListener('focus', fillLeetCodeStats);
