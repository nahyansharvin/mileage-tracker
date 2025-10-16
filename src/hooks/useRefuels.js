import { useState, useEffect, useCallback } from 'react';
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';

export const useRefuels = (vehicleId = null) => {
  const [refuels, setRefuels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  // Fetch refuels for the current user, optionally filtered by vehicle
  const fetchRefuels = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      const refuelsRef = collection(db, 'refuels');

      // Always query by userId first (required by Security Rules)
      // If vehicleId is provided, add it as an additional filter
      let q;
      if (vehicleId) {
        q = query(refuelsRef,
          where('userId', '==', user.uid),
          where('vehicleId', '==', vehicleId),
          orderBy('date', 'desc')
        );
      } else {
        q = query(refuelsRef,
          where('userId', '==', user.uid),
          orderBy('date', 'desc')
        );
      }

      const querySnapshot = await getDocs(q);

      const refuelsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date?.toDate() || new Date(doc.data().date)
      }));

      setRefuels(refuelsData);
      setError(null);
    } catch (err) {
      console.error('Error fetching refuels:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user, vehicleId]);

  // Add a new refuel
  const addRefuel = async (refuelData) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const refuelsRef = collection(db, 'refuels');
      const docRef = await addDoc(refuelsRef, {
        ...refuelData,
        userId: user.uid,
        date: new Date(refuelData.date), // Ensure date is a Date object
        createdAt: new Date(),
        updatedAt: new Date()
      });

      const newRefuel = {
        id: docRef.id,
        ...refuelData,
        userId: user.uid,
        date: new Date(refuelData.date),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      setRefuels(prev => [newRefuel, ...prev].sort((a, b) => b.date - a.date));
      return newRefuel;
    } catch (err) {
      console.error('Error adding refuel:', err);
      setError(err.message);
      throw err;
    }
  };

  // Update a refuel
  const updateRefuel = async (refuelId, refuelData) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const refuelRef = doc(db, 'refuels', refuelId);
      await updateDoc(refuelRef, {
        ...refuelData,
        date: new Date(refuelData.date), // Ensure date is a Date object
        updatedAt: new Date()
      });

      setRefuels(prev => prev.map(refuel =>
        refuel.id === refuelId
          ? {
              ...refuel,
              ...refuelData,
              date: new Date(refuelData.date),
              updatedAt: new Date()
            }
          : refuel
      ).sort((a, b) => b.date - a.date));
    } catch (err) {
      console.error('Error updating refuel:', err);
      setError(err.message);
      throw err;
    }
  };

  // Delete a refuel
  const deleteRefuel = async (refuelId) => {
    if (!user) throw new Error('User not authenticated');

    try {
      await deleteDoc(doc(db, 'refuels', refuelId));
      setRefuels(prev => prev.filter(refuel => refuel.id !== refuelId));
    } catch (err) {
      console.error('Error deleting refuel:', err);
      setError(err.message);
      throw err;
    }
  };

  // Fetch refuels when user or vehicleId changes
  useEffect(() => {
    fetchRefuels();
  }, [fetchRefuels]);

  return {
    refuels,
    loading,
    error,
    addRefuel,
    updateRefuel,
    deleteRefuel,
    refetch: fetchRefuels
  };
};
