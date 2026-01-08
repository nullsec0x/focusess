const minutesElement = document.getElementById('minutes');
const secondsElement = document.getElementById('seconds');
const startBtn = document.getElementById('start-btn');
const stopBtn = document.getElementById('stop-btn');
const resetBtn = document.getElementById('reset-btn');
const statusIndicator = document.getElementById('status-indicator');
const statusText = document.getElementById('status-text');
const distractionInput = document.getElementById('distraction-input');
const logBtn = document.getElementById('log-btn');
const clearLogBtn = document.getElementById('clear-log-btn');
const distractionLog = document.getElementById('distraction-log');

const SESSION_DURATION = 25 * 60;
let timeRemaining = SESSION_DURATION;
let timerInterval = null;
let isActive = false;

function updateDisplay() {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    
    minutesElement.textContent = minutes.toString().padStart(2, '0');
    secondsElement.textContent = seconds.toString().padStart(2, '0');
}

function startTimer() {
    if (isActive) return;
    
    isActive = true;
    startBtn.disabled = true;
    stopBtn.disabled = false;
    statusIndicator.className = 'status-indicator status-active';
    statusText.textContent = 'Focus session active';
    
    timerInterval = setInterval(() => {
        timeRemaining--;
        updateDisplay();
        
        if (timeRemaining <= 0) {
            completeSession();
        }
    }, 1000);
}

function stopTimer() {
    if (!isActive) return;
    
    isActive = false;
    clearInterval(timerInterval);
    startBtn.disabled = false;
    stopBtn.disabled = true;
    statusIndicator.className = 'status-indicator status-paused';
    statusText.textContent = 'Session paused';
}

function resetTimer() {
    stopTimer();
    timeRemaining = SESSION_DURATION;
    updateDisplay();
    statusIndicator.className = 'status-indicator status-idle';
    statusText.textContent = 'Ready to begin';
    startBtn.disabled = false;
    stopBtn.disabled = true;
}

function completeSession() {
    stopTimer();
    statusIndicator.className = 'status-indicator status-idle';
    statusText.textContent = 'Session complete';
    
    const notification = document.createElement('div');
    notification.className = 'log-entry';
    notification.innerHTML = `
        <div class="log-time">${getCurrentTime()}</div>
        <div class="log-content">Focus session completed. Well done.</div>
    `;
    
    distractionLog.prepend(notification);
    saveLogToStorage();
}

function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function loadLogFromStorage() {
    const today = new Date().toDateString();
    const storedDate = localStorage.getItem('focusSessionLogDate');
    const storedLog = localStorage.getItem('focusSessionLog');
    
    if (storedDate === today && storedLog) {
        distractionLog.innerHTML = storedLog;
    }
}

function saveLogToStorage() {
    const today = new Date().toDateString();
    localStorage.setItem('focusSessionLogDate', today);
    localStorage.setItem('focusSessionLog', distractionLog.innerHTML);
}

function addDistractionToLog() {
    const text = distractionInput.value.trim();
    if (!text) return;
    
    const logEntry = document.createElement('div');
    logEntry.className = 'log-entry';
    logEntry.innerHTML = `
        <div class="log-time">${getCurrentTime()}</div>
        <div class="log-content">${text}</div>
    `;
    
    const emptyMessage = distractionLog.querySelector('.empty-log-message');
    if (emptyMessage) {
        emptyMessage.remove();
    }
    
    distractionLog.prepend(logEntry);
    distractionInput.value = '';
    
    saveLogToStorage();
}

function clearLog() {
    if (distractionLog.children.length === 0 || 
        (distractionLog.children.length === 1 && 
         distractionLog.children[0].classList.contains('empty-log-message'))) {
        return;
    }
    
    if (confirm('Clear all distraction log entries?')) {
        distractionLog.innerHTML = '<p class="empty-log-message">No distractions logged yet. Start a session to begin tracking.</p>';
        localStorage.removeItem('focusSessionLog');
        localStorage.removeItem('focusSessionLogDate');
    }
}

startBtn.addEventListener('click', startTimer);
stopBtn.addEventListener('click', stopTimer);
resetBtn.addEventListener('click', resetTimer);
logBtn.addEventListener('click', addDistractionToLog);

distractionInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        addDistractionToLog();
    }
});

clearLogBtn.addEventListener('click', clearLog);

updateDisplay();
loadLogFromStorage();
