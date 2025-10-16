const VehicleList = ({ vehicles, refuels, onOpenVehicleModal, onViewDetails, selectedVehicleId }) => {
  // Calculate individual vehicle statistics
  const getVehicleStats = (vehicleId) => {
    const vehicleRefuels = refuels.filter(r => r.vehicleId === vehicleId).sort((a, b) => new Date(a.date) - new Date(b.date));

    if (vehicleRefuels.length === 0) {
      return {
        totalRefuels: 0,
        totalDistance: 0,
        totalFuel: 0,
        totalCost: 0,
        averageKmpl: 0,
        lastRefuelDate: null
      };
    }

    const totalRefuels = vehicleRefuels.length;
    const totalFuel = vehicleRefuels.reduce((sum, r) => sum + r.fuelLiters, 0);
    const totalCost = vehicleRefuels.reduce((sum, r) => sum + r.cost, 0);
    const averageKmpl = vehicleRefuels.reduce((sum, r) => sum + r.kmpl, 0) / vehicleRefuels.length;
    const lastRefuelDate = vehicleRefuels[vehicleRefuels.length - 1].date;

    // Calculate total distance (sum of all KMPL calculations)
    const totalDistance = vehicleRefuels.reduce((sum, r) => sum + (r.kmpl * r.fuelLiters), 0);

    return {
      totalRefuels,
      totalDistance: totalDistance || 0,
      totalFuel,
      totalCost,
      averageKmpl: averageKmpl || 0,
      lastRefuelDate
    };
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg mr-3">
            <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Your Vehicles</h3>
        </div>
        <button
          onClick={onOpenVehicleModal}
          className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 text-white font-medium py-2 px-4 rounded-lg transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center space-x-2 text-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span>Add Vehicle</span>
        </button>
      </div>

      {vehicles.length === 0 ? (
        <div className="text-center py-8">
          <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
          <p className="text-gray-500 dark:text-gray-400">No vehicles added yet. Add your first vehicle above!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {vehicles.map(vehicle => {
            const stats = getVehicleStats(vehicle.id);
            const isSelected = vehicle.id === selectedVehicleId;
            return (
              <div
                key={vehicle.id}
                onClick={() => onViewDetails(vehicle.id)}
                className={`bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 p-4 hover:bg-gray-100 dark:hover:bg-gray-600 transition-all duration-200 cursor-pointer hover:shadow-lg hover:scale-[1.02] hover:border-blue-300 dark:hover:border-blue-600 ${
                  isSelected ? 'ring-2 ring-blue-500 border-blue-500 dark:border-blue-400' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 mr-3">
                      {vehicle.type === 'car' ? (
                        <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-full">
                          <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                          </svg>
                        </div>
                      ) : (
                        <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-full">
                          <svg className="w-6 h-6 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white">{vehicle.name}</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{vehicle.make} {vehicle.model} ({vehicle.year})</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wide">
                      {vehicle.type}
                    </div>
                    {stats.lastRefuelDate && (
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Last: {new Date(stats.lastRefuelDate).toLocaleDateString('en-GB')}
                      </div>
                    )}
                    <div className="mt-1">
                      <svg className="w-4 h-4 text-gray-400 dark:text-gray-500 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                  <div className="bg-white dark:bg-gray-800 p-2 rounded border">
                    <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Refuels</div>
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">{stats.totalRefuels}</div>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-2 rounded border">
                    <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Distance</div>
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">{stats.totalDistance.toFixed(0)} km</div>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-2 rounded border">
                    <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Avg KMPL</div>
                    <div className="text-sm font-semibold text-green-600 dark:text-green-400">{stats.averageKmpl.toFixed(1)}</div>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-2 rounded border">
                    <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Total Cost</div>
                    <div className="text-sm font-semibold text-blue-600 dark:text-blue-400">₹{stats.totalCost.toFixed(2)}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default VehicleList;
