// Inject and enable frogs when user switches to a tab
chrome.tabs.onActivated.addListener(({ tabId }) => {
  chrome.storage.local.get('enabled', (data) => {
    if (!data.enabled) return;
    chrome.tabs.get(tabId, (tab) => {
      if (!tab.url || tab.url.startsWith('chrome') || tab.url.startsWith('about')) return;
      // Inject script then send enable message
      chrome.scripting.executeScript({
        target: { tabId },
        files: ['content.js']
      }).then(() => {
        chrome.scripting.executeScript({
          target: { tabId },
          func: () => window.postMessage('__frog_enable__', '*')
        });
      }).catch(() => {});
    });
  });
});

// Inject and enable when a page finishes loading
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete') return;
  if (!tab.url || tab.url.startsWith('chrome') || tab.url.startsWith('about')) return;
  chrome.storage.local.get('enabled', (data) => {
    if (!data.enabled) return;
    chrome.scripting.executeScript({
      target: { tabId },
      files: ['content.js']
    }).then(() => {
      chrome.scripting.executeScript({
        target: { tabId },
        func: () => window.postMessage('__frog_enable__', '*')
      });
    }).catch(() => {});
  });
});