const signalR = require('@microsoft/signalr');
const { randomUUID } = require('node:crypto');

async function run() {

  const roomId = 'duplicate-' + randomUUID();

  const connection = new signalR.HubConnectionBuilder()
    .withUrl('http://localhost:5000/hubs/live')
    .configureLogging(signalR.LogLevel.None)
    .build();

  let total = 0;

  connection.on('Event', event => {
    if (event.type === 'heart.total') {
      total = event.payload.total;
    }
  });

  try {

    await connection.start();

    await connection.invoke(
      'JoinRoom', roomId, 'viewer'
    );

    const event = {
      id: randomUUID(),
      roomId: roomId,
      type: 'heart.burst',

      from: {
        id: 'test-user',
        name: 'Tester',
        role: 'viewer'
      },

      payload: { count: 5 }
    };

    await connection.invoke('Publish', event);

    await connection.invoke('Publish', event);

    await connection.invoke('Publish', event);

    await new Promise(resolve =>
      setTimeout(resolve, 1500)
    );

    console.log(`Expected hearts: 5`);
    console.log(`Received hearts: ${total}`);
    console.log(`Result: ${total === 5 ? 'PASSED' : 'FAILED'}`);

    if (total !== 5)
      process.exitCode = 1;

  } finally {

    await connection.stop();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});