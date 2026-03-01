"use client";

import { useCallback, useEffect, useState } from "react";
import { getAnalytics, getSummary } from "@/services/api";
import {
  AnalyticsEntry,
  AnalyticsSummary,
  FilterParams,
} from "@/types/analytics";

export function useAnalytics(filters: FilterParams = {}) {
  const [entries, setEntries] = useState<AnalyticsEntry[]>([]);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [data, sumData] = await Promise.all([
        getAnalytics(filters),
        getSummary(),
      ]);
      setEntries(data);
      setSummary(sumData);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  }, [filters.game, filters.event, filters.platform, filters.from, filters.to]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const prependEntry = useCallback((entry: AnalyticsEntry) => {
    setEntries((prev) => [entry, ...prev]);
  }, []);

  const updateSummary = useCallback((s: AnalyticsSummary) => {
    setSummary(s);
  }, []);

  return {
    entries,
    summary,
    loading,
    error,
    refetch: fetchData,
    prependEntry,
    updateSummary,
  };
}
