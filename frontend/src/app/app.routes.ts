import { Routes } from '@angular/router';
import { LiveRoom } from './pages/live-room/live-room';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'live/r1',
    pathMatch: 'full'
  },
  {
    path: 'live/:id',
    component: LiveRoom
  }
];