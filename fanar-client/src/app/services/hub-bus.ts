import { Injectable, OnDestroy } from '@angular/core';
import { Subject, BehaviorSubject } from 'rxjs';
import * as signalR from '@microsoft/signalr';
import { environment } from '../environment';

import {
  LiveBus,
  LiveEvent,
  LiveUser
} from '../models/live-events';

@Injectable()
export class HubBus implements LiveBus, OnDestroy {

  private events = new Subject<LiveEvent>();
  events$ = this.events.asObservable();

  private status = new BehaviorSubject<string>('Connecting...');
  status$ = this.status.asObservable();

  private roomId = '';
  private role: LiveUser['role'] = 'viewer';
  private lastSeq = 0;
  private destroyed = false;

  private pending = new Map<number, LiveEvent>();

  private connection = new signalR.HubConnectionBuilder()
    .withUrl(environment.hubUrl)
    .withAutomaticReconnect({
      nextRetryDelayInMilliseconds: () => 3000
    })
    .build();

  constructor() {

    this.connection.on('Event', (event: LiveEvent) => {
      this.receive(event);
    });

    this.connection.onreconnecting(() => {
      this.status.next('Reconnecting...');
    });

    this.connection.onreconnected(async () => {

      this.status.next('Reconnecting...');

      while (
        !this.destroyed &&
        this.connection.state === signalR.HubConnectionState.Connected
      ) {
        try {

          await this.joinAndCatchUp();

          this.status.next('Connected');

          console.log('Reconnected and synchronized');

          break;

        } catch (error) {

          console.error('Synchronization failed:', error);

          await new Promise(resolve =>
            setTimeout(resolve, 3000)
          );
        }
      }
    });

    this.connection.onclose(() => {
      this.status.next('Disconnected');
    });
  }

  async connect(
    roomId: string,
    role: LiveUser['role'] = 'viewer'
  ): Promise<void> {

    this.roomId = roomId;
    this.role = role;

    this.status.next('Connecting...');

    try {

      await this.connection.start();

      await this.joinAndCatchUp();

      this.status.next('Connected');

    } catch (error) {

      this.status.next('Disconnected');

      throw error;
    }
  }

  private async joinAndCatchUp(): Promise<void> {

    await this.connection.invoke(
      'JoinRoom', this.roomId, this.role
    );

    let batch: LiveEvent[];

    do {

      const previousSeq = this.lastSeq;

      batch = await this.connection.invoke<LiveEvent[]>(
        'EventsAfter', this.roomId, this.lastSeq
      );

      batch.forEach(event => this.receive(event));

      if (
        batch.length > 0 &&
        this.lastSeq === previousSeq
      ) {
        throw new Error('Unable to recover missing events');
      }

    } while (batch.length === 500);
  }

  private receive(event: LiveEvent): void {

    if (
      event.roomId !== this.roomId ||
      event.seq === undefined ||
      event.seq <= this.lastSeq
    ) {
      return;
    }

    this.pending.set(event.seq, event);

    while (this.pending.has(this.lastSeq + 1)) {

      const next = this.pending.get(this.lastSeq + 1)!;

      this.pending.delete(this.lastSeq + 1);

      this.lastSeq++;

      this.events.next(next);
    }
  }

  async publish(event: LiveEvent): Promise<void> {

    await this.connection.invoke('Publish', event);
  }

  ngOnDestroy(): void {

    this.destroyed = true;

    void this.connection.stop();

    this.events.complete();

    this.status.complete();
  }
}