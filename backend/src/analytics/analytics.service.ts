import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import {
  AnalyticsEntry,
  AnalyticsSummary,
  FilterParams,
} from './analytics.model';
import { CreateAnalyticsDto } from './dto/create-analytics.dto';

const GAMES = ['Wheels of Luck', 'Dragon Blast', 'Sky Racer', 'Coin Rush'];
const EVENTS = ['session_start', 'level_complete', 'purchase', 'ad_watched', 'session_end'];
const PLATFORMS: Array<'ios' | 'android' | 'web'> = ['ios', 'android', 'web'];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function seedData(): AnalyticsEntry[] {
  const entries: AnalyticsEntry[] = [];
  const now = Date.now();
  for (let i = 0; i < 20; i++) {
    const ts = new Date(now - i * 1000 * 60 * (Math.floor(Math.random() * 120) + 5));
    entries.push({
      id: uuidv4(),
      game: randomItem(GAMES),
      event: randomItem(EVENTS),
      value: parseFloat((Math.random() * 100).toFixed(2)),
      platform: randomItem(PLATFORMS),
      timestamp: ts.toISOString(),
    });
  }
  return entries;
}

@Injectable()
export class AnalyticsService {
  private entries: AnalyticsEntry[] = seedData();

  findAll(filters: FilterParams): AnalyticsEntry[] {
    let result = [...this.entries];

    if (filters.game) {
      result = result.filter((e) =>
        e.game.toLowerCase().includes(filters.game!.toLowerCase()),
      );
    }
    if (filters.event) {
      result = result.filter((e) => e.event === filters.event);
    }
    if (filters.platform) {
      result = result.filter((e) => e.platform === filters.platform);
    }
    if (filters.from) {
      const from = new Date(filters.from).getTime();
      result = result.filter((e) => new Date(e.timestamp).getTime() >= from);
    }
    if (filters.to) {
      const to = new Date(filters.to).getTime();
      result = result.filter((e) => new Date(e.timestamp).getTime() <= to);
    }

    return result.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
  }

  create(dto: CreateAnalyticsDto): AnalyticsEntry {
    const entry: AnalyticsEntry = {
      id: uuidv4(),
      game: dto.game,
      event: dto.event,
      value: dto.value,
      platform: dto.platform,
      timestamp: dto.timestamp ?? new Date().toISOString(),
    };
    this.entries.unshift(entry);
    return entry;
  }

  getSummary(): AnalyticsSummary {
    const total = this.entries.length;
    const avgValue =
      total === 0
        ? 0
        : parseFloat(
            (this.entries.reduce((s, e) => s + e.value, 0) / total).toFixed(2),
          );

    const byGame: Record<string, number> = {};
    const byPlatform: Record<string, number> = {};
    const byEvent: Record<string, number> = {};

    for (const entry of this.entries) {
      byGame[entry.game] = (byGame[entry.game] ?? 0) + 1;
      byPlatform[entry.platform] = (byPlatform[entry.platform] ?? 0) + 1;
      byEvent[entry.event] = (byEvent[entry.event] ?? 0) + 1;
    }

    return { total, avgValue, byGame, byPlatform, byEvent };
  }
}
