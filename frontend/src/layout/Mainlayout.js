import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import HeaderComponent from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import ScreenToggle from '../components/common/ScreenToggle';
import sideBar from '../images/sideBar.png';

const MainLayout = () => {
  const [show, setShow] = useState(true);
  const handleSidebar = () => {
    setShow(!show);
  }
  return (
    <div className="flex h-screen bg-[#1A1B20]">
      <div className="flex-1 flex flex-col">
        <HeaderComponent />
        <div className="flex-1 overflow-auto pt-[150px] relative m-auto w-full">
          {show && (
            <Sidebar />
          )}
          <div className={`absolute fixed top-3/4 z-10 transform -translate-y-1/2 ${show ? "ps-[12%]" : ""}`}>
            <button onClick={handleSidebar} className=''>
              <img src={sideBar} />
            </button>
          </div>
          <div className={`pl-4 ${show ? "ps-[15%]" : "ps-[2%]"
            }`}>
            {/* <ScreenToggle /> */}
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
