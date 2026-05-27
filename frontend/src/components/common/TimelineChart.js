// TimelineChart.jsx
import React, { useState, useRef } from 'react';

const TimelineChart = ({ transitions = [] }) => {
  const [tooltip, setTooltip] = useState({ visible: false, content: '', x: 0, y: 0 });
  const svgRef = useRef(null);

  // Use gradient fills defined globally in the main app (OEEDashboard)
  const stateGradients = {
    Run: 'url(#greenGradient)',
    Stop: 'url(#redGradient)',
    Idle: 'url(#yellowGradient)'
  };

  // Parse timestamps to numbers
  const parsedData = transitions.map(d => ({
    ...d,
    startNum: new Date(d.start).getTime(),
    endNum: new Date(d.end).getTime(),
  }));

  if (parsedData.length === 0) {
    return (
      <div className="p-4 rounded-xl max-w-4xl mx-auto text-white relative">
        <div className="text-center text-gray-400">No state transition data available</div>
      </div>
    );
  }

  const minStart = parsedData[0].startNum;
  const maxEnd = parsedData[parsedData.length - 1].endNum;
  const totalDuration = maxEnd - minStart;
  const width = 700; // or '100%' for responsive
  const height = 100;

  const handleMouseMove = (e, data) => {
    const svgRect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - svgRect.left;
    const y = e.clientY - svgRect.top;
    setTooltip({
      visible: true,
      content: `${data.state}: ${new Date(data.startNum).toLocaleTimeString()} - ${new Date(data.endNum).toLocaleTimeString()}`,
      x: x,
      y: y
    });
  };

  return (
    <div className="p-4 rounded-xl max-w-4xl mx-auto text-white relative">
      <svg
        ref={svgRef}
        width={width}
        height={height}
        onMouseLeave={() => setTooltip({ visible: false, content: '', x: 0, y: 0 })}
        style={{ display: 'block' }}
      >
        {parsedData.map((data, idx) => {
          const x = ((data.startNum - minStart) / totalDuration) * width;
          const w = ((data.endNum - data.startNum) / totalDuration) * width;
          return (
            <rect
              key={idx}
              x={x}
              y={0}
              width={w}
              height={height}
              fill={stateGradients[data.state]}
              onMouseMove={(e) => handleMouseMove(e, data)}
              className="cursor-pointer"
            />
          );
        })}
      </svg>
      {tooltip.visible && (
        <div
          className="absolute bg-gray-800 text-white px-3 py-2 rounded-md shadow-lg z-10 whitespace-nowrap pointer-events-none text-lg font-semibold"
          style={{
            left: tooltip.x,
            top: tooltip.y - 40,
            transform: 'translate(-50%, 0)',
            minWidth: 120,
            maxWidth: 240
          }}
        >
          {tooltip.content}
        </div>
      )}
      <div className="flex justify-center gap-6 mt-4 text-xl font-semibold">
        <div className="flex items-center gap-2">
          <span className="w-8 h-4 rounded-sm" style={{ background: 'linear-gradient(180deg, #1EC4AF 0%, #0E5E54 100%)' }}></span> Run
        </div>
        <div className="flex items-center gap-2">
          <span className="w-8 h-4 rounded-sm" style={{ background: 'linear-gradient(180deg, #F47A6B 0%, #BC4B3D 100%)' }}></span> Stop
        </div>
        <div className="flex items-center gap-2">
          <span className="w-8 h-4 rounded-sm" style={{ background: 'linear-gradient(180deg, #F6E27A 0%, #F6AD55 100%)' }}></span> Idle
        </div>
      </div>
    </div>
  );
};

export default TimelineChart;
