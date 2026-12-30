# Fanar – Hearts Module (M02)

A real-time heart reaction module for the Fanar live streaming platform, featuring a modern dark interface, synchronized audience interactions, and efficient event processing.

## Technologies Used

| Frontend | Backend |
|---|---|
| Angular | ASP.NET Core Web API |
| TypeScript | C# |
| RxJS | SignalR |
| Angular Signals | .NET |
| HTML & CSS | WebSocket Communication |

## Project Structure

```text
Fanar/
├── frontend/
├── backend/
├── .gitignore
└── README.md
```

## Main Features

- Modern and responsive dark interface.
- Real-time heart reactions.
- Heart batching every 250 milliseconds.
- Synchronized reaction counters.
- Animated floating hearts.
- Duplicate event prevention.
- Automatic reconnection and event recovery.
- Live connection status.
- Tape simulation at 1x and 4x speeds.

## Additional Feature – Heart Energy

Heart Energy is a dynamic visual indicator that reflects audience engagement in real time.

Its color intensity increases as audience interactions become more frequent and gradually decreases when engagement slows down.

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

### 1. Backend

Open a terminal in the project root:

```bash
cd backend
dotnet restore
dotnet run --urls http://localhost:5000
```

Backend URL: http://localhost:5000

### 2. Frontend

Open a separate terminal in the project root:

```bash
cd frontend
npm install
ng serve
```

Frontend URL: http://localhost:4200

### 3. Live Room

Open the following URL in your browser:

http://localhost:4200/live/r1

Both the frontend and backend must be running for real-time communication.

## Simulation Mode

Show Tape allows testing recorded interaction events without requiring real viewers.

- **Tape 1x:** Normal playback speed.
- **Tape 4x:** Accelerated playback for stress testing.

## Academic Project

**Course:** Modern Web Technologies

**Project:** Fanar Platform

**Module:** M02 – Hearts
