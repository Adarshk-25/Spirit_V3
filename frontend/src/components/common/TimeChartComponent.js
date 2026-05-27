// components/TimeChartComponent.jsx

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { useMemo, useEffect, useState } from 'react';

const formatTime = (isoStr) => {
  const d = new Date(isoStr);
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
};

const TimeChartComponent = ({ data, stroke = '#FF0000' }) => {
  const [chartData, setChartData] = useState(data);

  useEffect(() => {
    setChartData(data);
  }, [data]);

  const chartStyle = useMemo(() => ({
    grid: { stroke: "#444", strokeDasharray: "3 3" },
    axis: { stroke: "#ccc", tickLine: false, axisLine: false },
    tooltip: {
      backgroundColor: "#1f2937",
      border: "none",
      labelStyle: { color: "#fff" },
      itemStyle: { color: stroke }
    }
  }), [stroke]);

  const tooltipLabelFormatter = useMemo(() => (timestamp) => {
    const d = new Date(timestamp);
    const date = d.toLocaleDateString();
    const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return `${date} ${time}`;
  }, []);

  return (
    <div className="p-6 rounded-3xl text-white w-full">
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid {...chartStyle.grid} />
          <XAxis
            dataKey="timestamp"
            {...chartStyle.axis}
            tickFormatter={formatTime}
          />
          <YAxis {...chartStyle.axis} />
          <Tooltip
            labelFormatter={tooltipLabelFormatter}
            contentStyle={chartStyle.tooltip}
            labelStyle={chartStyle.tooltip.labelStyle}
            itemStyle={chartStyle.tooltip.itemStyle}
          />
          <Line
            type="linear"
            dataKey="value"
            stroke={stroke}
            strokeWidth={1}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TimeChartComponent;
