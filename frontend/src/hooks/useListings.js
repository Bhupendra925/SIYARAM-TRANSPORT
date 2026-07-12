import { useCallback, useState } from "react";
import { api } from "@/lib/api";

const initialTruckFilters = { location: "", destination: "", truck_type: "All", min_capacity: "" };
const initialLoadFilters = { pickup: "", drop: "", truck_type: "All", date: "" };

function buildTruckParams(f) {
  const params = {};
  if (f.location) params.location = f.location;
  if (f.destination) params.destination = f.destination;
  if (f.truck_type && f.truck_type !== "All") params.truck_type = f.truck_type;
  if (f.min_capacity) params.min_capacity = parseFloat(f.min_capacity);
  return params;
}

function buildLoadParams(f) {
  const params = {};
  if (f.pickup) params.pickup = f.pickup;
  if (f.drop) params.drop = f.drop;
  if (f.truck_type && f.truck_type !== "All") params.truck_type = f.truck_type;
  if (f.date) params.date = f.date;
  return params;
}

/**
 * Encapsulates listings state, filters, and fetchers so the page component
 * stays focused on rendering. Fetchers accept optional `overrideFilters`
 * to fetch with a snapshot without waiting for state to settle.
 */
export function useListings() {
  const [trucks, setTrucks] = useState([]);
  const [loads, setLoads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [truckFilters, setTruckFilters] = useState(initialTruckFilters);
  const [loadFilters, setLoadFilters] = useState(initialLoadFilters);

  const loadTrucks = useCallback(async (override) => {
    setLoading(true);
    try {
      const { data } = await api.get("/trucks", { params: buildTruckParams(override || truckFilters) });
      setTrucks(data);
    } finally {
      setLoading(false);
    }
  }, [truckFilters]);

  const loadLoads = useCallback(async (override) => {
    setLoading(true);
    try {
      const { data } = await api.get("/loads", { params: buildLoadParams(override || loadFilters) });
      setLoads(data);
    } finally {
      setLoading(false);
    }
  }, [loadFilters]);

  const clearTruckFilters = useCallback(() => setTruckFilters(initialTruckFilters), []);
  const clearLoadFilters = useCallback(() => setLoadFilters(initialLoadFilters), []);

  return {
    trucks, loads, loading,
    truckFilters, setTruckFilters, clearTruckFilters, loadTrucks,
    loadFilters, setLoadFilters, clearLoadFilters, loadLoads,
  };
}
