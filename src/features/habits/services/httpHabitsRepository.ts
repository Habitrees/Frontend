import type { AxiosInstance } from 'axios';
import type { CreateHabitInput, Habit, RecordHabitInput, UpdateHabitInput } from '../types';
import type { HabitsRepository } from './habitsRepository';

/** Backend routes and DTO mapping must be agreed with the Django team. */
export interface HabitsEndpoints {
  list: string;
  /** Set this only after the Django create endpoint is agreed. */
  create?: string;
  record: (habitId: string) => string;
  remove: (habitId: string) => string;
  update: (habitId: string) => string;
}

export class HttpHabitsRepository implements HabitsRepository {
  private readonly client: AxiosInstance;
  private readonly endpoints: HabitsEndpoints;

  constructor(client: AxiosInstance, endpoints: HabitsEndpoints) {
    this.client = client;
    this.endpoints = endpoints;
  }

  async getHabits(signal?: AbortSignal): Promise<Habit[]> {
    const response = await this.client.get<Habit[]>(this.endpoints.list, { signal });
    return response.data;
  }

  async createHabit(input: CreateHabitInput): Promise<Habit> {
    if (!this.endpoints.create) throw new Error('Habit creation endpoint is not configured');
    const response = await this.client.post<Habit>(this.endpoints.create, input);
    return response.data;
  }

  async recordHabit(habitId: string, input: RecordHabitInput): Promise<Habit> {
    const response = await this.client.post<Habit>(this.endpoints.record(habitId), input);
    return response.data;
  }

  async updateHabit(habitId: string, input: UpdateHabitInput): Promise<Habit> {
    const response = await this.client.patch<Habit>(this.endpoints.update(habitId), input);
    return response.data;
  }

  async deleteHabit(habitId: string): Promise<void> {
    await this.client.delete(this.endpoints.remove(habitId));
  }
}
