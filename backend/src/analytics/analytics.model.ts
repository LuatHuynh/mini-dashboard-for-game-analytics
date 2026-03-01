export interface AnalyticsEntry {
  id: string;
  game: string;
  event: string;
  value: number;
  platform: 'ios' | 'android' | 'web';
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
