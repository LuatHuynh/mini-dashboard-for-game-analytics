import axios from "axios";
import {
  AnalyticsEntry,
  AnalyticsSummary,
  FilterParams,
  CreateAnalyticsPayload,
} from "@/types/analytics";

const api = axios.create({
  baseURL: "http://localhost:3001",
  headers: { "Content-Type": "application/json" },
});

export async function getAnalytics(
  filters: FilterParams = {},
): Promise<AnalyticsEntry[]> {
  const params: Record<string, string> = {};
  if (filters.game) params.game = filters.game;
  if (filters.event) params.event = filters.event;
  if (filters.platform) params.platform = filters.platform;
  if (filters.from) params.from = filters.from;
  if (filters.to) params.to = filters.to;

  const { data } = await api.get<AnalyticsEntry[]>("/analytics", { params });
  return data;
}

export async function postAnalytics(
  payload: CreateAnalyticsPayload,
): Promise<AnalyticsEntry> {
  const { data } = await api.post<AnalyticsEntry>("/analytics", payload);
  return data;
}

export async function getSummary(): Promise<AnalyticsSummary> {
  const { data } = await api.get<AnalyticsSummary>("/analytics/summary");
  return data;
}
