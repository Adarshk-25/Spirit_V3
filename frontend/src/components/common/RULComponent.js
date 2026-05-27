import React, { useMemo, useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceDot,
  ReferenceLine,
  Label,
  ResponsiveContainer
} from 'recharts';

const RULComponent = ({ data }) => {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (data && data.data && data.data.length > 0) {
      setIsLoading(true);
      const timer = setTimeout(() => setIsLoading(false), 1000); // 1 second loading
      return () => clearTimeout(timer);
    }
  }, [data]);

  const formatDate = (isoStr) => {
    const date = new Date(isoStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  const tooltipLabelFormatter = (isoStr) => {
    const date = new Date(isoStr);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const chartStyle = useMemo(() => ({
    grid: { stroke: "#444", strokeDasharray: "3 3" },
    axis: { stroke: "#ccc", tickLine: false, axisLine: false },
    tooltip: {
      backgroundColor: "#1f2937",
      border: "none",
      labelStyle: { color: "#fff" },
      itemStyle: { color: "#FF0000" }
    }
  }));
  
  const failureDateISO = useMemo(() => {
    if (!data?.RUL) return null;
    const currentDate = new Date();
    const futureDate = new Date(currentDate.getTime() + data.RUL * 24 * 60 * 60 * 1000);
    return futureDate.toISOString();
  }, [data?.RUL]);

  const chartData = useMemo(() => {
    if (!data?.data) return [];
    const points = data.data.map((d) => ({
      time: d.timestamp,
      value: parseFloat(d.value)
    }));
    if (failureDateISO) {
      points.push({ time: failureDateISO, value: null });
    }
    return points;
  }, [data?.data, failureDateISO]);

  if (!data || !data.data || data.data.length === 0) {
    return (
      <div className="p-4 rounded-xl text-white h-full">
        <h2 className="text-3xl font-bold text-center mb-4">Remaining Useful Life (RUL)</h2>
        <div className="h-[300px] flex items-center justify-center">
          <p className="text-gray-400">No RUL data available</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-4 rounded-xl text-white h-full">
        <h2 className="text-3xl font-bold text-center mb-4">Remaining Useful Life (RUL)</h2>
        <div className="h-[300px] flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-xl text-white h-full">
      <h2 className="text-3xl font-bold text-center mb-4">Remaining Useful Life (RUL)</h2>
      <div className="h-[300px] pt-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 20, right: 60, left: 0, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="time" stroke="#ccc" tickFormatter={formatDate}>
              <Label value="Time" offset={-5} position="insideBottom" />
            </XAxis>
            <YAxis stroke="#ccc" domain={[0, 'auto']}>
              <Label value="SOH" angle={-90} position="insideLeft" />
            </YAxis>
            <Tooltip 
            labelFormatter={tooltipLabelFormatter}
            contentStyle={chartStyle.tooltip}
            labelStyle={chartStyle.tooltip.labelStyle}
            itemStyle={chartStyle.tooltip.itemStyle}
             />
            <Line type="monotone" dataKey="value" stroke="#60a5fa" strokeWidth={2} dot={true} />

            {data.AHLX && data.AHLY && (
              <ReferenceDot
                x={data.AHLX}
                y={data.AHLY}
                r={6}
                fill="#4ade80"
                stroke="none"
                label={{ value: 'Current Point', position: 'top', fill: '#4ade80' }}
              />
            )}

            {failureDateISO && data.LL && (
              <>
                <ReferenceLine x={failureDateISO} stroke="#ef4444" strokeDasharray="3 3" />
                <ReferenceLine y={data.LL} stroke="#ef4444" strokeDasharray="3 3" />
                <ReferenceDot
                  x={failureDateISO}
                  y={data.LL}
                  r={6}
                  fill="#ef4444"
                  stroke="none"
                  label={{ value: 'Failure Point', position: 'top', fill: '#ef4444' }}
                />
              </>
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default RULComponent;