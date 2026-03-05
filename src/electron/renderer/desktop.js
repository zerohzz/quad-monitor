(() => {
  const STORAGE_KEY = "quad-monitor.desktop.urls.v1";
  const SIZE = 4;
  const DEFAULT_URLS = new Array(SIZE).fill("");

  const toggleConfigButton = document.getElementById("toggle-config");
  const refreshAllButton = document.getElementById("refresh-all");
  const configPanel = document.getElementById("config-panel");
  const configForm = document.getElementById("config-form");
  const clearAllButton = document.getElementById("clear-all");
  const statusEl = document.getElementById("status");
  const tiles = Array.from(document.querySelectorAll(".tile"));
  const slots = Array.from(document.querySelectorAll(".view-slot"));
  const inputs = Array.from({ length: SIZE }, (_x, index) => document.getElementById(`url-${index}`));

  let urls = loadUrls();
  let layoutTimer = null;
  let detachStatus = null;

  function setStatus(message = "") {
    statusEl.textContent = message;
  }

  function normalizeUrl(value) {
    const input = String(value || "").trim();
    if (!input) {
      return "";
    }
    if (/^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(input)) {
      return input;
    }
    return `https://${input}`;
  }

  function loadUrls() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [...DEFAULT_URLS];
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [...DEFAULT_URLS];
      }
      return Array.from({ length: SIZE }, (_x, index) => String(parsed[index] || "").trim());
    } catch {
      return [...DEFAULT_URLS];
    }
  }

  function saveUrls() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(urls));
  }

  function renderInputs() {
    for (let index = 0; index < SIZE; index += 1) {
      inputs[index].value = urls[index] || "";
    }
  }

  async function syncUrlsToMain() {
    const normalized = urls.map((value) => normalizeUrl(value));
    const returned = await window.quadDesktopApi.setUrls(normalized);
    urls = returned.map((value) => String(value || ""));
    saveUrls();
    renderInputs();
    setStatus("URLs saved.");
  }

  function collectBounds() {
    return slots.map((slot) => {
      const rect = slot.getBoundingClientRect();
      return {
        x: Math.max(0, Math.floor(rect.left)),
        y: Math.max(0, Math.floor(rect.top)),
        width: Math.max(0, Math.floor(rect.width)),
        height: Math.max(0, Math.floor(rect.height))
      };
    });
  }

  function updateBounds() {
    const bounds = collectBounds();
    window.quadDesktopApi.setBounds(bounds);
  }

  function scheduleBounds() {
    if (layoutTimer !== null) {
      window.clearTimeout(layoutTimer);
    }
    layoutTimer = window.setTimeout(() => {
      updateBounds();
      layoutTimer = null;
    }, 60);
  }

  toggleConfigButton.addEventListener("click", () => {
    configPanel.classList.toggle("hidden");
    scheduleBounds();
  });

  refreshAllButton.addEventListener("click", () => {
    window.quadDesktopApi.refreshAll();
    setStatus("All panes refreshed.");
  });

  clearAllButton.addEventListener("click", async () => {
    urls = [...DEFAULT_URLS];
    saveUrls();
    renderInputs();
    await syncUrlsToMain();
  });

  configForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    urls = inputs.map((input) => input.value.trim());
    await syncUrlsToMain();
    configPanel.classList.add("hidden");
    scheduleBounds();
  });

  tiles.forEach((tile) => {
    const index = Number(tile.dataset.index);
    const refreshButton = tile.querySelector(".refresh-btn");
    const openButton = tile.querySelector(".open-btn");

    refreshButton.addEventListener("click", () => {
      window.quadDesktopApi.refreshTile(index);
      setStatus(`Pane ${index + 1} refreshed.`);
    });

    openButton.addEventListener("click", () => {
      window.quadDesktopApi.openExternal(index);
    });
  });

  window.addEventListener("resize", scheduleBounds);

  if (typeof ResizeObserver === "function") {
    const observer = new ResizeObserver(() => {
      scheduleBounds();
    });
    observer.observe(document.body);
    slots.forEach((slot) => observer.observe(slot));
  }

  if (typeof window.quadDesktopApi.onStatus === "function") {
    detachStatus = window.quadDesktopApi.onStatus((message) => {
      if (message) {
        setStatus(message);
      }
    });
  }

  window.addEventListener("beforeunload", () => {
    if (typeof detachStatus === "function") {
      detachStatus();
    }
  });

  renderInputs();
  syncUrlsToMain().catch(() => {
    setStatus("Initialization failed. Please restart the app.");
  });
  scheduleBounds();
})();
