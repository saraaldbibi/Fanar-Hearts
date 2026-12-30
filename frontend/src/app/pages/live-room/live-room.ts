import {
  Component, inject, AfterViewInit, signal
} from '@angular/core';

import { NgComponentOutlet } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

import { LIVE_LAYERS } from '../../models/live-events';

import { HubBus } from '../../services/hub-bus';
import { TapeBus } from '../../services/tape-bus';

import { createShowTape } from '../../models/show-tape';
import { environment } from '../../environment';

@Component({
  selector: 'app-live-room',
  imports: [NgComponentOutlet],
  templateUrl: './live-room.html',
  styleUrl: './live-room.css'
})
export class LiveRoom implements AfterViewInit {

  private route = inject(ActivatedRoute);

  private hub = inject(HubBus);

  private tape = environment.useTape
    ? inject(TapeBus)
    : null;

  private layers = inject(LIVE_LAYERS);

  roomId = this.route.snapshot.paramMap.get('id') ?? 'r1';

  isTape = environment.useTape;

  ready = signal(environment.useTape);

  error = signal('');

  connectionStatus = toSignal(this.hub.status$, {
    initialValue: 'Connecting...'
  });

  heartLayers = this.layers
    .filter(layer => layer.slot === 'hearts')
    .sort((a, b) => a.order - b.order);

  bottomLayers = this.layers
    .filter(layer => layer.slot === 'bottom')
    .sort((a, b) => a.order - b.order);

  async ngAfterViewInit(): Promise<void> {

    if (!this.isTape) {

      try {

        await this.hub.connect(
          this.roomId, 'viewer'
        );

        this.ready.set(true);

      } catch {

        this.error.set('Connection failed');
      }
    }
  }

  playTape(speed: 1 | 4): void {

    this.tape?.play(
      createShowTape(this.roomId),
      speed
    );
  }
}