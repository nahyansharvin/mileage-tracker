import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import VehicleList from '../components/VehicleList';
import VehicleDashboard from '../components/VehicleDashboard';
import AddVehicleForm from '../components/AddVehicleForm';
import AddRefuelForm from '../components/AddRefuelForm';
import RefuelList from '../components/RefuelList';

// Main Dashboard Component
function MainDashboard() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([
    { id: 1, name: 'My Car', make: 'Toyota', model: 'Camry', year: 2020, type: 'car' },
    { id: 2, name: 'My Bike', make: 'Honda', model: 'CBR', year: 2019, type: 'bike' }
  ]);
  const [refuels, setRefuels] = useState([
    {
      id: 1,
      vehicleId: 1,
      date: new Date('2024-08-01'),
      odometer: 14500,
      fuelLiters: 48,
      cost: 2880,
      kmpl: 17.8,
      isFullTank: true
    },
    {
      id: 2,
      vehicleId: 1,
      date: new Date('2024-08-15'),
      odometer: 14700,
      fuelLiters: 45,
      cost: 2700,
      kmpl: 18.5,
      isFullTank: false
    },
    {
      id: 3,
      vehicleId: 1,
      date: new Date('2024-09-01'),
      odometer: 15000,
      fuelLiters: 45,
      cost: 2700,
      kmpl: 18.5,
      isFullTank: true
    },
    {
      id: 4,
      vehicleId: 1,
      date: new Date('2024-09-15'),
      odometer: 15200,
      fuelLiters: 42,
      cost: 2520,
      kmpl: 19.2,
      isFullTank: false
    },
    {
      id: 5,
      vehicleId: 1,
      date: new Date('2024-10-01'),
      odometer: 15450,
      fuelLiters: 44,
      cost: 2640,
      kmpl: 18.9,
      isFullTank: true
    },
    {
      id: 6,
      vehicleId: 2,
      date: new Date('2024-08-05'),
      odometer: 7800,
      fuelLiters: 16,
      cost: 1280,
      kmpl: 33.5,
      isFullTank: true
    },
    {
      id: 7,
      vehicleId: 2,
      date: new Date('2024-08-20'),
      odometer: 7950,
      fuelLiters: 15,
      cost: 1200,
      kmpl: 35.0,
      isFullTank: false
    },
    {
      id: 8,
      vehicleId: 2,
      date: new Date('2024-09-05'),
      odometer: 8000,
      fuelLiters: 15,
      cost: 1200,
      kmpl: 35.0,
      isFullTank: true
    },
    {
      id: 9,
      vehicleId: 2,
      date: new Date('2024-09-20'),
      odometer: 8200,
      fuelLiters: 14,
      cost: 1120,
      kmpl: 36.5,
      isFullTank: false
    },
    {
      id: 10,
      vehicleId: 2,
      date: new Date('2024-10-05'),
      odometer: 8350,
      fuelLiters: 15,
      cost: 1200,
      kmpl: 35.8,
      isFullTank: true
    }
  ]);
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState(vehicles.length > 0 ? vehicles[0].id : null);

  const addVehicle = (vehicle) => {
    setVehicles([...vehicles, vehicle]);
    setIsVehicleModalOpen(false);
  };

  const addRefuel = (refuel) => {
    const vehicleRefuels = refuels.filter(r => r.vehicleId === refuel.vehicleId).sort((a,b) => b.date - a.date);
    const prevOdometer = vehicleRefuels.length > 0 ? vehicleRefuels[0].odometer : 0;
    const kmpl = prevOdometer ? (refuel.odometer - prevOdometer) / refuel.fuelLiters : 0;
    setRefuels([...refuels, { ...refuel, kmpl }]);
  };

  const handleViewDetails = (vehicleId) => {
    navigate(`/vehicle/${vehicleId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-800 dark:to-blue-900 text-white shadow-lg">
        <div className="mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold tracking-tight">Mileage Tracker</h1>
            <div className="text-sm opacity-90">Track your vehicle's fuel efficiency</div>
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
                  {refuels.length ? (refuels.reduce((sum, r) => sum + r.kmpl, 0) / refuels.length).toFixed(2) : '0.00'}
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
              refuels={refuels}
              selectedVehicleId={selectedVehicleId}
              onSelectVehicle={setSelectedVehicleId}
            />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1 space-y-6">
            <AddRefuelForm vehicles={vehicles} onAddRefuel={addRefuel} selectedVehicleId={selectedVehicleId} />
          </div>
          <div className="md:col-span-2 space-y-6">
            <VehicleList
              vehicles={vehicles}
              refuels={refuels}
              onOpenVehicleModal={() => setIsVehicleModalOpen(true)}
              onViewDetails={handleViewDetails}
              selectedVehicleId={selectedVehicleId}
            />
            <RefuelList refuels={refuels} vehicles={vehicles} selectedVehicleId={selectedVehicleId} />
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
                <AddVehicleForm onAddVehicle={addVehicle} />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default MainDashboard;
