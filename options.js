const DEFAULT_URL = "https://www.cna.com.tw/";
const BLOCKED_HOSTS = ["news.line.me", "today.line.me", "tw.news.yahoo.com"];
const input = document.getElementById("url");
const status = document.getElementById("status");

function load() {
  chrome.storage.sync.get("redirectUrl").then(({ redirectUrl }) => {
    input.value = redirectUrl || DEFAULT_URL;
  });
}

function showStatus(msg) {
  status.textContent = msg;
  setTimeout(() => (status.textContent = ""), 2500);
}

document.getElementById("save").addEventListener("click", async () => {
  const raw = input.value.trim();
  let parsed;
  try {
    parsed = new URL(raw);              // 驗證為合法 URL
  } catch {
    showStatus("⚠ 請輸入合法的完整網址（含 https://）");
    return;
  }
  // 防止把目標設成被攔截的網域，造成無限轉址迴圈
  if (BLOCKED_HOSTS.some(h => parsed.hostname.endsWith(h))) {
    showStatus("⚠ 目標網址不可為被攔截的新聞網域，否則會無限轉址");
    return;
  }
  await chrome.storage.sync.set({ redirectUrl: raw });
  showStatus("✓ 已儲存並生效");
});

document.getElementById("reset").addEventListener("click", async () => {
  await chrome.storage.sync.set({ redirectUrl: DEFAULT_URL });
  input.value = DEFAULT_URL;
  showStatus("✓ 已還原為中央社");
});

load();
