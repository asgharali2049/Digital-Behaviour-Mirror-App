import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useSummary } from '../hooks/useApi';
import CategoryChart from '../components/CategoryChart';
import TabSwitchChart from '../components/TabSwitchChart';
import FocusStats from '../components/FocusStats';
import AIInsights from '../components/AIInsights';
import { Calendar, Clock, RefreshCw } from 'lucide-react';

export default function Dashboard() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const { summary, loading, refetch } = useSummary(selectedSession);

  useEffect(() => {
    const saved = localStorage.getItem('currentSessionId');
    if (saved) {
      setSessionId(saved);
      setSelectedSession(saved);
    }
  }, []);

  if (!selectedSession) {
    return (
      <Layout title="Dashboard - Digital Behavior Mirror">
        <div className="max-w-4xl mx-auto">
          <div className="card text-center py-12">
            <p className="text-gray-600 mb-4">No active session. Start a new session from the home page.</p>
            <a href="/" className="btn btn-primary">
              Start New Session
            </a>
          </div>
        </div>
      </Layout>
    );
  }

  if (loading) {
    return (
      <Layout title="Dashboard - Digital Behavior Mirror">
        <div className="max-w-6xl mx-auto">
          <div className="card text-center py-12">
            <div className="inline-block animate-spin">
              <RefreshCw size={32} />
            </div>
            <p className="text-gray-600 mt-4">Loading dashboard...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!summary) {
    return (
      <Layout title="Dashboard - Digital Behavior Mirror">
        <div className="max-w-4xl mx-auto">
          <div className="card text-center py-12">
            <p className="text-gray-600">No data available for this session.</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Dashboard - Digital Behavior Mirror">
      <div className="max-w-6xl mx-auto">
        {/* Session Header */}
        <div className="card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div>
              <p className="text-sm text-gray-600">Session ID</p>
              <p className="font-mono text-sm text-gray-900">{summary.session_id.substring(0, 8)}...</p>
            </div>
            <div className="flex items-center gap-2">
              <Calendar size={20} className="text-gray-600" />
              <div>
                <p className="text-sm text-gray-600">Started</p>
                <p className="text-sm text-gray-900">{new Date(summary.start_time).toLocaleString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={20} className="text-gray-600" />
              <div>
                <p className="text-sm text-gray-600">Duration</p>
                <p className="text-sm text-gray-900">{summary.duration_minutes || 0} minutes</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-600">Activities Logged</p>
              <p className="text-sm text-gray-900">{summary.activity_count} tabs</p>
            </div>
          </div>
          <button
            onClick={() => refetch()}
            className="btn btn-secondary flex items-center gap-2"
          >
            <RefreshCw size={18} />
            Refresh Data
          </button>
        </div>

        {/* Focus Stats */}
        <div className="mb-8">
          <FocusStats stats={summary.focus_stats} />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <CategoryChart data={summary.category_stats} />
          <TabSwitchChart data={summary.tab_switches_by_hour} />
        </div>

        {/* AI Insights */}
        <div className="mb-8">
          <AIInsights insights={summary.ai_insights} />
        </div>

        {/* Category Stats Table */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Category Breakdown</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Category</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Time (min)</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Percentage</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Activities</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {summary.category_stats.map((stat: any, idx: number) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      <span className="badge badge-primary">{stat.category}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">{stat.total_time_minutes.toFixed(2)}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{stat.percentage.toFixed(1)}%</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{stat.activity_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
