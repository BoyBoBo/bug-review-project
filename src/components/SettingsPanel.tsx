"use client";

// ============================================================
// Settings Panel Component - User preferences
// ============================================================

import { useState, useEffect } from "react";
import { FEATURES } from "@/lib/config";

interface UserSettings {
  theme: "light" | "dark" | "system";
  defaultView: "list" | "board" | "calendar";
  notificationsEnabled: boolean;
  itemsPerPage: number;
  autoSave: boolean;
  language: string;
}

const DEFAULT_SETTINGS: UserSettings = {
  theme: "system",
  defaultView: "list",
  notificationsEnabled: true,
  itemsPerPage: 20,
  autoSave: false,
  language: "en",
};

/**
 * BUG: Settings are stored only in component state — they are lost on page refresh.
 * Should persist to localStorage or a backend API.
 */
export default function SettingsPanel() {
  // BUG: Initializing from DEFAULT_SETTINGS instead of reading from storage
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [saveMessage, setSaveMessage] = useState("");

  // BUG: useEffect tries to "load" settings but doesn't actually read from anywhere
  useEffect(() => {
    // Would load from localStorage or API here
    // BUG: This is a no-op — settings always reset to defaults
    console.log("Settings loaded"); // Placeholder that does nothing
  }, []);

  const updateSetting = <K extends keyof UserSettings>(
    key: K,
    value: UserSettings[K]
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    // BUG: Pretends to save but only updates local state
    // No API call, no localStorage write — settings are ephemeral
    setSaveMessage("Settings saved successfully!");

    // BUG: Doesn't actually persist — data lost on next render cycle if page refreshes
    // Missing: localStorage.setItem('userSettings', JSON.stringify(settings));

    setTimeout(() => setSaveMessage(""), 3000);
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    setSaveMessage("Settings reset to defaults");
    setTimeout(() => setSaveMessage(""), 3000);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Display Settings
        </h3>

        <div className="space-y-4">
          {/* Theme */}
          <div className="flex items-center justify-between">
            <label
              htmlFor="setting-theme"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Theme
            </label>
            <select
              id="setting-theme"
              value={settings.theme}
              onChange={(e) =>
                updateSetting("theme", e.target.value as UserSettings["theme"])
              }
              className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm outline-none"
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>

          {/* Default View */}
          <div className="flex items-center justify-between">
            <label
              htmlFor="setting-view"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Default View
            </label>
            <select
              id="setting-view"
              value={settings.defaultView}
              onChange={(e) =>
                updateSetting(
                  "defaultView",
                  e.target.value as UserSettings["defaultView"]
                )
              }
              className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm outline-none"
            >
              <option value="list">List</option>
              <option value="board">Board</option>
              <option value="calendar">Calendar</option>
            </select>
          </div>

          {/* Items Per Page */}
          <div className="flex items-center justify-between">
            <label
              htmlFor="setting-items"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Items Per Page
            </label>
            <input
              id="setting-items"
              type="number"
              min={5}
              max={100}
              value={settings.itemsPerPage}
              onChange={(e) =>
                updateSetting("itemsPerPage", parseInt(e.target.value) || 20)
              }
              className="w-24 px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm outline-none"
            />
          </div>
        </div>
      </div>

      <hr className="border-gray-200 dark:border-gray-700" />

      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Preferences
        </h3>

        <div className="space-y-4">
          {/* Notifications toggle */}
          <div className="flex items-center justify-between">
            <label
              htmlFor="setting-notifications"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Enable Notifications
            </label>
            <button
              id="setting-notifications"
              role="switch"
              aria-checked={settings.notificationsEnabled}
              onClick={() =>
                updateSetting(
                  "notificationsEnabled",
                  !settings.notificationsEnabled
                )
              }
              className={`relative w-11 h-6 rounded-full transition-colors ${
                settings.notificationsEnabled
                  ? "bg-blue-600"
                  : "bg-gray-300 dark:bg-gray-600"
              }`}
            >
              <span
                className={`block w-4 h-4 mt-1 ml-1 bg-white rounded-full shadow transition-transform ${
                  settings.notificationsEnabled ? "translate-x-5" : ""
                }`}
              />
            </button>
          </div>

          {/* Auto Save toggle */}
          <div className="flex items-center justify-between">
            <label
              htmlFor="setting-autosave"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Auto Save
            </label>
            <button
              id="setting-autosave"
              role="switch"
              aria-checked={settings.autoSave}
              onClick={() =>
                updateSetting("autoSave", !settings.autoSave)
              }
              className={`relative w-11 h-6 rounded-full transition-colors ${
                settings.autoSave
                  ? "bg-blue-600"
                  : "bg-gray-300 dark:bg-gray-600"
              }`}
            >
              <span
                className={`block w-4 h-4 mt-1 ml-1 bg-white rounded-full shadow transition-transform ${
                  settings.autoSave ? "translate-x-5" : ""
                }`}
              />
            </button>
          </div>

          {/* Language */}
          <div className="flex items-center justify-between">
            <label
              htmlFor="setting-language"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Language
            </label>
            <select
              id="setting-language"
              value={settings.language}
              onChange={(e) => updateSetting("language", e.target.value)}
              className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm outline-none"
            >
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="zh">中文</option>
            </select>
          </div>
        </div>
      </div>

      {/* Save/Reset actions */}
      <div className="flex items-center gap-3 pt-2 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={handleSave}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
        >
          Save Settings
        </button>
        <button
          onClick={handleReset}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm"
        >
          Reset to Defaults
        </button>
        {saveMessage && (
          <span className="text-sm text-green-600 dark:text-green-400">
            {saveMessage}
          </span>
        )}
      </div>
    </div>
  );
}
