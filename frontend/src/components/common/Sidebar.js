import { useEffect, useState, useCallback, useMemo } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import axiosInstance from '../../Services/axiosInstance';

const Sidebar = () => {
  const [openLocations, setOpenLocations] = useState({});
  const [openMenu, setOpenMenu] = useState({ assets: true });
  const [motorsByLocation, setMotorsByLocation] = useState({});
  const [selectedMotorId, setSelectedMotorId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  const toggleMenu = useCallback((menu) => {
    setOpenMenu((prev) => ({ ...prev, [menu]: !prev[menu] }));
  }, []);

  const toggleLocation = useCallback((loc) => {
    setOpenLocations((prev) => ({ ...prev, [loc]: !prev[loc] }));
  }, []);

  const handleSelect = useCallback((motorId) => {
    setSelectedMotorId(motorId);
    // Always navigate to OEE when coming from configuration or root
    let tab = 'oee';
    if (location.pathname.includes('/pm')) {
      tab = 'pm';
    }
    navigate(`/${motorId}/${tab}`);
  }, [location.pathname, navigate]);

  const fetchAssets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await axiosInstance.post('/asset/assetMaster');
      if (response.data?.success) {
        const assets = response.data.data;

        const grouped = assets.reduce((acc, asset) => {
          (acc[asset.location] = acc[asset.location] || []).push({
            id: asset.id,
            name: asset.name,
            type: asset.type,
            location: asset.location,
            tags: asset.tags
          });
          return acc;
        }, {});

        setMotorsByLocation(grouped);

        const pathParts = location.pathname.split('/');
        const currentMotorId = pathParts[1];

        if (currentMotorId && assets.some(a => a.id === currentMotorId)) {
          setSelectedMotorId(currentMotorId);
          const firstLocation = Object.keys(grouped).find(loc =>
            grouped[loc].some(m => m.id === currentMotorId)
          );
          setOpenLocations({ [firstLocation]: true });
        } else {
          if (location.pathname.startsWith('/configuration')) {
            return;
          }
          const firstLocation = Object.keys(grouped)[0];
          const firstMotor = grouped[firstLocation][0];
          setOpenLocations({ [firstLocation]: true });
          setSelectedMotorId(firstMotor.id);

          const shouldRedirect = !['/oee', '/pm'].some(path => location.pathname.includes(path));
          if (shouldRedirect || location.pathname === "/") {
            navigate(`/${firstMotor.id}/oee`);
          }
        }
      } else {
        throw new Error("Asset fetch failed");
      }
    } catch (err) {
      console.error('Error fetching assets:', err);
      setError('Failed to load assets');
    } finally {
      setLoading(false);
    }
  }, [navigate, location.pathname]);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  // If on /configuration, unselect asset and close all locations
  useEffect(() => {
    if (location.pathname.startsWith('/configuration')) {
      setSelectedMotorId(null);
      setOpenLocations({});
    }
  }, [location.pathname]);

  const locationList = useMemo(() => {
    return Object.entries(motorsByLocation).map(([loc, motors]) => (
      <li key={loc}>
        <div
          className="px-4 py-2 hover:bg-[#232A3B] cursor-pointer flex justify-between items-center transition"
          onClick={(e) => { e.stopPropagation(); toggleLocation(loc); }}
        >
          <span className="font-medium">{loc}</span>
          {openLocations[loc] ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
        </div>
        {openLocations[loc] && (
          <ul className="ml-2 border-l border-border pl-2">
            {motors.map((motor) => (
              <li
                key={motor.id}
                className={`px-4 py-2 my-1 rounded-lg cursor-pointer transition font-medium text-xl flex items-center gap-2 ${selectedMotorId === motor.id ? "bg-gradient-to-r from-[#006EBC] to-[#003256] text-white shadow" : "hover:bg-[#232A3B] text-gray-300"}`}
                onClick={(e) => { e.stopPropagation(); handleSelect(motor.id); }}
              >
                {motor.name}
              </li>
            ))}
          </ul>
        )}
      </li>
    ));
  }, [motorsByLocation, openLocations, selectedMotorId, toggleLocation, handleSelect]);

  const sidebarBaseClass = "md:block fixed top-[150px] left-0 h-[calc(100vh-150px)] w-[15%] bg-[#000000] text-white shadow-lg transition-all duration-300 overflow-y-auto ";

  if (loading || error) {
    return (
      <div className={sidebarBaseClass}>
        <div className="p-6 bg-primary text-white h-full rounded-xl flex items-center justify-center text-center">
          {error ? <div className="text-red-500">{error}</div> : "Loading assets..."}
        </div>
      </div>
    );
  }

  return (
    <div className={sidebarBaseClass}>
      <div className="p-4 h-full flex flex-col gap-4">
        <div
          className="cursor-pointer flex flex-col justify-between px-4 py-3 rounded-xl shadow hover:bg-opacity-80 transition"
          onClick={() => toggleMenu("assets")}
        >
          <span className="flex flex-row justify-between font-semibold tracking-wide text-3xl">Assets {openMenu.assets ? <ChevronUp size={30} /> : <ChevronDown size={30} />}</span>
          {openMenu.assets && (
            <div className="mt-2 rounded-xl">
              <ul className="py-1 text-2xl">
                {locationList}
              </ul>
            </div>
          )}
        </div>
        <div className="px-4 py-3 rounded-xl shadow font-semibold text-3xl cursor-pointer hover:bg-opacity-80 transition" onClick={() => navigate('/configuration')}>
          Configuration
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
