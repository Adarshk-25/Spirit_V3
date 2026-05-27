import { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";

const ScreenToggle = () => {
  const { itemId } = useParams();
  const [activeTab, setActiveTab] = useState("OEE");
  const navigate = useNavigate();

  useEffect(() => {
    const path = window.location.pathname;
    setActiveTab(path.includes("/pm") ? "PM" : "OEE");
  }, [window.location.pathname]);

  const tabSwitch = useCallback((tabClicked) => {
    setActiveTab(tabClicked);
    navigate(`/${itemId}/${tabClicked.toLowerCase()}`);
  }, [navigate, itemId]);

  const tabStyles = useMemo(() => ({
    OEE: `field-with-icon cursor-pointer text-3xl font-semibold p-2 text-white ${
      activeTab === "OEE" ? "border-b-4 border-b-blue-500 text-white p-4" : ""
    }`,
    PM: `field-with-icon cursor-pointer text-3xl font-semibold p-2 text-white ${
      activeTab === "PM" ? "border-b-4 border-b-blue-500 text-white p-4" : ""
    }`
  }), [activeTab]);

  return (
    <div className="flex justify-center items-center gap-6 p-4 mt-8  rounded-xl shadow-2xl"  style={{ background: 'linear-gradient(97.23deg, #000000 0.53%, #0E0E0E 28.71%, #151515 53.33%, #1B1B1B 72.35%, #18243A 99.47%)'}}>
      <div
        className={tabStyles.OEE}
        onClick={() => tabSwitch("OEE")}
      >
        OEE Overview
      </div>
      <div
        className={tabStyles.PM}
        onClick={() => tabSwitch("PM")}
      >
        Predictive Maintenance
      </div>
    </div>
  );
};

export default ScreenToggle; 