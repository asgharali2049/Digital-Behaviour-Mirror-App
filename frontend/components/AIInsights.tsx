import React from 'react';
import { AlertCircle, CheckCircle, AlertTriangle, Info } from 'lucide-react';

interface AIInsightsProps {
  insights: Array<{
    insight: string;
    recommendation: string;
    severity: 'low' | 'medium' | 'high';
  }>;
}

export const AIInsights: React.FC<AIInsightsProps> = ({ insights }) => {
  if (!insights || insights.length === 0) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">AI Insights</h3>
        <p className="text-gray-500">No insights available yet</p>
      </div>
    );
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high':
        return <AlertCircle className="text-red-600" size={20} />;
      case 'medium':
        return <AlertTriangle className="text-yellow-600" size={20} />;
      case 'low':
      default:
        return <CheckCircle className="text-green-600" size={20} />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-50 border-red-200';
      case 'medium':
        return 'bg-yellow-50 border-yellow-200';
      case 'low':
      default:
        return 'bg-green-50 border-green-200';
    }
  };

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Info size={20} />
        AI Insights & Recommendations
      </h3>
      <div className="space-y-4">
        {insights.map((item, idx) => (
          <div
            key={idx}
            className={`border-l-4 p-4 rounded ${getSeverityColor(item.severity)}`}
          >
            <div className="flex gap-3">
              <div className="mt-1">{getSeverityIcon(item.severity)}</div>
              <div className="flex-1">
                <p className="font-semibold text-gray-900 mb-1">{item.insight}</p>
                <p className="text-sm text-gray-700">{item.recommendation}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AIInsights;
