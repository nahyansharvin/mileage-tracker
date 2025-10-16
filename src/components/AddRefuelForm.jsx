import { useState } from 'react';

const AddRefuelForm = ({ vehicles, onAddRefuel, selectedVehicleId }) => {
  // Get today's date in YYYY-MM-DD format
  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const [form, setForm] = useState({
    vehicleId: selectedVehicleId ? selectedVehicleId.toString() : '',
    date: getTodayDate(),
    odometer: '',
    fuelLiters: '',
    cost: '',
    isFullTank: true // Default to full tank
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddRefuel({
      ...form,
      id: Date.now(),
      vehicleId: parseInt(form.vehicleId),
      odometer: parseFloat(form.odometer),
      fuelLiters: parseFloat(form.fuelLiters),
      cost: parseFloat(form.cost),
      date: new Date(form.date),
      isFullTank: form.isFullTank
    });
    setForm({ vehicleId: selectedVehicleId ? selectedVehicleId.toString() : '', date: getTodayDate(), odometer: '', fuelLiters: '', cost: '', isFullTank: true });
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex items-center mb-4">
        <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg mr-3">
          <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add Refuel Record</h3>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Vehicle</label>
          <select
            name="vehicleId"
            value={form.vehicleId}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
            required
          >
            <option value="">Choose a vehicle...</option>
            {vehicles.map(vehicle => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.type === 'car' ? '🚗' : '🏍️'} {vehicle.name} - {vehicle.make} {vehicle.model}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Refuel Date</label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Odometer Reading (km)</label>
            <input
              type="number"
              name="odometer"
              placeholder="e.g., 15000"
              value={form.odometer}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
              required
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Fuel Amount (L)</label>
            <input
              type="number"
              step="0.01"
              name="fuelLiters"
              placeholder="e.g., 45.5"
              value={form.fuelLiters}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cost (₹)</label>
            <input
              type="number"
              step="0.01"
              name="cost"
              placeholder="e.g., 2500"
              value={form.cost}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
              required
            />
          </div>
        </div>
        <div className="flex items-center space-x-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <input
            type="checkbox"
            id="isFullTank"
            name="isFullTank"
            checked={form.isFullTank}
            onChange={(e) => setForm({ ...form, isFullTank: e.target.checked })}
            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
          />
          <div>
            <label htmlFor="isFullTank" className="text-sm font-medium text-gray-900 dark:text-white cursor-pointer">
              This is a full tank refuel
            </label>
            <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
              Check this if you filled the tank completely. This helps calculate accurate tank-to-tank mileage.
            </p>
          </div>
        </div>
        <button type="submit" className="w-full bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800 text-white font-medium py-3 px-4 rounded-lg transition-colors focus:ring-2 focus:ring-green-500 focus:ring-offset-2">
          Add Refuel Record
        </button>
      </form>
    </div>
  );
};

export default AddRefuelForm;
