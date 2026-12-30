import {
  Component, inject, input, signal, computed
} from '@angular/core';

import { takeUntilDestroyed }
  from '@angular/core/rxjs-interop';

import { interval } from 'rxjs';
import { LIVE_BUS } from '../../models/live-events';
import { environment } from '../../environment';

@Component({
  selector: 'app-heart-energy',
  imports: [],
  templateUrl: './heart-energy.html',
  styleUrl: './heart-energy.css'
})
export class HeartEnergy {

  private bus = inject(LIVE_BUS);

  roomId = input('r1');
  active = input(true);

  energy = signal(0);

  private lastTotal = 0;

  private samples: {
    time: number;
    count: number;
  }[] = [];

  color = computed(() => {

    const value = this.energy() / 100;

    const r = Math.round(255 - 26 * value);
    const g = Math.round(197 - 188 * value);
    const b = Math.round(213 - 174 * value);

    return `rgb(${r}, ${g}, ${b})`;
  });

  status = computed(() => {

    const value = this.energy();

    if (value >= 90) return 'Heart Storm';
    if (value >= 75) return 'High Energy';
    if (value >= 50) return 'Active Audience';
    if (value >= 25) return 'Warm Audience';

    return 'Calm Audience';
  });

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

        let count = 0;

        if (event.type === 'heart.total') {

          const total = payload?.total ?? 0;

          if (!Number.isSafeInteger(total) || total < 0)
            return;

          count = Math.max(0, total - this.lastTotal);

          this.lastTotal = total;

        } else if (
          environment.useTape &&
          event.type === 'heart.burst'
        ) {

          count = payload?.count ?? 0;
        }

        if (
          this.active() &&
          Number.isSafeInteger(count) &&
          count > 0
        ) {

          this.samples.push({
            time: performance.now(),
            count: count
          });
        }
      });

    interval(250)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.calculateEnergy());
  }

  calculateEnergy(): void {

    const now = performance.now();

    this.samples = this.samples.filter(
      item => now - item.time <= 2000
    );

    const hearts = this.samples.reduce(
      (sum, item) => sum + item.count, 0
    );

    const target = Math.min(100, hearts * 15);

    this.energy.update(current => {

      const difference = target - current;

      if (difference === 0)
        return current;

      const speed = difference > 0 ? 0.45 : 0.06;

      const step = Math.max(
        1, Math.ceil(Math.abs(difference) * speed)
      );

      return current + Math.sign(difference) * step;
    });
  }
}