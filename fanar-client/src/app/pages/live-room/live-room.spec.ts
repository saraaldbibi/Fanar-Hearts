import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { HeartButton }
  from '../../components/heart-button/heart-button';

@Component({
  selector: 'app-live-room',
  imports: [HeartButton],
  templateUrl: './live-room.html',
  styleUrl: './live-room.css'
})
export class LiveRoom {

  private route = inject(ActivatedRoute);

  roomId = this.route.snapshot.paramMap.get('id') ?? 'r1';
}