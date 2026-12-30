const signalR = require('@microsoft/signalr');
const { randomUUID } = require('node:crypto');

const URL = 'http://localhost:5000/hubs/live';
const ROOM = 'test-' + randomUUID();

const VIEWERS = 30;
const ROUNDS = 80;

const clients = [];

let expected = 0;

const delay = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

async function run() {

  try {

    for (let i = 0; i < VIEWERS; i++) {

      const connection = new signalR.HubConnectionBuilder()
        .withUrl(URL)
        .configureLogging(signalR.LogLevel.None)
        .build();

      const client = {
        connection,
        id: randomUUID(),
        total: 0,
        times: [],
        maxRate: 0
      };

      connection.on('Event', event => {

        if (event.type !== 'heart.total')
          return;

        client.total = event.payload.total;

        const now = performance.now();

        client.times.push(now);

        client.times = client.times.filter(
          time => now - time < 1000
        );

        client.maxRate = Math.max(
          client.maxRate,
          client.times.length
        );
      });

      clients.push(client);
    }

    await Promise.all(clients.map(async client => {

      await client.connection.start();

      await client.connection.invoke(
        'JoinRoom', ROOM, 'viewer'
      );

    }));

    console.log('30 viewers connected.');
    console.log('Heart Storm test started...');
    console.log('Please wait...');

    for (let round = 0; round < ROUNDS; round++) {

      const count = round % 2 === 0 ? 2 : 3;

      await Promise.all(clients.map(client =>

        client.connection.invoke('Publish', {

          id: randomUUID(),
          roomId: ROOM,
          type: 'heart.burst',

          from: {
            id: client.id,
            name: 'Test Viewer',
            role: 'viewer'
          },

          payload: { count }

        })

      ));

      expected += VIEWERS * count;

      await delay(250);
    }

    await delay(2000);

    const totalsCorrect = clients.every(
      client => client.total === expected
    );

    const maxRate = Math.max(
      ...clients.map(client => client.maxRate)
    );

    const passed =
      expected === 6000 &&
      totalsCorrect &&
      maxRate > 0 &&
      maxRate <= 4;

    console.log('\n===== HEART STORM RESULTS =====\n');

    console.table({
      'Viewers': clients.length,
      'Expected Hearts': expected,
      'Received Hearts': clients[0].total,
      'All Totals Correct': totalsCorrect,
      'Max Updates Per Second': maxRate,
      'Result': passed ? 'PASSED' : 'FAILED'
    });

    if (!passed)
      process.exitCode = 1;

  } finally {

    await Promise.allSettled(
      clients.map(client => client.connection.stop())
    );
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});