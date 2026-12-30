# Fanar – Hearts Module (M02)

A real-time heart reaction module for the Fanar live streaming platform, designed to deliver smooth, synchronized, and efficient audience interactions.

## Technologies Used

- Angular
- ASP.NET Core Web API
- SignalR
- RxJS
- Angular Signals
- TypeScript
- CSS Animations

## Main Features

- Real-time heart reactions.
- Heart batching every 250 milliseconds.
- Synchronized reaction counters.
- Duplicate event prevention.
- Automatic reconnection and event recovery.
- Live connection status.
- Tape simulation at 1x and 4x speeds.

## Additional Feature – Heart Energy

A dynamic visual indicator that responds to audience engagement and changes color according to interaction intensity.

## Performance Testing

| Test | Result |
|---|---|
| Concurrent viewers | 30 |
| Expected hearts | 6000 |
| Received hearts | 6000 |
| Maximum updates per second | 4 |
| Maximum animated hearts | 40 |
| Duplicate prevention | Passed |
| Reconnection and recovery | Passed |

## Running the Project

### Backend

```bash
cd Fanar.Api
dotnet restore
dotnet run
```

### Frontend

```bash
cd fanar-client
npm install
ng serve
```

Open: http://localhost:4200/live/r1

## Academic Project

Modern Web Technologies – Fanar Platform

Module: M02 – Hearts
