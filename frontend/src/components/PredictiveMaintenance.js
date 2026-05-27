import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import OEEBackgroud from "../images/OEEBackgroud.jpg";
import RULComponent from "./common/RULComponent.js";
import date from '../images/Date.png';
import Anomaly from "../images/Anomaly.png";
import TimeChartComponent from "./common/TimeChartComponent.js";
import {
  fetchAllTags,
  fetchAnomalies,
  fetchRUL,
  fetchAssetMaster,
} from "../Services/predictiveMaintenanceAPIs";
import "react-datepicker/dist/react-datepicker.css";
import NotificationToast from "./common/NotificationToast.js";
import ScreenToggle from "./common/ScreenToggle.js";

const DATA_DURATION_MINUTES = parseInt(process.env.REACT_APP_DATA_DURATION_MINUTES) || 5;

const styles = `
  @keyframes fadeIn {
    0% {
      opacity: 0;
      transform: translateY(10px);
      color: red;
    }
    20% {
      opacity: 1;
      transform: translateY(0);
      color: red;
    }
    80% {
      opacity: 1;
      transform: translateY(0);
      color: red;
    }
    100% {
      opacity: 1;
      transform: translateY(0);
      color: white;
    }
  }
`;

const PredictiveMaintenance = () => {
  const { itemId } = useParams();

  const now = new Date();
  const fifteenMinutesAgo = new Date(now.getTime() - 15 * 60 * 1000);

  const formatLocalDateTime = (date) => {
    const pad = (num) => String(num).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  };

  const [fromDate, setFromDate] = useState(formatLocalDateTime(fifteenMinutesAgo));
  const [toDate, setToDate] = useState(formatLocalDateTime(now));
  const [sensorData, setSensorData] = useState({});
  const [anomalies, setAnomalies] = useState({});
  const [rulData, setRulData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [assetData, setAssetData] = useState(null);
  const [componentErrors, setComponentErrors] = useState({
    tags: null,
    anomalies: null,
    rul: null,
    asset: null,
  });

  const handleAPICall = async (apiCall, key, fallback = {}) => {
    try {
      return await apiCall();
    } catch (err) {
      setComponentErrors((prev) => ({ ...prev, [key]: err.message }));
      return { data: fallback };
    }
  };

  // Fetch asset data only once on mount
  useEffect(() => {
    const fetchAssetData = async () => {
      setLoading(true);
      try {
        const assetRes = await handleAPICall(fetchAssetMaster, "asset", []);
        const currentAsset = assetRes.data?.find((a) => a.id === itemId);
        if (currentAsset) {
          setAssetData(currentAsset);
        } else {
          setError("Asset not found");
        }
      } catch (err) {
        console.error("Error fetching asset data:", err);
        setComponentErrors((prev) => ({ ...prev, asset: err.message }));
        setError("Failed to fetch asset data");
      } finally {
        setLoading(false);
      }
    };
    fetchAssetData();
  }, [itemId]);

  const fetchStaticData = async () => {
    if (!itemId || !assetData) return;
    setLoading(true);
    setError(null);
    setComponentErrors({ tags: null, anomalies: null, rul: null, asset: null });
    try {
      const [rulRes] = await Promise.all([
        handleAPICall(() => fetchRUL({ fromdate: fromDate, enddate: toDate, asset_id: itemId }), "rul", []),
      ]);
      setRulData(rulRes || []);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Failed to fetch data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const fetchTagDataEvery5Seconds = useCallback(() => {
    const fetchLatestTags = async () => {
      if (!itemId || !assetData) return;
      const to = new Date();
      const from = new Date(to.getTime() - DATA_DURATION_MINUTES * 60 * 1000);
      const fromStr = formatLocalDateTime(from);
      const toStr = formatLocalDateTime(to);

      try {
        const [tagsRes, anomaliesRes] = await Promise.all([
          handleAPICall(() =>
            fetchAllTags({ fromdate: fromStr, enddate: toStr, asset_id: itemId }),
            "tags",
            {}
          ),
          handleAPICall(() =>
            fetchAnomalies({ fromdate: fromStr, enddate: toStr, asset_id: itemId }),
            "anomalies",
            {}
          )
        ]);
        setSensorData(tagsRes.data || {});
        setAnomalies(anomaliesRes.data || {});
      } catch (err) {
        console.error("Error fetching tags and anomalies:", err);
      }
    };

    fetchLatestTags(); // initial call
    const interval = setInterval(fetchLatestTags, 5000);
    return () => clearInterval(interval);
  }, [itemId, assetData, DATA_DURATION_MINUTES]);

  useEffect(() => {
    if (assetData) {
      fetchStaticData();
    }
  }, [assetData]);
  
  useEffect(() => {
    if (assetData) {
      const clearTagsInterval = fetchTagDataEvery5Seconds();
      return () => clearTagsInterval();
    }
  }, [fetchTagDataEvery5Seconds, assetData]);

  const handleGenerate = () => {
    fetchStaticData();
    fetchTagDataEvery5Seconds();
  };

  if (loading || error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className={`text-xl ${error ? "text-red-500" : "text-white"}`}>
          {error || "Loading..."}
        </div>
      </div>
    );
  }

  if (!assetData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-red-500">
          Asset data not available
        </div>
      </div>
    );
  }

  // Calculate the number of latest anomalies (one per tag, if present)
  const latestAnomaliesCount = assetData.tags.reduce((count, tag) => {
    const sensorType = tag.name;
    const filtered = Object.entries(anomalies)
      .filter(([key]) => key.includes(sensorType))
      .map(([key, data]) => (data.timestamps && data.timestamps.length > 0 ? 1 : 0))
      .reduce((a, b) => a + b, 0);
    return count + filtered;
  }, 0);

  return (
    <div className="md:pl-6 gap-4 bg-[#1A1B20] text-gray-800 w-full">
      <NotificationToast assetName={assetData.name} />
      <style>{styles}</style>
      {/* Header + Date Picker */}
      <div className="flex justify-between align-middle mb-8">
        <div className="text-4xl text-text-navyBlue dark:text-white">
          <ScreenToggle />
        </div>
        <div className="flex justify-end gap-4 pr-4 items-center font-semibold text-3xl text-text-navyBlue dark:text-white">
          <label>From</label>
          <div className="relative">
            <input type="datetime-local" step="1" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="text-2xl rounded-lg p-2 bg-gradient-to-r from-[#000000] via-[#151515] to-[#18243A] text-white focus:outline-none focus:ring-2 focus:ring-button-dark" />
            <img src={date} alt="date" className="absolute right-3 top-1/2 transform -translate-y-1/2 w-6 h-6 pointer-events-none" />
          </div>
          <label>To</label>
          <div className="relative">
            <input type="datetime-local" step="1" value={toDate} onChange={(e) => setToDate(e.target.value)} className="text-2xl rounded-lg p-2 bg-gradient-to-r from-[#000000] via-[#151515] to-[#18243A] text-white focus:outline-none focus:ring-2 focus:ring-button-dark" />
            <img src={date} alt="date" className="absolute right-3 top-1/2 transform -translate-y-1/2 w-6 h-6 pointer-events-none" />
          </div>
          <button onClick={handleGenerate} className="bg-gradient-to-r from-[#006EBC] to-[#003256] text-white font-bold py-3 px-10 rounded-full text-2xl shadow-md hover:opacity-90 transition">Generate</button>
        </div>
      </div>

      {/* Banner Section */}
      <div className="relative w-full h-72 md:h-80 bg-cover bg-center bg-no-repeat rounded-3xl" style={{ backgroundImage: `url(${OEEBackgroud})` }}>
        <div className="absolute inset-0 rounded-3xl" />
        <div className="absolute left-0 right-0 bottom-0 w-full translate-y-3/4 flex flex-col md:flex-row gap-4 px-2 md:px-4 z-10 overflow-visible">
          {/* Equipment Details */}
          <div className="p-4 rounded-xl flex flex-col gap-16 w-[35%] backdrop-blur-md bg-gradient-to-br from-[#000000] via-[#151515] to-[#18243A] shadow-2xl">
            <h2 className="text-3xl font-bold mb-2 text-center text-text-light dark:text-text-dark">Equipment Details</h2>
            {componentErrors.asset ? (
              <div className="text-red-500 text-center">{componentErrors.asset}</div>
            ) : assetData ? (
              <div className="flex gap-4">
                <div>
                  <p className="text-md md:text-2xl mt-2 text-white font-bold">Equipment Name:</p>
                  <p className="text-md md:text-2xl mt-2 text-white font-bold">Type:</p>
                  <p className="text-md md:text-2xl mt-2 text-white font-bold">Location:</p>
                </div>
                <div>
                  <p className="text-sm md:text-2xl mt-2 text-white">{assetData.name}</p>
                  <p className="text-sm md:text-2xl mt-2 text-white">{assetData.type}</p>
                  <p className="text-sm md:text-2xl mt-2 text-white">{assetData.location}</p>
                </div>
              </div>
            ) : <p className="text-white">No equipment details available</p>}
          </div>

          {/* Anomalies Count */}
          <div className="p-4 rounded-xl backdrop-blur-md bg-gradient-to-br from-[#000000] via-[#151515] to-[#18243A] flex flex-col gap-4 w-[15%] shadow-2xl">
            <img src={Anomaly} alt="Anomaly" className="w-16 h-16 ms-6 mt-2" />
            <h2 className="text-3xl font-bold text-center text-text-light dark:text-text-dark">Anomalies Detected</h2>
            {componentErrors.anomalies ? (
              <div className="text-red-500 text-center">{componentErrors.anomalies}</div>
            ) : (
              <div className="flex justify-center items-center text-7xl mt-8 text-textBlue font-bold">
                {latestAnomaliesCount}
              </div>
            )}
          </div>

          {/* RUL Chart */}
          <div className="rounded-xl backdrop-blur-md bg-gradient-to-br from-[#000000] via-[#151515] to-[#18243A] w-[50%] shadow-2xl">
            {componentErrors.rul ? (
              <div className="text-red-500 text-center p-4">{componentErrors.rul}</div>
            ) : (
              <RULComponent data={rulData} />
            )}
          </div>
        </div>
      </div>

      {/* Sensor Charts and Anomalies Table */}
      <div
        className="mt-[200px] md:mt-[320px] m-4 sensor-anomaly-section flex flex-col gap-8 bg-gradient-to-br from-[#000000] via-[#151515] to-[#18243A] rounded-xl"
        style={{
          maxHeight: '650px',
          overflowY: 'auto',
        }}
      >
        {assetData.tags.map((tag) => {
          const sensorType = tag.name;
          // Find the corresponding data for this tag from sensorData
          const tagData = Object.entries(sensorData).find(([key]) => key === sensorType);
          const values = tagData ? tagData[1].map(item => ({
            timestamp: item.timestamp,
            value: item.value
          })) : [];

          // Filter anomalies based on tag name
          const filteredAnomalies = Object.entries(anomalies)
            .filter(([key]) => key.includes(sensorType))
            .map(([key, data]) => {
              if (!data.timestamps || data.timestamps.length === 0) return null;
              // Find the latest timestamp
              const latestTimestamp = data.timestamps.reduce((a, b) => (new Date(a) > new Date(b) ? a : b));
              return {
                id: `${key}-${latestTimestamp}`,
                anomalyName: key,
                description: data.description,
                occurrence: latestTimestamp,
              };
            })
            .filter(Boolean); // Remove nulls

          return (
            <div key={tag.id} className="">
              <div className="flex flex-col md:flex-row gap-4 w-full p-4">
                <div className="w-1/2">
                  {componentErrors.tags ? (
                    <div className="text-red-500 text-center p-4">{componentErrors.tags}</div>
                  ) : (
                    <div className="p-6 rounded-3xl text-white ">
                      <h2 className="text-center text-3xl font-bold mb-4">{sensorType}</h2>
                      <div className="flex items-center justify-center">
                        {values.length > 0 ? (
                          <TimeChartComponent
                            data={values}
                          />
                        ) : (
                          <div className="text-center text-gray-400">
                            <p>No time series data available</p>
                            <p className="text-sm">Waiting for data...</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="w-1/2">
                  <h2 className="text-3xl font-bold text-text-light dark:text-text-dark my-4 text-center">Anomalies</h2>
                  <div className="overflow-y-auto" style={{ maxHeight: '60%' }}>
                    <table className="min-w-full table-auto text-sm text-left text-white border border-gray-700">
                      <thead>
                        <tr className="border-b border-gray-700 px-4 py-3 text-textBlue text-xl text-center">
                          <th className="px-4 py-2 border border-gray-700">Anomaly Name</th>
                          <th className="px-4 py-2 border border-gray-700">Timestamp</th>
                          <th className="px-4 py-2">Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredAnomalies.length > 0 ? (
                          filteredAnomalies.map((anomaly) => (
                            <tr
                              key={anomaly.id}
                              className="border-b border-gray-700 hover:bg-gray-800 text-red-700 text-lg"
                            >
                              <td className="border border-gray-700 px-4 py-3 break-words">{anomaly.anomalyName}</td>
                              <td className="border border-gray-700 px-4 py-3 break-words">
                                {new Date(anomaly.occurrence).toLocaleString()}
                              </td>
                              <td className="border border-gray-700 px-4 py-3 break-words">{anomaly.description}</td>
                            </tr>
                          ))
                        ) : (
                          <tr className="border-b border-gray-700">
                            <td colSpan="3" className="px-4 py-2 text-white text-center text-lg">No anomalies detected</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div >
  );
};

export default PredictiveMaintenance;
