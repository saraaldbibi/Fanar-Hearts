const signalR = require('@microsoft/signalr');
const { randomUUID } = require('node:crypto');

const roomId = 'reconnect-' + randomUUID();

const delay = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

function createConnection() {

  return new signalR.HubConnectionBuilder()
    .withUrl('http://localhost:5000/hubs/live')
    .configureLogging(signalR.LogLevel.None)
    .build();
}

async function run() {

  const sender = createConnection();
  const viewer = createConnection();

  async function sendHearts(count) {

    await sender.invoke('Publish', {
      id: randomUUID(),
      roomId: roomId,
      type: 'heart.burst',

      from: {
        id: 'sender',
        name: 'Tester',
        role: 'viewer'
      },

      payload: { count }
    });
  }

  try {

    await sender.start();
    await viewer.start();

    await sender.invoke('JoinRoom', roomId, 'viewer');
    await viewer.invoke('JoinRoom', roomId, 'viewer');

    await sendHearts(5);

    await delay(1500);

    const before = await viewer.invoke(
      'EventsAfter', roomId, 0
    );

    const lastEvent = before.at(-1);

    const lastSeq = lastEvent?.seq ?? 0;

    console.log('Viewer disconnected.');

    await viewer.stop();

    await sendHearts(7);

    await delay(1500);

    await viewer.start();

    await viewer.invoke(
      'JoinRoom', roomId, 'viewer'
    );

    const missed = await viewer.invoke(
      'EventsAfter', roomId, lastSeq
    );

    const finalTotal = missed.at(-1)?.payload.total ?? 0;

    const passed =
      lastEvent?.payload.total === 5 &&
      missed.length > 0 &&
      missed[0].seq === lastSeq + 1 &&
      finalTotal === 12;

    console.log('Viewer reconnected.');
    console.log(`Recovered events: ${missed.length}`);
    console.log(`Expected total: 12`);
    console.log(`Received total: ${finalTotal}`);
    console.log(`Result: ${passed ? 'PASSED' : 'FAILED'}`);

    if (!passed)
      process.exitCode = 1;

  } finally {

    await Promise.allSettled([
      sender.stop(),
      viewer.stop()
    ]);
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});