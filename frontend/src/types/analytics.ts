export type Platform = "ios" | "android" | "web";

export type EventType =
  | "session_start"
  | "level_complete"
  | "purchase"
  | "ad_watched"
  | "session_end";

export interface AnalyticsEntry {
  id: string;
  game: string;
  event: string;
  value: number;
  platform: Platform;
  timestamp: string;
}

export interface AnalyticsSummary {
  total: number;
  avgValue: number;
  byGame: Record<string, number>;
  byPlatform: Record<string, number>;
  byEvent: Record<string, number>;
}

export interface FilterParams {
  game?: string;
  event?: string;
  platform?: string;
  from?: string;
  to?: string;
}

export interface CreateAnalyticsPayload {
  game: string;
  event: string;
  value: number;
  platform: Platform;
  timestamp?: string;
}
