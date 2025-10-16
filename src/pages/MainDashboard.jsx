import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout } from '../firebase';
import { useVehicles } from '../hooks/useVehicles';
import { useRefuels } from '../hooks/useRefuels';
import VehicleList from '../components/VehicleList';
import VehicleDashboard from '../components/VehicleDashboard';
import AddVehicleForm from '../components/AddVehicleForm';
import AddRefuelForm from '../components/AddRefuelForm';
import RefuelList from '../components/RefuelList';

// Main Dashboard Component
function MainDashboard() {
  const navigate = useNavigate();
  const { vehicles, loading: vehiclesLoading, addVehicle } = useVehicles();
  const { refuels, addRefuel } = useRefuels();
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState(null);

  // Calculate KMPL for all refuels using tank-to-tank method
  const refuelsWithKmpl = refuels.map(refuel => {
    const vehicleRefuels = refuels
      .filter(r => r.vehicleId === refuel.vehicleId)
      .sort((a, b) => a.odometer - b.odometer);
    
    const currentIndex = vehicleRefuels.findIndex(r => r.id === refuel.id);
    
    // Only calculate for full tank refuels
    if (currentIndex === 0 || !refuel.isFullTank) {
      return { ...refuel, kmpl: null, tankToTank: false };
    }
    
    // Find the previous full tank refuel
    let prevFullTankIndex = -1;
    for (let i = currentIndex - 1; i >= 0; i--) {
      if (vehicleRefuels[i].isFullTank) {
        prevFullTankIndex = i;
        break;
      }
    }
    
    if (prevFullTankIndex === -1) {
      return { ...refuel, kmpl: null, tankToTank: false };
    }
    
    const prevRefuel = vehicleRefuels[prevFullTankIndex];
    const distance = refuel.odometer - prevRefuel.odometer;
    
    // Calculate total fuel consumed between the two full tanks
    let totalFuel = refuel.fuelLiters;
    for (let i = prevFullTankIndex + 1; i < currentIndex; i++) {
      totalFuel += vehicleRefuels[i].fuelLiters;
    }
    
    const kmpl = distance > 0 && totalFuel > 0 ? distance / totalFuel : null;
    return { ...refuel, kmpl, tankToTank: true };
  });

  useEffect(() => {
    if (!vehiclesLoading && vehicles.length > 0 && !selectedVehicleId) {
      setSelectedVehicleId(vehicles[0].id);
    }
  }, [vehicles, vehiclesLoading, selectedVehicleId]);

  const handleAddVehicle = async (vehicle) => {
    try {
      await addVehicle(vehicle);
      setIsVehicleModalOpen(false);
    } catch (error) {
      console.error('Error adding vehicle:', error);
    }
  };

  const handleAddRefuel = async (refuel) => {
    try {
      await addRefuel(refuel);
    } catch (error) {
      console.error('Error adding refuel:', error);
    }
  };

  const handleViewDetails = (vehicleId) => {
    navigate(`/vehicle/${vehicleId}`);
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-800 dark:to-blue-900 text-white shadow-lg">
        <div className="mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold tracking-tight">Mileage Tracker</h1>
            <div className="flex items-center space-x-4">
              <div className="text-sm opacity-90">Track your vehicle's fuel efficiency</div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors duration-200 flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">Dashboard Overview</h2>
          <p className="text-gray-600 dark:text-gray-300">Monitor your vehicles and fuel efficiency</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Total Vehicles</h3>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{vehicles.length}</p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
                <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Total Refuels</h3>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{refuels.length}</p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900 rounded-full">
                <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Average KMPL</h3>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                  {(() => {
                    const tankToTankRefuels = refuelsWithKmpl.filter(r => r.tankToTank && r.kmpl !== null);
                    return tankToTankRefuels.length 
                      ? (tankToTankRefuels.reduce((sum, r) => sum + r.kmpl, 0) / tankToTankRefuels.length).toFixed(2) 
                      : 'N/A';
                  })()}
                </p>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-full">
                <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Vehicle Selector and Dashboard */}
        {vehicles.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Vehicle Dashboard</h2>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600 dark:text-gray-300">Select Vehicle:</span>
                <select
                  value={selectedVehicleId || ''}
                  onChange={(e) => setSelectedVehicleId(parseInt(e.target.value))}
                  className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {vehicles.map(vehicle => (
                    <option key={vehicle.id} value={vehicle.id}>
                      {vehicle.name} ({vehicle.make} {vehicle.model})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <VehicleDashboard
              vehicles={vehicles}
              refuels={refuelsWithKmpl}
              selectedVehicleId={selectedVehicleId}
              onSelectVehicle={setSelectedVehicleId}
            />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1 space-y-6">
            <AddRefuelForm vehicles={vehicles} onAddRefuel={handleAddRefuel} selectedVehicleId={selectedVehicleId} />
          </div>
          <div className="md:col-span-2 space-y-6">
            <VehicleList
              vehicles={vehicles}
              refuels={refuels}
              onOpenVehicleModal={() => setIsVehicleModalOpen(true)}
              onViewDetails={handleViewDetails}
              selectedVehicleId={selectedVehicleId}
            />
            <RefuelList refuels={refuelsWithKmpl} vehicles={vehicles} selectedVehicleId={selectedVehicleId} />
          </div>
        </div>

        {/* Vehicle Modal */}
        {isVehicleModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add New Vehicle</h3>
                  <button
                    onClick={() => setIsVehicleModalOpen(false)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <AddVehicleForm onAddVehicle={handleAddVehicle} />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default MainDashboard;
