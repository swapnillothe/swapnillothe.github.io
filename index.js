function getRandomPosition(max) {
    return Math.floor(Math.random() * max);
}

function getRandomPosition2(max) {
    const screenWidth = window.innerWidth;
    return Math.floor(((Math.random() * max) % screenWidth / 2) + screenWidth / 2);
}

function getRandomSize() {
    return Math.floor(Math.random() * 40) + 20; // Sizes between 20px and 60px
}

function getRandomRotation() {
    return Math.random() * 2 - 1; // Random rotation factor
}

document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;
    const names = [
        // "Software developer", "Equal experts", "Thoughtworks"
    ];

    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;

    names.forEach(name => {
        const nameElement = document.createElement("div");
        nameElement.classList.add("name");
        nameElement.textContent = name;

        const size = getRandomSize();
        nameElement.style.fontSize = `${size}px`;
        nameElement.style.top = `${getRandomPosition(screenHeight - size)}px`;
        nameElement.style.left = `${getRandomPosition2(screenWidth - size)}px`;
        nameElement.style.setProperty('--random-rotation', getRandomRotation());

        body.appendChild(nameElement);
    });
});

const pTag = (text, className) => {
    const p = document.createElement('p');
    p.innerText = text
    p.className = className
    return p
}

function fillLeetCodeStats() {
    fetch("https://proxy-sl.vercel.app/api/leetcode")
        .then(response => response.json())
        .then(({ data }) => data.matchedUser.submitStats.acSubmissionNum)
        .then(stats => {
            const statsElement = document.getElementById("leetcode-stats");
            statsElement.innerHTML = "";
            const solved = stats.find(({ difficulty }) => difficulty === 'All').count
            const TARGET = 10;
            statsElement.appendChild(pTag(`Target: ${Math.round((solved / TARGET) + 1) * TARGET} problems`, 'target'))
            stats.forEach(({ difficulty, count }) => {
                statsElement.appendChild(pTag(`${difficulty}: ${count} problems solved`, difficulty.toLowerCase()))
            });
        })
        .catch(error => console.error('Error:', error));
}

// BFF endpoint for Slack notifications
const express = require('express');
const app = express();
app.use(express.json());

// Slack notification endpoint
app.post('/api/notify-slack', (req, res) => {
    const serviceCode = process.env.SLACK_SERVICE_CODE;
    if (!serviceCode) {
        console.warn('SLACK_SERVICE_CODE environment variable is not set');
        return res.status(500).json({ error: 'Service configuration error' });
    }

    fetch(`https://hooks.slack.com/services/${serviceCode}`, {
        method: 'POST',
        body: JSON.stringify({ "channel": "#profile", "text": "<@URKEH58HY> Loading profile page" })
    })
        .then(response => response.text())
        .then(() => res.status(200).json({ message: 'Notification sent successfully' }))
        .catch(error => {
            console.error('Error while notifying slack:', error);
            res.status(500).json({ error: 'Failed to send notification' });
        });
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// Update the client-side notifySlack function
const notifySlack = () => {
    fetch('/api/notify-slack', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        }
    })
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                console.error('Error:', data.error);
            } else {
                console.log('Success:', data.message);
            }
        })
        .catch(error => console.error('Error while notifying slack:', error));
}

const onload = () => {
    fillLeetCodeStats()
    notifySlack()
    console.log('onload')
}

window.onfocus = fillLeetCodeStats;
window.onload = onload;
