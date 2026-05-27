import { Route, Routes } from 'react-router-dom';
import MainLayout from './layout/Mainlayout';
import OEEDashboard from './components/OEEDashboard';
import PredictiveMaintenance from './components/PredictiveMaintenance';
import Configuration from './components/Configuration';

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        {/* No need for index route — Sidebar will redirect on its own */}
        <Route path="/:itemId/oee" element={<OEEDashboard />} />
        <Route path="/:itemId/pm" element={<PredictiveMaintenance />} />
        <Route path="/configuration" element={<Configuration />} />
      </Route>
    </Routes>
  );
}

export default App;
