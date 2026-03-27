import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { useSessions } from '../hooks/useApi';
import { Clock, BarChart3, ExternalLink } from 'lucide-react';

export default function Sessions() {
  const { sessions, loading } = useSessions();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || loading) {
    return (
      <Layout title="Sessions - Digital Behavior Mirror">
        <div className="card text-center py-12">
          <p className="text-gray-600">Loading sessions...</p>
        </div>
      </Layout>
    );
  }

  if (!sessions || sessions.length === 0) {
    return (
      <Layout title="Sessions - Digital Behavior Mirror">
        <div className="max-w-4xl mx-auto">
          <div className="card text-center py-12">
            <p className="text-gray-600 mb-4">No sessions yet. Start tracking now!</p>
            <a href="/" className="btn btn-primary">
              Start New Session
            </a>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Sessions - Digital Behavior Mirror">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Your Sessions</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sessions.map((session: any) => (
            <div key={session.id} className="card hover:shadow-lg transition-shadow">
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-1">Session ID</p>
                <p className="font-mono text-xs text-gray-900 break-all">{session.id}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-gray-600" />
                  <div>
                    <p className="text-xs text-gray-600">Started</p>
                    <p className="text-sm text-gray-900">{new Date(session.start_time).toLocaleDateString()}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Duration</p>
                  <p className="text-sm text-gray-900">{session.duration_minutes || '-'} min</p>
                </div>
              </div>

              <div className="flex gap-2">
                <a
                  href={`/dashboard?session=${session.id}`}
                  className="btn btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  <BarChart3 size={18} />
                  View Details
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
