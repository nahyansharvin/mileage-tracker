const RefuelList = ({ refuels, vehicles, selectedVehicleId }) => {
  const getVehicleName = (id) => vehicles.find(v => v.id === id)?.name || 'Unknown';

  // Filter refuels by selected vehicle
  const filteredRefuels = selectedVehicleId
    ? refuels.filter(refuel => refuel.vehicleId === selectedVehicleId)
    : refuels;

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex items-center mb-4">
        <div className="p-2 bg-indigo-100 dark:bg-indigo-900 rounded-lg mr-3">
          <svg className="w-5 h-5 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Refuel History {selectedVehicleId && `(${getVehicleName(selectedVehicleId)})`}
        </h3>
      </div>
      {filteredRefuels.length === 0 ? (
        <div className="text-center py-8">
          <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <p className="text-gray-500 dark:text-gray-400">
            {selectedVehicleId
              ? `No refuel records for ${getVehicleName(selectedVehicleId)} yet.`
              : 'No refuel records yet. Add your first refuel above!'
            }
          </p>
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {filteredRefuels.slice().reverse().map(refuel => (
            <div key={refuel.id} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{getVehicleName(refuel.vehicleId)}</span>
                  <span className="ml-2 text-xs text-gray-500 dark:text-gray-400 bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded-full">
                    {refuel.date.toLocaleDateString('en-GB')}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-green-600 dark:text-green-400">
                    {refuel.kmpl !== null && refuel.kmpl !== undefined ? refuel.kmpl.toFixed(2) + ' KMPL' : 'N/A'}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Odometer:</span>
                  <div className="font-medium text-gray-900 dark:text-white">{refuel.odometer.toLocaleString()} km</div>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Fuel:</span>
                  <div className="font-medium text-gray-900 dark:text-white">{refuel.fuelLiters} L</div>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Cost:</span>
                  <div className="font-medium text-gray-900 dark:text-white">₹{refuel.cost.toFixed(2)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RefuelList;
