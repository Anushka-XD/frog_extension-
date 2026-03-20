// Enable globally and inject into all open tabs instantly
chrome.storage.local.set({ enabled: true }, () => {
  chrome.tabs.query({}, (tabs) => {
    tabs.forEach(tab => {
      if (!tab.url || tab.url.startsWith('chrome') || tab.url.startsWith('about')) return;
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      }).then(() => {
        chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => window.postMessage('__frog_enable__', '*')
        });
      }).catch(() => {});
    });
  });
  window.close();
});