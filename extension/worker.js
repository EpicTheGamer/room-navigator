chrome.action.onClicked.addListener(async tab => {
 if (!tab.id || !/^https?:/.test(tab.url || "")) return;
 try {
  await chrome.scripting.executeScript({target:{tabId:tab.id},world:"MAIN",files:["core.js","panel.js"]});
  await chrome.action.setBadgeText({tabId:tab.id,text:""});
 } catch {
  await chrome.action.setBadgeText({tabId:tab.id,text:"!"});
  await chrome.action.setTitle({tabId:tab.id,title:"Could not open Room Navigator on this tab"});
 }
});