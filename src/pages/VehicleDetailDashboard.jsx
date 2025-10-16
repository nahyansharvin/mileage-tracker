import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// Mock data - in a real app, this would come from a context or API
const mockVehicles = [
  { id: 1, name: 'My Car', make: 'Toyota', model: 'Camry', year: 2020, type: 'car' },
  { id: 2, name: 'My Bike', make: 'Honda', model: 'CBR', year: 2019, type: 'bike' }
];

const mockRefuels = [
  { id: 1, vehicleId: 1, date: new Date('2024-08-01'), odometer: 14500, fuelLiters: 48, cost: 2880, kmpl: 17.8, isFullTank: true },
  { id: 2, vehicleId: 1, date: new Date('2024-08-15'), odometer: 14700, fuelLiters: 45, cost: 2700, kmpl: 18.5, isFullTank: false },
  { id: 3, vehicleId: 1, date: new Date('2024-09-01'), odometer: 15000, fuelLiters: 45, cost: 2700, kmpl: 18.5, isFullTank: true },
  { id: 4, vehicleId: 1, date: new Date('2024-09-15'), odometer: 15200, fuelLiters: 42, cost: 2520, kmpl: 19.2, isFullTank: false },
  { id: 5, vehicleId: 1, date: new Date('2024-10-01'), odometer: 15450, fuelLiters: 44, cost: 2640, kmpl: 18.9, isFullTank: true },
  { id: 6, vehicleId: 2, date: new Date('2024-08-05'), odometer: 7800, fuelLiters: 16, cost: 1280, kmpl: 33.5, isFullTank: true },
  { id: 7, vehicleId: 2, date: new Date('2024-08-20'), odometer: 7950, fuelLiters: 15, cost: 1200, kmpl: 35.0, isFullTank: false },
  { id: 8, vehicleId: 2, date: new Date('2024-09-05'), odometer: 8000, fuelLiters: 15, cost: 1200, kmpl: 35.0, isFullTank: true },
  { id: 9, vehicleId: 2, date: new Date('2024-09-20'), odometer: 8200, fuelLiters: 14, cost: 1120, kmpl: 36.5, isFullTank: false },
  { id: 10, vehicleId: 2, date: new Date('2024-10-05'), odometer: 8350, fuelLiters: 15, cost: 1200, kmpl: 35.8, isFullTank: true }
];

