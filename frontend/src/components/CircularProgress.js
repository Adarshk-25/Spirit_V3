import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

const CircularProgress = ({ percent = 75, size = 150, stroke = 12, strokecolor}) => {
  const ref = useRef();
  useEffect(() => {
    const radius = (size - stroke) / 2;
    const totalAngle = 320; // Total visible angle
    // const gapAngle = 360 - totalAngle; // Hidden gap
    const startAngle = -totalAngle / 2; // Centered gap at bottom
    const progressAngle = (totalAngle * percent) / 100;

    const svg = d3.select(ref.current);
    svg.selectAll('*').remove(); // Clear previous render

    const g = svg.attr('width', size + stroke * 2)
    .attr('height', size + stroke * 2)
    .append('g')
    .attr('transform', `translate(${(size + stroke * 2) / 2}, ${(size + stroke * 2) / 2})`);

    // Background arc (gray)
    const backgroundArc = d3.arc()
      .innerRadius(radius)
      .outerRadius(radius + stroke)
      .startAngle((startAngle * Math.PI) / 180)
      .endAngle(((startAngle + totalAngle) * Math.PI) / 180)
      .cornerRadius(stroke / 2);

    g.append('path')
      .attr('d', backgroundArc)
      .attr('fill', '#535151');

    // Foreground arc (progress)
    const progressArc = d3.arc()
      .innerRadius(radius)
      .outerRadius(radius + stroke)
      .startAngle((startAngle * Math.PI) / 180)
      .endAngle(((startAngle + progressAngle) * Math.PI) / 180)
      .cornerRadius(stroke / 2);

    g.append('path')
      .attr('d', progressArc)
      .attr('fill', strokecolor);

    // Add percentage text in center
    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('fill', 'white')
      .attr('font-size', size * 0.2)
      .attr('font-weight', 'bold')
      .text(`${percent}%`);
  }, [percent, size, stroke, strokecolor]);

  return (
    <div className="flex items-center justify-center p-4">
      <svg ref={ref} className="block" />
    </div>
  );
};

export default CircularProgress;
