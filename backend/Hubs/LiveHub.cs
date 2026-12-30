using Microsoft.AspNetCore.SignalR;
using Fanar.Api.Models;
using Fanar.Api.Services;
using System.Text.Json;

namespace Fanar.Api.Hubs;

public class LiveHub : Hub
{
    private readonly LiveRoomStore _store;

    public LiveHub(LiveRoomStore store)
    {
        _store = store;
    }

    public async Task JoinRoom(string roomId, string role)
    {
        await Groups.AddToGroupAsync(
            Context.ConnectionId, roomId);

        Context.Items[$"room:{roomId}"] = role;
    }

    public async Task LeaveRoom(string roomId)
    {
        await Groups.RemoveFromGroupAsync(
            Context.ConnectionId, roomId);

        Context.Items.Remove($"room:{roomId}");
    }

    public async Task Publish(LiveEvent liveEvent)
    {
        if (!Context.Items.ContainsKey(
            $"room:{liveEvent.RoomId}"))
        {
            throw new HubException("Join the room first.");
        }

        if (string.IsNullOrWhiteSpace(liveEvent.Id))
        {
            throw new HubException("Invalid event ID.");
        }

        if (liveEvent.Type == "heart.total")
        {
            throw new HubException(
                "Only the server can publish heart totals.");
        }

        if (liveEvent.Type == "heart.burst")
        {
            if (liveEvent.Payload.ValueKind != JsonValueKind.Object ||
                !liveEvent.Payload.TryGetProperty("count", out var value) ||
                value.ValueKind != JsonValueKind.Number ||
                !value.TryGetInt32(out int count) ||
                count <= 0)
            {
                throw new HubException("Invalid heart count.");
            }

            _store.AddHeartBurst(liveEvent, count);

            return;
        }

        var savedEvent = _store.AddEvent(liveEvent);

        if (savedEvent == null)
            return;

        await Clients.Group(savedEvent.RoomId)
            .SendAsync("Event", savedEvent);
    }

    public List<LiveEvent> EventsAfter(
        string roomId, long afterSeq)
    {
        if (!Context.Items.ContainsKey($"room:{roomId}"))
        {
            throw new HubException("Join the room first.");
        }

        return _store.GetEvents(roomId, afterSeq);
    }
}