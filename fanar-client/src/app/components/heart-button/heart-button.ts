import { Component, inject, input, signal }
  from '@angular/core';

import { takeUntilDestroyed }
  from '@angular/core/rxjs-interop';

import {
  Subject, bufferTime, filter,
  concatMap, from, catchError, EMPTY
} from 'rxjs';

import { LIVE_BUS } from '../../models/live-events';

@Component({
  selector: 'app-heart-button',
  imports: [],
  templateUrl: './heart-button.html',
  styleUrl: './heart-button.css'
})
export class HeartButton {

  private bus = inject(LIVE_BUS);
  private taps = new Subject<void>();
  private userId = crypto.randomUUID();

  roomId = input('r1');

  sentCount = signal(0);
  error = signal('');

  constructor() {
    this.taps.pipe(
      bufferTime(250),
      filter(batch => batch.length > 0),

      concatMap(batch => from(this.bus.publish({
        id: crypto.randomUUID(),
        roomId: this.roomId(),
        type: 'heart.burst',

        from: {
          id: this.userId,
          name: 'Viewer',
          role: 'viewer'
        },

        payload: {
          count: batch.length
        }

      })).pipe(
        catchError(() => {
          this.error.set('Could not send hearts');
          return EMPTY;
        })
      )),

      takeUntilDestroyed()

    ).subscribe();
  }

  sendHeart(): void {
    this.sentCount.update(value => value + 1);
    this.error.set('');
    this.taps.next();
  }
}