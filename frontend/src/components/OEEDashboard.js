import React, { useEffect, useRef, useState, useMemo, useCallback } from "react";
import * as d3 from "d3";
import dot from '../images/dot.svg';
import error from '../images/error.svg';
import tick from '../images/tick.svg';
import OEEBackgroud from '../images/OEEBackgroud.jpg';
import Availability from '../images/Availability.png';
import Performance from '../images/Performance.png';
import date from '../images/Date.png';
import Quality from '../images/Quality.png';
import { useParams } from "react-router-dom";
import {
  BarChart, Bar, XAxis, YAxis, Legend, PieChart, Pie, Cell, ResponsiveContainer, LabelList
} from 'recharts';
import CircularProgress from "./CircularProgress";
import ScreenToggle from "./common/ScreenToggle";
import TimelineChart from "./common/TimelineChart";
import { fetchOEEKPI, fetchOEE, fetchStateTnx } from '../Services/OeeAPIs';

const OEEDashboard = () => {
  const { itemId } = useParams();

  const now = new Date();
  const fifteenMinutesAgo = new Date(now.getTime() - 15 * 60 * 1000);

  const formatLocalDateTime = (date) => {
    const pad = (num) => String(num).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  };
  const [fromDate, setFromDate] = useState(formatLocalDateTime(fifteenMinutesAgo));
  const [toDate, setToDate] = useState(formatLocalDateTime(now));
  const [kpiData, setKpiData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [oeeData, setOeeData] = useState({
    availability: 0,
    performance: 0,
    quality: 0,
    oee: 0,
    runtime_seconds: 0,
    stoptime_seconds: 0,
    idletime_seconds: 0
  });
  const [stateTransitions, setStateTransitions] = useState([]);

  const cardSection = useMemo(() => [
    { name: "Availability", percent: oeeData.availability || 0 },
    { name: "Performance", percent: oeeData.performance || 0 },
    { name: "Quality", percent: oeeData.quality || 0 },
  ], [oeeData]);

  const barData = useMemo(() => [
    { name: 'Target', value: 130 },
    { name: 'Actual', value: 90 },
  ], []);

  const pieData = useMemo(() => [
    { name: 'Good', value: 60 },
    { name: 'Bad', value: 30 },
  ], []);

  const condition = 'run';

  const fetchKpiData = async () => {
    try {
      setLoading(true);
      const response = await fetchOEEKPI({
        fromdate: fromDate,
        enddate: toDate,
        asset_id: itemId
      });
      setKpiData(response);
    } catch (error) {
      console.error('Error fetching KPI data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOeeData = async () => {
    try {
      setLoading(true);
      const response = await fetchOEE({
        fromdate: fromDate,
        enddate: toDate,
        asset_id: itemId
      });
      setOeeData({
        availability: response.availability || 0,
        performance: response.performance || 0,
        quality: response.quality || 0,
        oee: response.oee || 0,
        runtime_seconds: response.runtime_seconds || 0,
        stoptime_seconds: response.stoptime_seconds || 0,
        idletime_seconds: response.idletime_seconds || 0
      });
    } catch (error) {
      console.error('Error fetching OEE data:', error);
      // Set default values on error
      setOeeData({
        availability: 0,
        performance: 0,
        quality: 0,
        oee: 0,
        runtime_seconds: 0,
        stoptime_seconds: 0,
        idletime_seconds: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStateTransitions = async () => {
    try {
      const response = await fetchStateTnx({
        fromdate: fromDate,
        enddate: toDate,
        asset_id: itemId
      });
      setStateTransitions(response);
    } catch (error) {
      console.error('Error fetching state transitions:', error);
    }
  };

  useEffect(() => {
    if (itemId) {
      fetchOeeData();
      fetchKpiData();
      fetchStateTransitions();
    }
  }, [itemId]);

  const handleGenerate = useCallback(() => {
    fetchKpiData();
    fetchOeeData();
    fetchStateTransitions();
  }, [fromDate, toDate, itemId]);

  const kpiImages = {
    Availability: Availability,
    Performance: Performance,
    Quality: Quality,
  };

  return (
    <div className="w-full min-h-screen bg-[#1A1B20] text-white px-2 md:px-8 transition-all">
      {/* Global SVG Gradients for charts */}
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="greenGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1EC4AF" />
            <stop offset="100%" stopColor="#0E5E54" />
          </linearGradient>
          <linearGradient id="redGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F47A6B" />
            <stop offset="100%" stopColor="#BC4B3D" />
          </linearGradient>
          <linearGradient id="yellowGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFBF62" />
            <stop offset="100%" stopColor="#E0911F" />
          </linearGradient>
        </defs>
      </svg>
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div className="font-bold text-2xl md:text-4xl text-white"><ScreenToggle /></div>
        <div className="flex justify-end gap-4 pr-4 items-center font-semibold text-3xl text-text-navyBlue dark:text-white">
          <label>From</label>
          <div className="relative">
            <input type="datetime-local" step="1" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="text-2xl rounded-lg p-2 r bg-gradient-to-r from-[#000000] via-[#151515] to-[#18243A] text-white focus:outline-none focus:ring-2 focus:ring-button-dark" />
            <img src={date} alt="date" className="absolute right-3 top-1/2 transform -translate-y-1/2 w-6 h-6 pointer-events-none" />
          </div>
          <label>To</label>
          <div className="relative">
            <input type="datetime-local" step="1" value={toDate} onChange={(e) => setToDate(e.target.value)} className="text-2xl rounded-lg p-2 r bg-gradient-to-r from-[#000000] via-[#151515] to-[#18243A] text-white focus:outline-none focus:ring-2 focus:ring-button-dark" />
            <img src={date} alt="date" className="absolute right-3 top-1/2 transform -translate-y-1/2 w-6 h-6 pointer-events-none" />
          </div>
          <button onClick={handleGenerate} className="bg-gradient-to-r from-[#006EBC] to-[#003256] text-white font-bold py-3 px-10 rounded-full text-2xl shadow-md hover:opacity-90 transition">Generate</button>
        </div>
      </div>
      {/* Banner Section */}
      <div className="relative w-full h-72 md:h-80 bg-cover bg-center bg-no-repeat rounded-3xl" style={{ backgroundImage: `url(${OEEBackgroud})` }}>
        <div className="absolute inset-0 rounded-3xl" />
        {/* Floating Cards */}
        <div className="absolute left-0 right-0 bottom-0 w-full translate-y-3/4 flex flex-col md:flex-row gap-4 px-2 md:px-4 z-10 overflow-visible">
          {/* OEE Card - flex-grow for max width */}
          <div className="flex-grow min-w-0 p-4 rounded-xl r flex flex-col md:flex-row items-center justify-between backdrop-blur-md bg-gradient-to-br from-[#000000] via-[#151515] to-[#18243A] shadow-2xl">
            <div className="flex flex-col justify-between w-2/5 h-full ps-8 py-8">
              <div className="text-xl md:text-4xl font-bold mb-2 text-white">OEE</div>
            </div>
            <div className="flex justify-between items-center w-3/5">
              <CircularProgress percent={parseFloat(oeeData.oee)} size={200} stroke={24} strokecolor="#4CA0F5" />
              <div className="flex flex-col gap-4 mr-40">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-4 rounded-sm" style={{ background: 'linear-gradient(180deg, #1EC4AF 0%, #0E5E54 100%)' }}></span>
                  <span className="text-3xl font-bold">Run Time:</span>
                  <span className="text-xl font-semibold"> {(oeeData.runtime_seconds / 60).toFixed(1)} minutes</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-8 h-4 rounded-sm" style={{ background: 'linear-gradient(180deg, #F47A6B 0%, #BC4B3D 100%)' }}></span>
                  <span className="text-3xl font-bold">Stop Time:</span>
                  <span className="text-xl font-semibold"> {(oeeData.stoptime_seconds / 60).toFixed(1)} minutes</span>
                </div>
                <div className="flex items-center gap-2">
                <span className="w-8 h-4 rounded-sm" style={{ background: 'linear-gradient(180deg, #F6E27A 0%, #F6AD55 100%)' }}></span>
                  <span className="text-3xl font-bold">Idle Time:</span>
                  <span className="text-xl font-semibold"> {(oeeData.idletime_seconds / 60).toFixed(1)} minutes</span>
                </div>
              </div>
            </div>
          </div>
          {/* Condition Card - shrink to fit */}
          <div className="flex-shrink-0 w-full md:w-auto md:min-w-[180px] px-12 py-4 rounded-xl text-center gap-4 backdrop-blur-md bg-gradient-to-br from-[#000000] via-[#151515] to-[#18243A] flex flex-col items-center justify-center shadow-2xl">
            <div className="text-lg md:text-3xl font-bold mb-2 text-white">Condition</div>
            <div className="flex flex-col gap-4 items-center justify-center">
              {/* Stop */}
              <svg width="80" height="80" style={{ margin: '0.5rem' }}>
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  stroke="#F47A6B"
                  strokeWidth="4"
                  fill={condition === 'stop' ? 'url(#redGradient)' : 'none'}
                />
              </svg>
              {/* Idle */}
              <svg width="80" height="80" style={{ margin: '0.5rem' }}>
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  stroke="#FFBF62"
                  strokeWidth="4"
                  fill={condition === 'idle' ? 'url(#yellowGradient)' : 'none'}
                />
              </svg>
              {/* Run */}
              <svg width="80" height="80" style={{ margin: '0.5rem' }}>
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  stroke="#1EC4AF"
                  strokeWidth="4"
                  fill={condition === 'run' ? 'url(#greenGradient)' : 'none'}
                />
              </svg>
            </div>
          </div>
          {/* KPIs Card - shrink to fit */}
          <div className="flex-shrink-0 w-full md:w-auto md:min-w-[350px] rounded-lg py-4 px-8 gap-8 r backdrop-blur-md bg-gradient-to-br from-[#000000] via-[#151515] to-[#18243A] flex flex-col shadow-2xl">
            <div className="font-semibold text-lg md:text-4xl text-white text-center">KPIs</div>
            <div className="flex flex-col gap-4 md:gap-6 justify-center mt-2">

              {loading ? (
                <div className="text-center">Loading...</div>
              ) : (
                <div className="flex flex-col gap-2 md:gap-4">
                  <div className="flex gap-2 md:gap-4 items-center">
                    <img className="w-4 h-4 md:w-6 md:h-6" src={dot} alt="TEEP" />
                    <p className="text-lg md:text-2xl font-semibold text-textBlue">TEEP</p>
                  </div>
                  <p className="text-xs md:text-2xl text-white">{kpiData.TEEP_percent}</p>
                  <div className="flex gap-2 md:gap-4 items-center">
                    <img className="w-4 h-4 md:w-6 md:h-6" src={tick} alt="TEEP" />
                    <p className="text-lg md:text-2xl font-semibold text-textBlue">MTTR</p>
                  </div>
                  <p className="text-xs md:text-2xl text-white">{kpiData.MTTR_seconds}</p>
                  <div className="flex gap-2 md:gap-4 items-center">
                    <img className="w-4 h-4 md:w-6 md:h-6" src={error} alt="TEEP" />
                    <p className="text-lg md:text-2xl font-semibold text-textBlue">MTFB</p>
                  </div>
                  <p className="text-xs md:text-2xl text-white">{kpiData.MTBF_seconds}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Add margin-top to push the next section below the floating cards */}
      <div className="mt-[200px] md:mt-[350px] flex flex-col gap-8 px-2 md:px-4">
        {/* KPI Cards */}
        <div className="flex flex-col md:flex-row gap-4 w-full">
          {cardSection.map((kpi, index) => {
            let strokeColor = "";
            if (kpi.name === "Availability") strokeColor = "#FFBF62";
            else if (kpi.name === "Performance") strokeColor = "#F47A6B";
            else if (kpi.name === "Quality") strokeColor = "#1EC4AF";
            return (
              <div key={index} className="p-4 rounded-xl w-full md:w-1/3 r backdrop-blur-md bg-gradient-to-br from-[#000000cc] via-[#151515cc] to-[#18243Acc] flex flex-row h-72 shadow-2xl">
                <div className="flex flex-col justify-between ps-8 py-8">
                  <div className="text-lg md:text-3xl font-bold mb-2 text-white flex items-center gap-4">
                    <img src={kpiImages[kpi.name]} alt={kpi.name} className="w-8 h-8" />
                    {kpi.name}
                  </div>
                </div>
                <div className="flex justify-center w-full ml-8">
                  <CircularProgress percent={parseFloat(kpi.percent)} size={180} stroke={24} strokecolor={strokeColor} />
                </div>
              </div>
            )
          })}
        </div>
        {/* Machine State Timeline & Runtime Section */}
        <div className="flex flex-col md:flex-row gap-4 w-full">
          {/* Machine State Timeline (Left Side) */}
          <div className="w-full md:w-1/3 space-y-4">
            <div className="p-4 rounded-xl text-white h-full r backdrop-blur-md bg-gradient-to-br from-[#000000cc] via-[#151515cc] to-[#18243Acc] shadow-2xl">
              <h3 className="text-lg md:text-3xl font-semibold mb-4">Machine State</h3>
              <TimelineChart transitions={stateTransitions.transitions || []} />
            </div>
          </div>
          {/* Target Vs Actual Count */}
          <div className="p-4 rounded-xl text-white w-full md:w-1/3 r backdrop-blur-md bg-gradient-to-br from-[#000000cc] via-[#151515cc] to-[#18243Acc] flex flex-col items-center shadow-2xl">
            <h3 className="text-3xl font-semibold text-center mb-4">Target Vs Actual Count</h3>
            <div className="flex justify-center w-full">
              <ResponsiveContainer width="30%" height={250}>
                <BarChart data={barData}>
                  <XAxis dataKey="name" tick={{ fill: '#fff' }} />
                  <YAxis tick={{ fill: '#fff' }} />
                  <Bar dataKey="value">
                    <Cell fill="url(#greenGradient)" />
                    <Cell fill="url(#redGradient)" />
                    <LabelList dataKey="value" position="top" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          {/* Good & Bad Parts */}
          <div className="p-4 rounded-xl w-full md:w-1/3 text-white r backdrop-blur-md bg-gradient-to-br from-[#000000cc] via-[#151515cc] to-[#18243Acc] flex flex-col items-center shadow-2xl">
            <h3 className="text-3xl font-semibold text-center mb-4">Good & Bad Parts</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart className="w-full h-full">
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                >
                  <Cell fill="url(#greenGradient)" />
                  <Cell fill="url(#redGradient)" />
                </Pie>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div >
  );
};

export default OEEDashboard;
