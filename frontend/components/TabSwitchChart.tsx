import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface TabSwitchChartProps {
  data: Array<{
    hour: number;
    switches: number;
  }>;
}

export const TabSwitchChart: React.FC<TabSwitchChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="card h-96 flex items-center justify-center">
        <p className="text-gray-500">No data available</p>
      </div>
    );
  }

  // Filter to only hours with data
  const filteredData = data.filter(d => d.switches > 0);

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Tab Switches Over Time</h3>
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="hour" 
            label={{ value: 'Hour of Day', position: 'insideBottomRight', offset: -5 }}
          />
          <YAxis label={{ value: 'Switches', angle: -90, position: 'insideLeft' }} />
          <Tooltip 
            formatter={(value) => `${value} switches`}
            labelFormatter={(label) => `${label}:00`}
          />
          <Line 
            type="monotone" 
            dataKey="switches" 
            stroke="#8b5cf6" 
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TabSwitchChart;
