import type { AxiosInstance } from 'axios';
import { api } from '../../../shared/api/axios';
import { challengeListSchema, challengeSchema } from './challengesDto';
import { mapChallenge } from './habitsMapper';
import type { HabitsListRepository, HabitsQuery } from './habitsRepository';
import { withHabitSession } from './habitSession';

export class HttpHabitsRepository implements HabitsListRepository {
  private readonly client: AxiosInstance;
  constructor(client: AxiosInstance = api) { this.client = client; }

  async getHabits(query: HabitsQuery, signal?: AbortSignal) {
    const request = () => this.client.get<unknown>('/challenges/', {
      params: { filter: query.filter, ordering: query.ordering }, signal,
    });
    const response = this.client === api ? await withHabitSession(request, signal) : await request();
    const result = challengeListSchema.parse(response.data);
    return { counts: result.counts, habits: result.results.map(mapChallenge) };
  }

  async recordToday(habitId: string, localDate: string) {
    const path = `/challenges/${encodeURIComponent(habitId)}/logs/${encodeURIComponent(localDate)}/`;
    // Django resolves the configured success value/target for one-click completion.
    const request = () => this.client.put<unknown>(path, {});
    const response = this.client === api ? await withHabitSession(request) : await request();
    return mapChallenge(challengeSchema.parse(response.data));
  }

  async undoToday(habitId: string, localDate: string) {
    const path = `/challenges/${encodeURIComponent(habitId)}/logs/${encodeURIComponent(localDate)}/`;
    const request = () => this.client.delete<unknown>(path);
    const response = this.client === api ? await withHabitSession(request) : await request();
    return mapChallenge(challengeSchema.parse(response.data));
  }

  async deleteHabit(habitId: string): Promise<void> {
    const request = () => this.client.delete(`/challenges/${encodeURIComponent(habitId)}/`);
    if (this.client === api) await withHabitSession(request);
    else await request();
  }
}
export const httpHabitsRepository = new HttpHabitsRepository();
