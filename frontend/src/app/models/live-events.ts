import { InjectionToken, Type } from '@angular/core';
import { Observable } from 'rxjs';

export interface LiveUser {
  id: string;
  name: string;
  role: 'streamer' | 'viewer' | 'producer';
}

export interface LiveEvent {
  id: string;
  roomId: string;
  type: string;
  seq?: number;
  at?: string;
  from: LiveUser;
  payload: unknown;
}

export interface LiveBus {
  events$: Observable<LiveEvent>;

  publish(event: LiveEvent): Promise<void>;
}

export interface LiveLayer {
  slot: string;
  component: Type<unknown>;
  order: number;
}

export const LIVE_BUS =
  new InjectionToken<LiveBus>('LIVE_BUS');

export const LIVE_LAYERS =
  new InjectionToken<LiveLayer[]>('LIVE_LAYERS');