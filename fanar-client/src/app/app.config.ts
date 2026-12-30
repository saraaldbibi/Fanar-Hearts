import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';

import { LIVE_BUS } from './models/live-events';

import { TapeBus } from './services/tape-bus';
import { HubBus } from './services/hub-bus';

import { provideHearts } from './components/hearts.providers';

import { environment } from './environment';

export const appConfig: ApplicationConfig = {

  providers: [

    provideRouter(routes),

    TapeBus,

    HubBus,

    {
      provide: LIVE_BUS,
      useExisting: environment.useTape
        ? TapeBus
        : HubBus
    },

    ...provideHearts()

  ]
};