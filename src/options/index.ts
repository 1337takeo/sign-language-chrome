import { loadSettings, saveSettings, normalizeSettings, MIN_SIZE, MAX_SIZE } from "./settings.ts";

const enabled = document.getElementById("enabled") as HTMLInputElement;
const size = document.getElementById("size") as HTMLInputElement;
const corner = document.getElementById("corner") as HTMLSelectElement;
size.min = String(MIN_SIZE);
size.max = String(MAX_SIZE);

const show = async () => {
  const s = await loadSettings();
  enabled.checked = s.enabled;
  size.value = String(s.size);
  corner.value = s.corner;
};
const save = () =>
  saveSettings(normalizeSettings({ enabled: enabled.checked, size: Number(size.value), corner: corner.value }));

enabled.addEventListener("change", save);
size.addEventListener("change", () => save().then(show));
corner.addEventListener("change", save);
chrome.storage.onChanged.addListener(show);
void show();
