import { Injectable, OnDestroy } from '@angular/core';

import {
  Subject, Subscription, from, timer, interval
} from 'rxjs';

import { concatMap, map } from 'rxjs/operators';

import { LiveBus, LiveEvent } from '../models/live-events';

@Injectable()
export class TapeBus implements LiveBus, OnDestroy {

  private events = new Subject<LiveEvent>();

  events$ = this.events.asObservable();

  private playback?: Subscription;

  private sequences = new Map<string, number>();

  private totals = new Map<string, number>();

  private pending = new Map<string, number>();

  private seen = new Set<string>();

  private clock = interval(250).subscribe(() => {
    this.flush();
  });

  private emit(event: LiveEvent): void {

    const seq =
      (this.sequences.get(event.roomId) ?? 0) + 1;

    this.sequences.set(event.roomId, seq);

    this.events.next({
      ...event,
      seq: seq,
      at: new Date().toISOString()
    });
  }

  private addHearts(roomId: string, count: number): void {

    if (!Number.isSafeInteger(count) || count <= 0)
      return;

    const pending = this.pending.get(roomId) ?? 0;

    this.pending.set(roomId, pending + count);
  }

  async publish(event: LiveEvent): Promise<void> {

    if (this.seen.has(event.id))
      return;

    this.seen.add(event.id);

    if (event.type === 'heart.burst') {

      const payload = event.payload as
        { count?: number } | null;

      this.addHearts(
        event.roomId, payload?.count ?? 0
      );

    } else if (event.type !== 'heart.total') {

      this.emit(event);
    }
  }

  private flush(): void {

    for (const [roomId, count] of this.pending) {

      const total =
        (this.totals.get(roomId) ?? 0) + count;

      this.totals.set(roomId, total);

      this.emit({

        id: crypto.randomUUID(),
        roomId: roomId,
        type: 'heart.total',

        from: {
          id: 'server',
          name: 'Tape Server',
          role: 'producer'
        },

        payload: { total }

      });
    }

    this.pending.clear();
  }

  play(tape: LiveEvent[], speed: 1 | 4 = 1): void {

    this.playback?.unsubscribe();

    const tapeTotals = new Map<string, number>();

    const roomsWithTotals = new Set(
      tape.filter(event => event.type === 'heart.total')
          .map(event => event.roomId)
    );

    this.playback = from(tape).pipe(

      concatMap((event, index) => {

        const delay = index === 0 ? 0 :
          Date.parse(event.at!) -
          Date.parse(tape[index - 1].at!);

        return timer(Math.max(0, delay / speed)).pipe(
          map(() => event)
        );

      })

    ).subscribe(event => {

      if (event.type === 'heart.total') {

        const payload = event.payload as
          { total?: number } | null;

        const total = payload?.total ?? 0;

        const previous =
          tapeTotals.get(event.roomId) ?? 0;

        tapeTotals.set(event.roomId, total);

        this.addHearts(
          event.roomId,
          Math.max(0, total - previous)
        );

      } else if (event.type === 'heart.burst') {

        if (!roomsWithTotals.has(event.roomId)) {

          const payload = event.payload as
            { count?: number } | null;

          this.addHearts(
            event.roomId, payload?.count ?? 0
          );
        }

      } else {

        this.emit(event);
      }
    });
  }

  ngOnDestroy(): void {

    this.playback?.unsubscribe();

    this.clock.unsubscribe();

    this.events.complete();
  }
}