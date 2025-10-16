import { useState, useEffect, useCallback } from 'react';
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';

export const useVehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  // Fetch vehicles for the current user
  const fetchVehicles = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      const vehiclesRef = collection(db, 'vehicles');
      const q = query(vehiclesRef, where('userId', '==', user.uid));
      const querySnapshot = await getDocs(q);

      const vehiclesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      setVehicles(vehiclesData);
      setError(null);
    } catch (err) {
      console.error('Error fetching vehicles:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Add a new vehicle
  const addVehicle = async (vehicleData) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const vehiclesRef = collection(db, 'vehicles');
      const docRef = await addDoc(vehiclesRef, {
        ...vehicleData,
        userId: user.uid,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      const newVehicle = {
        id: docRef.id,
        ...vehicleData,
        userId: user.uid,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      setVehicles(prev => [newVehicle, ...prev]);
      return newVehicle;
    } catch (err) {
      console.error('Error adding vehicle:', err);
      setError(err.message);
      throw err;
    }
  };

  // Update a vehicle
  const updateVehicle = async (vehicleId, vehicleData) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const vehicleRef = doc(db, 'vehicles', vehicleId);
      await updateDoc(vehicleRef, {
        ...vehicleData,
        updatedAt: new Date()
      });

      setVehicles(prev => prev.map(vehicle =>
        vehicle.id === vehicleId
          ? { ...vehicle, ...vehicleData, updatedAt: new Date() }
          : vehicle
      ));
    } catch (err) {
      console.error('Error updating vehicle:', err);
      setError(err.message);
      throw err;
    }
  };

  // Delete a vehicle
  const deleteVehicle = async (vehicleId) => {
    if (!user) throw new Error('User not authenticated');

    try {
      await deleteDoc(doc(db, 'vehicles', vehicleId));
      setVehicles(prev => prev.filter(vehicle => vehicle.id !== vehicleId));
    } catch (err) {
      console.error('Error deleting vehicle:', err);
      setError(err.message);
      throw err;
    }
  };

  // Fetch vehicles when user changes
  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  return {
    vehicles,
    loading,
    error,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    refetch: fetchVehicles
  };
};
