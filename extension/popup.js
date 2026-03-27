/**
 * Popup script for Digital Behavior Mirror extension
 */

const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const viewBtn = document.getElementById('viewBtn');
const statusDiv = document.getElementById('status');
const sessionInfo = document.getElementById('sessionInfo');
const sessionIdText = document.getElementById('sessionIdText');

/**
 * Get current tracking status from background service worker
 */
function updateStatus() {
  chrome.runtime.sendMessage({ action: 'getStatus' }, (response) => {
    if (response.isTracking) {
      statusDiv.textContent = '✓ Tracking active';
      statusDiv.classList.add('active');
      startBtn.disabled = true;
      stopBtn.disabled = false;
      sessionInfo.style.display = 'block';
      sessionIdText.textContent = response.sessionId;
      viewBtn.style.display = 'block';
    } else {
      statusDiv.textContent = 'Not tracking';
      statusDiv.classList.remove('active');
      startBtn.disabled = false;
      stopBtn.disabled = true;
      sessionInfo.style.display = 'none';
      viewBtn.style.display = 'none';
    }
  });
}

/**
 * Start tracking
 */
startBtn.addEventListener('click', () => {
  statusDiv.innerHTML = '<div class="loading"><div class="spinner"></div>Starting...</div>';
  startBtn.disabled = true;

  chrome.runtime.sendMessage({ action: 'startTracking' }, (response) => {
    if (response.success) {
      updateStatus();
    } else {
      statusDiv.textContent = 'Failed to start tracking';
    }
  });
});

/**
 * Stop tracking
 */
stopBtn.addEventListener('click', () => {
  statusDiv.innerHTML = '<div class="loading"><div class="spinner"></div>Stopping...</div>';
  stopBtn.disabled = true;

  chrome.runtime.sendMessage({ action: 'stopTracking' }, (response) => {
    if (response.success) {
      updateStatus();
      statusDiv.textContent = '✓ Session saved';
    } else {
      statusDiv.textContent = 'Failed to stop tracking';
    }
  });
});

/**
 * View dashboard
 */
viewBtn.addEventListener('click', () => {
  chrome.runtime.sendMessage({ action: 'getStatus' }, (response) => {
    if (response.sessionId) {
      const dashboardUrl = `http://localhost:3000/dashboard?session=${response.sessionId}`;
      chrome.tabs.create({ url: dashboardUrl });
    }
  });
});

/**
 * Initialize popup
 */
updateStatus();

// Update status every 2 seconds
setInterval(updateStatus, 2000);
