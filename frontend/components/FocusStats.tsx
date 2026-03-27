import React from 'react';
import { Target, Focus, AlertCircle, TrendingUp } from 'lucide-react';

interface FocusStatsProps {
  stats: {
    longest_focus_minutes: number;
    total_tab_switches: number;
    total_distracting_time_minutes: number;
    most_frequent_distraction: string;
    productivity_score: number;
  };
}

export const FocusStats: React.FC<FocusStatsProps> = ({ stats }) => {
  const getScoreBadgeColor = (score: number): string => {
    if (score >= 80) return 'badge-success';
    if (score >= 60) return 'badge-warning';
    return 'badge-danger';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      {/* Productivity Score */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-1">Productivity</p>
            <p className="text-3xl font-bold text-blue-600">{stats.productivity_score}%</p>
          </div>
          <TrendingUp className="text-blue-600" size={32} />
        </div>
      </div>

      {/* Longest Focus */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-1">Max Focus</p>
            <p className="text-3xl font-bold text-green-600">{stats.longest_focus_minutes.toFixed(1)}m</p>
          </div>
          <Focus className="text-green-600" size={32} />
        </div>
      </div>

      {/* Tab Switches */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-1">Tab Switches</p>
            <p className="text-3xl font-bold text-purple-600">{stats.total_tab_switches}</p>
          </div>
          <AlertCircle className="text-purple-600" size={32} />
        </div>
      </div>

      {/* Distracting Time */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-1">Distraction</p>
            <p className="text-3xl font-bold text-red-600">{stats.total_distracting_time_minutes.toFixed(1)}m</p>
          </div>
          <AlertCircle className="text-red-600" size={32} />
        </div>
      </div>

      {/* Most Frequent Distraction */}
      <div className="card">
        <div>
          <p className="text-sm text-gray-600 mb-1">Top Distraction</p>
          <p className="text-sm font-semibold text-gray-900 truncate">
            {stats.most_frequent_distraction === 'N/A' 
              ? 'None' 
              : new URL(stats.most_frequent_distraction).hostname}
          </p>
        </div>
      </div>
    </div>
  );
};

export default FocusStats;
