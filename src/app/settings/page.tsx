// ============================================================
// Settings Page
// ============================================================

import { AuthProvider } from "@/components/AuthProvider";
import SettingsPanel from "@/components/SettingsPanel";
import ExportButton from "@/components/ExportButton";

export default function SettingsPage() {
  return (
    <AuthProvider>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Settings
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Configure your preferences and export your data
            </p>
          </div>
          <ExportButton />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <SettingsPanel />
          </div>
          <div>
            {/* Data Export Card */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Data Export
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                Download all your tasks as a CSV file for use in other
                applications.
              </p>
              <ExportButton />
            </div>
          </div>
        </div>
      </div>
    </AuthProvider>
  );
}
