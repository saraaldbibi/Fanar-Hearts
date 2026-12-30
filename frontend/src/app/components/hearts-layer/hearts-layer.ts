import { Component, inject, input, signal }
  from '@angular/core';

import { takeUntilDestroyed }
  from '@angular/core/rxjs-interop';

import { LIVE_BUS } from '../../models/live-events';
import { environment } from '../../environment';

@Component({
  selector: 'app-hearts-layer',
  imports: [],
  templateUrl: './hearts-layer.html',
  styleUrl: './hearts-layer.css'
})
export class HeartsLayer {

  private bus = inject(LIVE_BUS);

  roomId = input('r1');

  hearts = signal<{ id: number; left: number }[]>([]);
  total = signal(0);

  private nextId = 0;

  constructor() {
    this.bus.events$
      .pipe(takeUntilDestroyed())
      .subscribe(event => {

        if (event.roomId !== this.roomId())
          return;

        const payload = event.payload as {
          total?: number;
          count?: number;
        } | null;

        if (event.type === 'heart.total') {

          const newTotal = payload?.total ?? 0;

          if (!Number.isSafeInteger(newTotal) || newTotal < 0)
            return;

          const difference = Math.max(
            0, newTotal - this.total()
          );

          this.total.set(newTotal);
          this.addHearts(difference);

        } else if (
          environment.useTape &&
          event.type === 'heart.burst'
        ) {

          const count = payload?.count ?? 0;

          if (!Number.isSafeInteger(count) || count <= 0)
            return;

          this.total.update(value => value + count);
          this.addHearts(count);
        }
      });
  }

  addHearts(count: number): void {

    const available = 40 - this.hearts().length;

    const newHearts = Array.from(
      { length: Math.min(count, available) },
      () => ({
        id: ++this.nextId,
        left: Math.random() * 70
      })
    );

    this.hearts.update(items => [
      ...items, ...newHearts
    ]);
  }

  removeHeart(id: number): void {
    this.hearts.update(items =>
      items.filter(heart => heart.id !== id)
    );
  }
}