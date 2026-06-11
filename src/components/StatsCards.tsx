"use client";

// ============================================================
// Stats Cards Component - Summary statistics display
// ============================================================

interface StatsData {
  summary: {
    total: number;
    completed: number;
    inProgress: number;
    todo: number;
    review: number;
    completionRate: number;
  };
  byPriority: Record<string, number>;
  byStatus: Record<string, number>;
  avgCompletionTime: number;
}

interface StatsCardsProps {
  data: StatsData | null;
  isLoading: boolean;
}

export default function StatsCards({ data, isLoading }: StatsCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 animate-pulse"
          >
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2" />
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
          </div>
        ))}
      </div>
    );
  }

  // BUG: No null check — if data is null (API error), accessing data.summary crashes
  // Should check: if (!data) return <ErrorState />;
  const { summary } = data!;

  // BUG: completionRate is 0-1 from the API but displayed as percentage
  // 0.5 shows as "0.5%" instead of "50%"
  // BUG: toFixed(1) can throw on NaN if data is corrupted

  const cards = [
    {
      label: "Total Tasks",
      value: summary.total,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-900/20",
    },
    {
      label: "Completed",
      value: summary.completed,
      color: "text-green-600 dark:text-green-400",
      bg: "bg-green-50 dark:bg-green-900/20",
    },
    {
      label: "In Progress",
      value: summary.inProgress,
      color: "text-orange-600 dark:text-orange-400",
      bg: "bg-orange-50 dark:bg-orange-900/20",
    },
    {
      label: "Completion Rate",
      // BUG: Should be summary.completionRate * 100 to display as percentage
      value: `${summary.completionRate.toFixed(1)}%`,
      color: "text-purple-600 dark:text-purple-400",
      bg: "bg-purple-50 dark:bg-purple-900/20",
      // BUG: toFixed(1) on a 0-1 value gives "0.5%" when it should be "50.0%"
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`${card.bg} rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4`}
        >
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
            {card.label}
          </p>
          <p className={`text-2xl font-bold ${card.color}`}>
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}
