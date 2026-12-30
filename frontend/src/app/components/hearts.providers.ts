import { Provider } from '@angular/core';

import { LIVE_LAYERS } from '../models/live-events';

import { HeartButton } from './heart-button/heart-button';
import { HeartsLayer } from './hearts-layer/hearts-layer';
import { HeartEnergy } from './heart-energy/heart-energy';

export const provideHearts = (): Provider[] => [

  {
    provide: LIVE_LAYERS,
    multi: true,
    useValue: {
      slot: 'hearts',
      component: HeartsLayer,
      order: 10
    }
  },

  {
    provide: LIVE_LAYERS,
    multi: true,
    useValue: {
      slot: 'bottom',
      component: HeartButton,
      order: 20
    }
  },

  {
    provide: LIVE_LAYERS,
    multi: true,
    useValue: {
      slot: 'hearts',
      component: HeartEnergy,
      order: 30
    }
  }

];