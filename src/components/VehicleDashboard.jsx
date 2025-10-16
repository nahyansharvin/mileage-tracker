import { useState } from 'react';

const VehicleDashboard = ({ vehicles, refuels, selectedVehicleId }) => {
  const [timeRange, setTimeRange] = useState('all');

  // Convert selectedVehicleId to number if it's a string to handle type coercion
  const vehicleId = typeof selectedVehicleId === 'string' ? parseInt(selectedVehicleId) : selectedVehicleId;
  const selectedVehicle = vehicles.find(v => v.id === vehicleId);

  if (!selectedVehicle) {
    return (
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="text-center py-8">
          <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <p className="text-gray-500 dark:text-gray-400">Select a vehicle to view its dashboard</p>
        </div>
      </div>
    );
  }

  // Filter refuels for selected vehicle
  const vehicleRefuels = refuels.filter(r => r.vehicleId === vehicleId).sort((a, b) => new Date(a.date) - new Date(b.date));

  // Calculate KMPL for tank-to-tank (only for full tank refuels)
  const refuelsWithKmpl = vehicleRefuels.map((refuel, index) => {
    if (index === 0 || !refuel.isFullTank) {
      // First refuel or not a full tank, can't calculate tank-to-tank
      return { ...refuel, kmpl: null, distance: 0, tankToTank: false };
    }
    
    // Find the previous full tank refuel
    let prevFullTankIndex = -1;
    for (let i = index - 1; i >= 0; i--) {
      if (vehicleRefuels[i].isFullTank) {
        prevFullTankIndex = i;
        break;
      }
    }
    
    if (prevFullTankIndex === -1) {
      // No previous full tank found
      return { ...refuel, kmpl: null, distance: 0, tankToTank: false };
    }
    
    const prevRefuel = vehicleRefuels[prevFullTankIndex];
    const distance = refuel.odometer - prevRefuel.odometer;
    
    // Calculate total fuel consumed between the two full tanks
    let totalFuel = refuel.fuelLiters;
    for (let i = prevFullTankIndex + 1; i < index; i++) {
      totalFuel += vehicleRefuels[i].fuelLiters;
    }
    
    const kmpl = distance > 0 && totalFuel > 0 ? distance / totalFuel : null;
    return { ...refuel, kmpl, distance, tankToTank: true };
  });

  // Filter by time range
  const now = new Date();
  const filteredRefuels = refuelsWithKmpl.filter(refuel => {
    if (timeRange === 'all') return true;
    const refuelDate = new Date(refuel.date);
    const daysDiff = (now - refuelDate) / (1000 * 60 * 60 * 24);
    switch (timeRange) {
      case '7d': return daysDiff <= 7;
      case '30d': return daysDiff <= 30;
      case '90d': return daysDiff <= 90;
      default: return true;
    }
  });

  // Calculate statistics
  const totalFuel = filteredRefuels.reduce((sum, r) => sum + r.fuelLiters, 0);
  const totalCost = filteredRefuels.reduce((sum, r) => sum + r.cost, 0);
  
  // Only include tank-to-tank calculations for average
  const tankToTankRefuels = filteredRefuels.filter(r => r.tankToTank && r.kmpl !== null);
  const tankToTankKmpl = tankToTankRefuels.length > 0 
    ? tankToTankRefuels.reduce((sum, r) => sum + r.kmpl, 0) / tankToTankRefuels.length 
    : 0;
  
  const totalDistance = filteredRefuels.reduce((sum, r) => sum + r.distance, 0);

  // Calculate best and worst KMPL from tank-to-tank data
  const kmplValues = tankToTankRefuels.map(r => r.kmpl).filter(k => k > 0);
  const bestKmpl = kmplValues.length > 0 ? Math.max(...kmplValues) : 0;
  const worstKmpl = kmplValues.length > 0 ? Math.min(...kmplValues) : 0;

  // Calculate fuel efficiency trend (last 5 tank-to-tank refuels)
  const recentTankToTank = tankToTankRefuels.slice(-5);
  const trend = recentTankToTank.length >= 2 ?
    recentTankToTank[recentTankToTank.length - 1].kmpl - recentTankToTank[0].kmpl : 0;

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
      {/* Vehicle Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="flex-shrink-0 mr-4">
            {selectedVehicle.type === 'car' ? (
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
                <svg className="w-8 h-8 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            ) : (
              <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-full">
                <svg className="w-8 h-8 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            )}
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{selectedVehicle.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{selectedVehicle.make} {selectedVehicle.model} ({selectedVehicle.year})</p>
          </div>
        </div>

        {/* Time Range Selector */}
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500 dark:text-gray-400">Period:</span>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="text-sm border border-gray-300 dark:border-gray-600 rounded-md px-3 py-1 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Time</option>
            <option value="90d">Last 90 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="7d">Last 7 Days</option>
          </select>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 p-4 rounded-lg border border-blue-200 dark:border-blue-700">
          <div className="text-xs text-blue-600 dark:text-blue-400 uppercase tracking-wide font-medium">Total Distance</div>
          <div className="text-2xl font-bold text-blue-900 dark:text-blue-100 mt-1">{totalDistance?.toFixed(0)} km</div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900 dark:to-green-800 p-4 rounded-lg border border-green-200 dark:border-green-700">
          <div className="text-xs text-green-600 dark:text-green-400 uppercase tracking-wide font-medium">Average KMPL</div>
          <div className="text-2xl font-bold text-green-900 dark:text-green-100 mt-1">
            {tankToTankKmpl > 0 ? tankToTankKmpl?.toFixed(1) : 'N/A'}
          </div>
          <div className="text-xs text-green-700 dark:text-green-300 mt-1">
            ({tankToTankRefuels.length} calculation{tankToTankRefuels.length !== 1 ? 's' : ''})
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900 dark:to-purple-800 p-4 rounded-lg border border-purple-200 dark:border-purple-700">
          <div className="text-xs text-purple-600 dark:text-purple-400 uppercase tracking-wide font-medium">Total Fuel</div>
          <div className="text-2xl font-bold text-purple-900 dark:text-purple-100 mt-1">{totalFuel?.toFixed(1)} L</div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900 dark:to-orange-800 p-4 rounded-lg border border-orange-200 dark:border-orange-700">
          <div className="text-xs text-orange-600 dark:text-orange-400 uppercase tracking-wide font-medium">Total Cost</div>
          <div className="text-2xl font-bold text-orange-900 dark:text-orange-100 mt-1">₹{totalCost.toFixed(2)}</div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
          <div className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium mb-2">Best Performance</div>
          <div className="text-lg font-semibold text-green-600 dark:text-green-400">{bestKmpl?.toFixed(1)} KMPL</div>
        </div>

        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
          <div className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium mb-2">Worst Performance</div>
          <div className="text-lg font-semibold text-red-600 dark:text-red-400">{worstKmpl.toFixed(1)} KMPL</div>
        </div>

        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
          <div className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium mb-2">Recent Trend</div>
          <div className={`text-lg font-semibold ${trend >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {trend >= 0 ? '+' : ''}{trend?.toFixed(1)} KMPL
          </div>
        </div>
      </div>

      {/* Recent Refuels */}
      <div>
        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Refuels ({filteredRefuels.length})</h4>
        {filteredRefuels.length === 0 ? (
          <div className="text-center py-8">
            <svg className="w-8 h-8 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <p className="text-gray-500 dark:text-gray-400">No refuels found for this period</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {filteredRefuels.slice(0, 10).map((refuel, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    {new Date(refuel.date).toLocaleDateString('en-GB')}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {refuel.fuelLiters}L • ₹{refuel.cost}
                  </div>
                </div>
                <div className="text-sm font-semibold text-green-600 dark:text-green-400">
                  {refuel.kmpl?.toFixed(1)} KMPL
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VehicleDashboard;
