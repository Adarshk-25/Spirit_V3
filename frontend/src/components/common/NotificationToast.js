import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react'; // Optional: Lucide for icons, or use plain text ✖

const NotificationToast = ({assetName}) => {
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    setShowToast(true); // Show on load

    const timer = setTimeout(() => {
      setShowToast(false); // Auto-hide after 5 sec
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {showToast && (
        <div className="fixed right-0 z-50 flex items-center gap-4 px-4 py-3 bg-white/90 rounded-lg shadow-lg border border-gray-200">
          <div className="text-red-700 text-3xl font-bold">
            {assetName} - Velocity_X - Shaft Imbalence
          </div>
          <button onClick={() => setShowToast(false)} className="text-black text-xl hover:text-black">
            <X size={50} />
          </button>
        </div>
      )}
    </>
  );
};

export default NotificationToast;
