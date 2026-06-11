// ============================================================
// Dashboard Page
// ============================================================

import { AuthProvider } from "@/components/AuthProvider";
import TaskList from "@/components/TaskList";

export default function DashboardPage() {
  return (
    <AuthProvider>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Dashboard
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Manage and track your team&apos;s tasks
            </p>
          </div>
        </div>

        <TaskList />
      </div>
    </AuthProvider>
  );
}
