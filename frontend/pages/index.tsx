import React, { useState } from 'react';
import Link from 'next/link';
import Layout from '../components/Layout';
import { useSession } from '../hooks/useApi';
import { Play, Square } from 'lucide-react';

export default function Home() {
  const { sessionId, isActive, startSession, endSession } = useSession();
  const [currentUrl, setCurrentUrl] = useState('');
  const [currentCategory, setCurrentCategory] = useState('Work');
  const [activities, setActivities] = useState<any[]>([]);

  const handleStartSession = async () => {
    const id = await startSession();
    if (id) {
      setActivities([]);
    }
  };

  const handleAddActivity = () => {
    if (!currentUrl) return;
    
    setActivities([...activities, {
      url: currentUrl,
      category: currentCategory,
      timestamp: new Date().toLocaleTimeString(),
    }]);
    
    setCurrentUrl('');
  };

  const handleEndSession = async () => {
    await endSession();
    setActivities([]);
  };

  return (
    <Layout title="Home - Digital Behavior Mirror">
      <div className="max-w-4xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Digital Behavior Mirror
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Understand your browsing habits and unlock your full potential
          </p>
          <p className="text-gray-500 mb-8">
            Passively track your browser activity and get actionable insights to improve your focus
          </p>
        </div>

        {/* Session Controls */}
        <div className="card mb-8">
          <h2 className="text-2xl font-semibold mb-6">Start Tracking</h2>
          
          {!isActive ? (
            <button
              onClick={handleStartSession}
              className="btn btn-primary w-full py-4 text-lg flex items-center justify-center gap-2"
            >
              <Play size={24} />
              Start Session
            </button>
          ) : (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 font-semibold">✓ Session Active</p>
                <p className="text-green-700 text-sm">Session ID: {sessionId}</p>
              </div>

              {/* Activity Input */}
              <div className="space-y-3">
                <label className="block">
                  <span className="text-sm font-medium text-gray-700">Current URL</span>
                  <input
                    type="text"
                    value={currentUrl}
                    onChange={(e) => setCurrentUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-gray-700">Category</span>
                  <select
                    value={currentCategory}
                    onChange={(e) => setCurrentCategory(e.target.value)}
                    className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option>Work</option>
                    <option>Learning</option>
                    <option>Social</option>
                    <option>Entertainment</option>
                    <option>Other</option>
                  </select>
                </label>

                <button
                  onClick={handleAddActivity}
                  className="btn btn-primary w-full py-2"
                >
                  Log Activity
                </button>
              </div>

              {/* Activities List */}
              {activities.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-semibold text-gray-900 mb-3">Logged Activities ({activities.length})</h3>
                  <div className="bg-gray-50 rounded-lg divide-y max-h-60 overflow-y-auto">
                    {activities.map((activity, idx) => (
                      <div key={idx} className="p-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-sm font-medium text-gray-900">{activity.url}</p>
                            <p className="text-xs text-gray-500">{activity.timestamp}</p>
                          </div>
                          <span className="badge badge-primary">{activity.category}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={handleEndSession}
                className="btn bg-red-600 text-white hover:bg-red-700 w-full py-4 text-lg flex items-center justify-center gap-2 mt-6"
              >
                <Square size={24} />
                End Session & View Results
              </button>
            </div>
          )}
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="card">
            <h3 className="text-lg font-semibold mb-3 text-blue-600">📊 Smart Analytics</h3>
            <p className="text-gray-600 text-sm">
              Automatic categorization and detailed time tracking across all your browsing activities.
            </p>
          </div>
          <div className="card">
            <h3 className="text-lg font-semibold mb-3 text-green-600">🎯 Focus Insights</h3>
            <p className="text-gray-600 text-sm">
              Discover your longest focus periods, distraction patterns, and get personalized recommendations.
            </p>
          </div>
          <div className="card">
            <h3 className="text-lg font-semibold mb-3 text-purple-600">⚡ AI-Powered</h3>
            <p className="text-gray-600 text-sm">
              Machine learning algorithms generate actionable insights to improve your productivity.
            </p>
          </div>
        </div>

        {/* CTA */}
        {!isActive && (
          <div className="text-center">
            <Link href="/dashboard" className="text-blue-600 hover:underline font-medium">
              View recent sessions →
            </Link>
          </div>
        )}
      </div>
    </Layout>
  );
}
