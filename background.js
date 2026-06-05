const TARGET_DOMAINS = [
  { id: 101, filter: "||news.line.me" },
  { id: 102, filter: "||today.line.me" },
  { id: 103, filter: "||tw.news.yahoo.com" }
];
const DEFAULT_URL = "https://www.cna.com.tw/";

async function rebuildRules() {
  const { redirectUrl } = await chrome.storage.sync.get("redirectUrl");
  const url = redirectUrl || DEFAULT_URL;

  const addRules = TARGET_DOMAINS.map(d => ({
    id: d.id,
    priority: 10,                       // 高於靜態規則(1)，故以使用者設定為準
    action: { type: "redirect", redirect: { url } },
    condition: { urlFilter: d.filter, resourceTypes: ["main_frame"] }
  }));

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: TARGET_DOMAINS.map(d => d.id),
    addRules
  });
}

chrome.runtime.onInstalled.addListener(rebuildRules);
chrome.runtime.onStartup.addListener(rebuildRules);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes.redirectUrl) rebuildRules();
});