const VehicleDetailDashboard = () => {
  const { vehicleId } = useParams();
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState('all');
  const [chartType, setChartType] = useState('line');

  const vehicle = mockVehicles.find(v => v.id === parseInt(vehicleId));
  const vehicleRefuels = mockRefuels.filter(r => r.vehicleId === parseInt(vehicleId)).sort((a, b) => new Date(a.date) - new Date(b.date));

  // Filter by time range
  const filteredRefuels = useMemo(() => {
    if (timeRange === 'all') return vehicleRefuels;
    const now = new Date();
    const days = timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 7;
    return vehicleRefuels.filter(refuel => {
      const refuelDate = new Date(refuel.date);
      return (now - refuelDate) / (1000 * 60 * 60 * 24) <= days;
    });
  }, [vehicleRefuels, timeRange]);

  // Prepare chart data
  const chartData = useMemo(() => {
    return filteredRefuels.map((refuel, index) => ({
      date: new Date(refuel.date).toLocaleDateString(),
      kmpl: refuel.kmpl,
      cost: refuel.cost,
      fuelLiters: refuel.fuelLiters,
      odometer: refuel.odometer,
      cumulativeDistance: index === 0 ? refuel.kmpl * refuel.fuelLiters :
        filteredRefuels.slice(0, index + 1).reduce((sum, r) => sum + (r.kmpl * r.fuelLiters), 0)
    }));
  }, [filteredRefuels]);

  // Calculate statistics
  const stats = useMemo(() => {
    if (filteredRefuels.length === 0) return null;

    const totalRefuels = filteredRefuels.length;
    const totalFuel = filteredRefuels.reduce((sum, r) => sum + r.fuelLiters, 0);
    const totalCost = filteredRefuels.reduce((sum, r) => sum + r.cost, 0);
    const averageKmpl = filteredRefuels.reduce((sum, r) => sum + r.kmpl, 0) / filteredRefuels.length;
    const totalDistance = filteredRefuels.reduce((sum, r) => sum + (r.kmpl * r.fuelLiters), 0);

    const kmplValues = filteredRefuels.map(r => r.kmpl);
    const bestKmpl = Math.max(...kmplValues);
    const worstKmpl = Math.min(...kmplValues);

    // Calculate monthly fuel consumption
    const monthlyData = {};
    filteredRefuels.forEach(refuel => {
      const month = new Date(refuel.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
      if (!monthlyData[month]) {
        monthlyData[month] = { fuel: 0, cost: 0, count: 0 };
      }
      monthlyData[month].fuel += refuel.fuelLiters;
      monthlyData[month].cost += refuel.cost;
      monthlyData[month].count += 1;
    });

    return {
      totalRefuels,
      totalFuel,
      totalCost,
      averageKmpl,
      totalDistance,
      bestKmpl,
      worstKmpl,
      monthlyData: Object.entries(monthlyData).map(([month, data]) => ({
        month,
        fuel: data.fuel,
        cost: data.cost,
        count: data.count
      }))
    };
  }, [filteredRefuels]);

  // Calculate tank-to-tank statistics (only between full tank refuels)
  const tankToTankStats = useMemo(() => {
    if (filteredRefuels.length === 0) return null;

    // Get only full tank refuels, sorted by date
    const fullTankRefuels = filteredRefuels.filter(r => r.isFullTank).sort((a, b) => new Date(a.date) - new Date(b.date));

    if (fullTankRefuels.length < 2) return null; // Need at least 2 full tank refuels for tank-to-tank calculation

    // Calculate tank-to-tank mileage between consecutive full tank refuels
    const tankToTankMileage = [];
    for (let i = 1; i < fullTankRefuels.length; i++) {
      const current = fullTankRefuels[i];
      const previous = fullTankRefuels[i - 1];
      const distance = current.odometer - previous.odometer;

      // Get all refuels between these two full tank refuels (including partial ones)
      const refuelsBetween = filteredRefuels.filter(r =>
        new Date(r.date) > new Date(previous.date) &&
        new Date(r.date) <= new Date(current.date)
      );

      // Sum of ALL fuel added between the two full tank refuels
      const totalFuelAdded = refuelsBetween.reduce((sum, r) => sum + r.fuelLiters, 0);

      const kmpl = distance / totalFuelAdded;

      tankToTankMileage.push({
        fromDate: new Date(previous.date),
        toDate: new Date(current.date),
        distance,
        fuelConsumed: totalFuelAdded,
        kmpl,
        fromOdometer: previous.odometer,
        toOdometer: current.odometer,
        refuelsCount: refuelsBetween.length
      });
    }

    if (tankToTankMileage.length === 0) return null;

    const tankToTankKmplValues = tankToTankMileage.map(t => t.kmpl);
    const averageTankToTankKmpl = tankToTankMileage.reduce((sum, t) => sum + t.kmpl, 0) / tankToTankMileage.length;
    const bestTankToTankKmpl = Math.max(...tankToTankKmplValues);
    const worstTankToTankKmpl = Math.min(...tankToTankKmplValues);
    const totalTankToTankDistance = tankToTankMileage.reduce((sum, t) => sum + t.distance, 0);
    const totalTankToTankFuel = tankToTankMileage.reduce((sum, t) => sum + t.fuelConsumed, 0);

    return {
      tankToTankMileage,
      averageTankToTankKmpl,
      bestTankToTankKmpl,
      worstTankToTankKmpl,
      totalTankToTankDistance,
      totalTankToTankFuel,
      fullTankRefuelsCount: fullTankRefuels.length,
      partialRefuelsCount: filteredRefuels.length - fullTankRefuels.length
    };
  }, [filteredRefuels]);

  // Cost efficiency data for pie chart
  const costEfficiencyData = useMemo(() => {
    if (!stats) return [];
    const avgCostPerLiter = stats.totalCost / stats.totalFuel;
    return [
      { name: 'Fuel Cost', value: stats.totalCost, color: '#ef4444' },
      { name: 'Efficiency Savings', value: Math.max(0, (stats.averageKmpl - 10) * 100), color: '#10b981' }
    ];
  }, [stats]);

  if (!vehicle) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6">
        <div className="text-center">
          <p className="text-gray-500 dark:text-gray-400">Vehicle not found</p>
          <button onClick={() => navigate('/')} className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-800 dark:to-blue-900 text-white shadow-lg">
        <div className="mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/')}
                className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div>
                <h1 className="text-2xl font-bold">{vehicle.name} Dashboard</h1>
                <p className="text-blue-100">{vehicle.make} {vehicle.model} ({vehicle.year})</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="bg-white/20 border border-white/30 rounded-lg px-3 py-2 text-white placeholder-white/70 focus:ring-2 focus:ring-white/50"
              >
                <option value="all">All Time</option>
                <option value="90d">Last 90 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="7d">Last 7 Days</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto px-6 py-8">
        {/* Key Statistics */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Total Distance</h3>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.totalDistance.toFixed(0)} km</p>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
                  <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Avg KMPL</h3>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">{stats.averageKmpl.toFixed(1)}</p>
                </div>
                <div className="p-3 bg-green-100 dark:bg-green-900 rounded-full">
                  <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Total Cost</h3>
                  <p className="text-2xl font-bold text-orange-600 dark:text-orange-400 mt-1">₹{stats.totalCost.toFixed(0)}</p>
                </div>
                <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-full">
                  <svg className="w-6 h-6 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Refuels</h3>
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">{stats.totalRefuels}</p>
                </div>
                <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-full">
                  <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tank-to-Tank Mileage Statistics */}
        {tankToTankStats && (
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <div className="p-2 bg-indigo-100 dark:bg-indigo-900 rounded-lg mr-3">
                <svg className="w-5 h-5 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              Tank-to-Tank Mileage (Full Tank Refuels Only)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-4">
              <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/50 dark:to-indigo-800/50 p-6 rounded-xl shadow-sm border border-indigo-200 dark:border-indigo-700">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">Tank-to-Tank Avg</h4>
                    <p className="text-2xl font-bold text-indigo-900 dark:text-indigo-100 mt-1">{tankToTankStats.averageTankToTankKmpl.toFixed(1)} KMPL</p>
                  </div>
                  <div className="p-3 bg-indigo-200 dark:bg-indigo-800 rounded-full">
                    <svg className="w-6 h-6 text-indigo-700 dark:text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/50 dark:to-emerald-800/50 p-6 rounded-xl shadow-sm border border-emerald-200 dark:border-emerald-700">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">Best Tank</h4>
                    <p className="text-2xl font-bold text-emerald-900 dark:text-emerald-100 mt-1">{tankToTankStats.bestTankToTankKmpl.toFixed(1)} KMPL</p>
                  </div>
                  <div className="p-3 bg-emerald-200 dark:bg-emerald-800 rounded-full">
                    <svg className="w-6 h-6 text-emerald-700 dark:text-emerald-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/50 dark:to-amber-800/50 p-6 rounded-xl shadow-sm border border-amber-200 dark:border-amber-700">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-amber-600 dark:text-amber-400 uppercase tracking-wide">Total Distance</h4>
                    <p className="text-2xl font-bold text-amber-900 dark:text-amber-100 mt-1">{tankToTankStats.totalTankToTankDistance.toFixed(0)} km</p>
                  </div>
                  <div className="p-3 bg-amber-200 dark:bg-amber-800 rounded-full">
                    <svg className="w-6 h-6 text-amber-700 dark:text-amber-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-rose-50 to-rose-100 dark:from-rose-900/50 dark:to-rose-800/50 p-6 rounded-xl shadow-sm border border-rose-200 dark:border-rose-700">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-rose-600 dark:text-rose-400 uppercase tracking-wide">Full Tank Refuels</h4>
                    <p className="text-2xl font-bold text-rose-900 dark:text-rose-100 mt-1">{tankToTankStats.fullTankRefuelsCount}</p>
                    <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{tankToTankStats.partialRefuelsCount} partial</p>
                  </div>
                  <div className="p-3 bg-rose-200 dark:bg-rose-800 rounded-full">
                    <svg className="w-6 h-6 text-rose-700 dark:text-rose-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Tank-to-Tank History Table */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Tank-to-Tank History</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-2 text-gray-500 dark:text-gray-400">Period</th>
                      <th className="text-left py-2 text-gray-500 dark:text-gray-400">Distance</th>
                      <th className="text-left py-2 text-gray-500 dark:text-gray-400">Total Fuel</th>
                      <th className="text-left py-2 text-gray-500 dark:text-gray-400">Refuels</th>
                      <th className="text-left py-2 text-gray-500 dark:text-gray-400">Tank-to-Tank KMPL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tankToTankStats.tankToTankMileage.map((tank, index) => (
                      <tr key={index} className="border-b border-gray-100 dark:border-gray-700">
                        <td className="py-2 text-gray-900 dark:text-white">
                          {new Date(tank.fromDate).toLocaleDateString()} → {new Date(tank.toDate).toLocaleDateString()}
                        </td>
                        <td className="py-2 text-gray-900 dark:text-white">{tank.distance.toFixed(0)} km</td>
                        <td className="py-2 text-gray-900 dark:text-white">{tank.fuelConsumed.toFixed(1)}L</td>
                        <td className="py-2 text-gray-900 dark:text-white">{tank.refuelsCount}</td>
                        <td className="py-2 font-semibold text-indigo-600 dark:text-indigo-400">{tank.kmpl.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Mileage Trend Chart */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Estimated Mileage</h3>
              <div className="flex space-x-2">
                <button
                  onClick={() => setChartType('line')}
                  className={`px-3 py-1 rounded ${chartType === 'line' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                >
                  Line
                </button>
                <button
                  onClick={() => setChartType('area')}
                  className={`px-3 py-1 rounded ${chartType === 'area' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                >
                  Area
                </button>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              {chartType === 'line' ? (
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value.toFixed(1)} KMPL`, 'Estimated Mileage']} />
                  <Legend />
                  <Line type="monotone" dataKey="kmpl" stroke="#3b82f6" strokeWidth={2} />
                </LineChart>
              ) : (
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value.toFixed(1)} KMPL`, 'Estimated Mileage']} />
                  <Legend />
                  <Area type="monotone" dataKey="kmpl" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Tank-to-Tank Mileage Chart */}
          {tankToTankStats && (
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Tank-to-Tank Mileage</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={tankToTankStats.tankToTankMileage.map((tank, index) => ({
                  period: `${index + 1}`,
                  kmpl: tank.kmpl,
                  date: new Date(tank.toDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                  fuelConsumed: tank.fuelConsumed
                }))}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis />
                  <Tooltip
                    formatter={(value, name) => [
                      name === 'kmpl' ? `${value.toFixed(1)} KMPL` : `${value.toFixed(1)}L`,
                      name === 'kmpl' ? 'Tank-to-Tank Mileage' : 'Total Fuel Consumed'
                    ]}
                    labelFormatter={(label) => `Tank ${label}`}
                  />
                  <Legend />
                  <Bar dataKey="kmpl" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Cost vs Fuel Chart */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Cost vs Fuel Consumption</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip
                  formatter={(value, name) => [
                    name === 'cost' ? `₹${value}` : `${value}L`,
                    name === 'cost' ? 'Cost' : 'Fuel'
                  ]}
                />
                <Legend />
                <Bar yAxisId="left" dataKey="cost" fill="#ef4444" name="cost" />
                <Bar yAxisId="right" dataKey="fuelLiters" fill="#10b981" name="fuelLiters" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Additional Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Monthly Fuel Consumption */}
          {stats && stats.monthlyData.length > 0 && (
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Monthly Fuel Consumption</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value}L`, 'Fuel']} />
                  <Legend />
                  <Bar dataKey="fuel" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Performance Distribution */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Performance Insights</h3>
            {stats && (
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <span className="text-sm text-gray-600 dark:text-gray-300">Best Mileage</span>
                  <span className="font-semibold text-green-600 dark:text-green-400">{stats.bestKmpl.toFixed(1)} KMPL</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <span className="text-sm text-gray-600 dark:text-gray-300">Worst Mileage</span>
                  <span className="font-semibold text-red-600 dark:text-red-400">{stats.worstKmpl.toFixed(1)} KMPL</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <span className="text-sm text-gray-600 dark:text-gray-300">Average Mileage</span>
                  <span className="font-semibold text-blue-600 dark:text-blue-400">{stats.averageKmpl.toFixed(1)} KMPL</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <span className="text-sm text-gray-600 dark:text-gray-300">Total Distance</span>
                  <span className="font-semibold text-purple-600 dark:text-purple-400">{stats.totalDistance.toFixed(0)} km</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recent Refuels Table */}
        <div className="mt-8 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Refuels</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-2 text-gray-500 dark:text-gray-400">Date</th>
                  <th className="text-left py-2 text-gray-500 dark:text-gray-400">Type</th>
                  <th className="text-left py-2 text-gray-500 dark:text-gray-400">Odometer</th>
                  <th className="text-left py-2 text-gray-500 dark:text-gray-400">Fuel (L)</th>
                  <th className="text-left py-2 text-gray-500 dark:text-gray-400">Cost (₹)</th>
                  <th className="text-left py-2 text-gray-500 dark:text-gray-400">KMPL</th>
                </tr>
              </thead>
              <tbody>
                {filteredRefuels.slice(-10).reverse().map((refuel, index) => (
                  <tr key={index} className="border-b border-gray-100 dark:border-gray-700">
                    <td className="py-2 text-gray-900 dark:text-white">{new Date(refuel.date).toLocaleDateString()}</td>
                    <td className="py-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        refuel.isFullTank
                          ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                      }`}>
                        {refuel.isFullTank ? 'Full Tank' : 'Partial'}
                      </span>
                    </td>
                    <td className="py-2 text-gray-900 dark:text-white">{refuel.odometer.toLocaleString()} km</td>
                    <td className="py-2 text-gray-900 dark:text-white">{refuel.fuelLiters}L</td>
                    <td className="py-2 text-gray-900 dark:text-white">₹{refuel.cost}</td>
                    <td className="py-2 font-semibold text-green-600 dark:text-green-400">{refuel.kmpl.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default VehicleDetailDashboard;
