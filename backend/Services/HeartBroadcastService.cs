using Microsoft.AspNetCore.SignalR;
using Fanar.Api.Hubs;

namespace Fanar.Api.Services;

public class HeartBroadcastService : BackgroundService
{
    private readonly LiveRoomStore _store;
    private readonly IHubContext<LiveHub> _hub;

    public HeartBroadcastService(
        LiveRoomStore store,
        IHubContext<LiveHub> hub)
    {
        _store = store;
        _hub = hub;
    }

    protected override async Task ExecuteAsync(
        CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            await Task.Delay(250, stoppingToken);

            var events = _store.FlushHeartTotals();

            foreach (var liveEvent in events)
            {
                await _hub.Clients.Group(liveEvent.RoomId)
                    .SendAsync("Event", liveEvent, stoppingToken);
            }
        }
    }
}