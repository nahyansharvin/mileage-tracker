import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import VehicleDetailDashboard from './pages/VehicleDetailDashboard'
import MainDashboard from './pages/MainDashboard'

// Scroll to top component
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

// Main App Component with Routing
function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<MainDashboard />} />
        <Route path="/vehicle/:vehicleId" element={<VehicleDetailDashboard />} />
      </Routes>
    </Router>
  );
}

export default App