const toggleButton = document.getElementById("toggle");
const siteList = document.getElementById("site-list");
const siteNote = document.getElementById("site-note");
const status = document.getElementById("status");
const statusText = document.getElementById("status-text");

const supportedSites = [
  { name: "TVMON", match: "tvmon" },
  { name: "TVWIKI", match: "tvwiki" },
  { name: "123AV", match: "123av" },
  { name: "NJAV", match: "njav" },
  { name: "MISSAV", match: "missav" },
];

function getSiteForUrl(url) {
  if (!url) return null;

  try {
    const hostname = new URL(url).hostname.toLowerCase();
    return supportedSites.find(({ match }) => hostname.includes(match)) ?? null;
  } catch {
    return null;
  }
}

function renderSites(activeSite) {
  siteList.replaceChildren();

  for (const site of supportedSites) {
    const isCurrent = site === activeSite;
    const row = document.createElement("div");
    row.className = `site-row${isCurrent ? " is-current" : ""}`;

    const name = document.createElement("span");
    name.className = "site-name";

    const dot = document.createElement("span");
    dot.className = "site-dot";
    dot.setAttribute("aria-hidden", "true");

    const label = document.createElement("span");
    label.textContent = site.name;
    name.append(dot, label);
    row.append(name);

    if (isCurrent) {
      const currentLabel = document.createElement("span");
      currentLabel.className = "site-current-label";
      currentLabel.textContent = "현재 탭";
      row.append(currentLabel);
      row.setAttribute("aria-current", "true");
    }

    siteList.append(row);
  }
}

async function updateUI() {
  const [{ enabled = false }, [tab]] = await Promise.all([
    chrome.storage.local.get("enabled"),
    chrome.tabs.query({ active: true, currentWindow: true }),
  ]);

  const activeSite = getSiteForUrl(tab?.pendingUrl || tab?.url);
  renderSites(activeSite);
  siteNote.textContent = activeSite
    ? "현재 탭의 사이트를 목록에서 표시하고 있습니다."
    : "현재 페이지는 지원 사이트가 아닙니다.";
  siteNote.classList.toggle("unsupported", !activeSite);

  status.className = `status ${enabled ? "enabled" : "disabled"}`;
  statusText.textContent = enabled ? "켜짐" : "꺼짐";
  toggleButton.textContent = enabled ? "꺼짐" : "켜짐";
  toggleButton.classList.toggle("off", enabled);
  toggleButton.setAttribute(
    "aria-label",
    enabled ? "자동 제거 끄기" : "자동 제거 켜기",
  );
  toggleButton.disabled = false;
}

toggleButton.addEventListener("click", async () => {
  toggleButton.disabled = true;

  try {
    const { enabled = false } = await chrome.storage.local.get("enabled");
    const nextEnabled = !enabled;

    await chrome.storage.local.set({ enabled: nextEnabled });

    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    if (tab?.id && !tab.url?.startsWith("chrome://")) {
      await chrome.tabs
        .sendMessage(tab.id, {
          type: "POP_EVENTS_TOGGLE",
          enabled: nextEnabled,
        })
        .catch(() => {});
    }

    await updateUI();
  } finally {
    toggleButton.disabled = false;
  }
});

updateUI().catch(() => {
  siteNote.textContent = "사이트 정보를 불러오지 못했습니다.";
  siteNote.classList.add("unsupported");
  toggleButton.textContent = "다시 열기";
});
