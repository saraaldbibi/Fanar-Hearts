import { LiveEvent } from './live-events';

export function createShowTape(
  roomId: string = 'r1'
): LiveEvent[] {

  const events: LiveEvent[] = [];

  const start = Date.now();

  let total = 0;

  for (let i = 0; i < 300; i++) {

    const at = new Date(
      start + i * 600
    ).toISOString();

    if (i % 3 === 0) {

      events.push({
        id: `comment-${i}`,
        roomId: roomId,
        type: 'comment.sent',
        seq: i + 1,
        at: at,

        from: {
          id: 'viewer-1',
          name: 'Viewer',
          role: 'viewer'
        },

        payload: {
          text: 'Hello Fanar!'
        }
      });

    } else {

      const count = i % 20 < 10 ? 2 : 8;

      total += count;

      events.push({
        id: `heart-${i}`,
        roomId: roomId,
        type: 'heart.total',
        seq: i + 1,
        at: at,

        from: {
          id: 'server',
          name: 'Server',
          role: 'producer'
        },

        payload: {
          total: total
        }
      });
    }
  }

  return events;
}