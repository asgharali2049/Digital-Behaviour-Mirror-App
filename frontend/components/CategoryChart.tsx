import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface CategoryChartProps {
  data: Array<{
    category: string;
    total_time_minutes: number;
    percentage: number;
    activity_count: number;
  }>;
}

const getCategoryColor = (category: string): string => {
  const colors: { [key: string]: string } = {
    'Work': '#3b82f6',
    'Learning': '#10b981',
    'Social': '#f59e0b',
    'Entertainment': '#ef4444',
    'Other': '#6b7280',
  };
  return colors[category] || '#9ca3af';
};

export const CategoryChart: React.FC<CategoryChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="card h-96 flex items-center justify-center">
        <p className="text-gray-500">No data available</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Time by Category</h3>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="category" />
          <YAxis label={{ value: 'Minutes', angle: -90, position: 'insideLeft' }} />
          <Tooltip formatter={(value) => `${Math.round(value as number)} min`} />
          <Bar dataKey="total_time_minutes" fill="#3b82f6" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CategoryChart;
