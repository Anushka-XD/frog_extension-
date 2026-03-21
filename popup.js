// Write enabled flag to chrome.storage so background can relay it,
// then inject into the active tab immediately
chrome.storage.local.set({ frogEnabled: true }, () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (!tab || !tab.id) { window.close(); return; }
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        localStorage.setItem('__frog_enabled__', '1');
        // Signal the already-running content script
        window.dispatchEvent(new CustomEvent('__frog_enable__'));
      }
    }).catch(() => {}).finally(() => window.close());
  });
});