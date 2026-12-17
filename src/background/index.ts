import { loadSettings, saveSettings } from "../options/settings.ts";

chrome.action.onClicked.addListener(async () => {
  const s = await loadSettings();
  await saveSettings({ enabled: !s.enabled });
});
