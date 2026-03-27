/**
 * Background Service Worker for Digital Behavior Mirror
 * Passively tracks browser tab activity and sends data to the backend
 */

const API_URL = 'http://localhost:8000';

let currentSession = null;
let currentTab = null;
let tabStartTime = null;
let isTracking = false;

/**
 * Initialize background service worker
 */
chrome.runtime.onInstalled.addListener(() => {
  console.log('Digital Behavior Mirror installed');
  chrome.storage.local.set({ isTracking: false, sessionId: null });
});

/**
 * Monitor tab changes
 */
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  if (!isTracking) return;

  const tab = await chrome.tabs.get(activeInfo.tabId);
  
  // If there was a previous tab, log its activity
  if (currentTab && tabStartTime) {
    await logTabActivity(currentTab, new Date(tabStartTime), new Date());
  }

  // Update current tab
  currentTab = tab;
  tabStartTime = new Date();
  console.log(`Switched to tab: ${tab.url}`);
});

/**
 * Monitor tab updates (URL changes)
 */
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (!isTracking || changeInfo.status !== 'complete') return;

  // Only track if it's the active tab
  const activeTab = await chrome.tabs.query({ active: true, currentWindow: true });
  if (activeTab[0].id !== tabId) return;

  if (currentTab && tabStartTime && currentTab.id === tabId && currentTab.url !== tab.url) {
    await logTabActivity(currentTab, new Date(tabStartTime), new Date());
  }

  currentTab = tab;
  tabStartTime = new Date();
  console.log(`Tab updated to: ${tab.url}`);
});

/**
 * Log a tab activity to the backend
 */
async function logTabActivity(tab, startTime, endTime) {
  if (!currentSession || !tab.url) return;

  try {
    const response = await fetch(`${API_URL}/tab_activity`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        session_id: currentSession,
        url: tab.url,
        category: 'Other', // Will be auto-categorized by backend
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
      }),
    });

    if (response.ok) {
      console.log(`Logged activity: ${tab.url}`);
    }
  } catch (error) {
    console.error('Failed to log tab activity:', error);
  }
}

/**
 * Start tracking
 */
async function startTracking() {
  try {
    const response = await fetch(`${API_URL}/session/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      currentSession = data.session_id;
      isTracking = true;

      // Get current active tab
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tabs[0]) {
        currentTab = tabs[0];
        tabStartTime = new Date();
      }

      // Save to storage
      chrome.storage.local.set({ isTracking: true, sessionId: currentSession });
      console.log(`Tracking started: ${currentSession}`);

      return data.session_id;
    }
  } catch (error) {
    console.error('Failed to start tracking:', error);
  }
}

/**
 * Stop tracking
 */
async function stopTracking() {
  if (!currentSession) return;

  try {
    // Log the final tab activity
    if (currentTab && tabStartTime) {
      await logTabActivity(currentTab, new Date(tabStartTime), new Date());
    }

    // End the session
    const response = await fetch(`${API_URL}/session/${currentSession}/end`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      console.log(`Tracking stopped: ${currentSession}`);

      // Reset state
      currentSession = null;
      currentTab = null;
      tabStartTime = null;
      isTracking = false;

      // Save to storage
      chrome.storage.local.set({ isTracking: false, sessionId: null });

      return data;
    }
  } catch (error) {
    console.error('Failed to stop tracking:', error);
  }
}

/**
 * Listen for messages from popup
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'startTracking') {
    startTracking().then((sessionId) => {
      sendResponse({ success: true, sessionId });
    });
    return true;
  }

  if (request.action === 'stopTracking') {
    stopTracking().then((data) => {
      sendResponse({ success: true, data });
    });
    return true;
  }

  if (request.action === 'getStatus') {
    sendResponse({
      isTracking,
      sessionId: currentSession,
    });
    return true;
  }
});

/**
 * Periodic sync to log current tab (every 30 seconds)
 */
setInterval(async () => {
  if (isTracking && currentTab && tabStartTime) {
    const now = new Date();
    const timeElapsed = (now.getTime() - tabStartTime.getTime()) / 1000;

    // Only log if tab has been active for at least 10 seconds
    if (timeElapsed >= 10) {
      await logTabActivity(currentTab, new Date(tabStartTime), now);
      tabStartTime = now; // Reset the timer
    }
  }
}, 30000);

// Restore tracking state on startup
chrome.storage.local.get(['isTracking', 'sessionId'], (result) => {
  if (result.isTracking && result.sessionId) {
    currentSession = result.sessionId;
    isTracking = true;
    console.log('Restored tracking state');
  }
});
