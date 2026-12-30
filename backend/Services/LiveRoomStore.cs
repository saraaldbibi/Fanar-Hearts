using Fanar.Api.Models;
using System.Text.Json;

namespace Fanar.Api.Services;

public class LiveRoomStore
{
    private readonly List<LiveEvent> events = new();
    private readonly HashSet<string> eventIds = new();
    private readonly object sync = new();

    private readonly Dictionary<string, long> heartTotals = new();
    private readonly HashSet<string> changedRooms = new();

    public LiveEvent? AddEvent(LiveEvent liveEvent)
    {
        lock (sync)
        {
            if (!eventIds.Add(liveEvent.Id))
                return null;

            return SaveEvent(liveEvent);
        }
    }

    private LiveEvent SaveEvent(LiveEvent liveEvent)
    {
        liveEvent.Seq = events
            .Where(e => e.RoomId == liveEvent.RoomId)
            .Select(e => e.Seq)
            .DefaultIfEmpty(0)
            .Max() + 1;

        liveEvent.At = DateTime.UtcNow;

        events.Add(liveEvent);

        return liveEvent;
    }

    public void AddHeartBurst(LiveEvent liveEvent, int count)
    {
        lock (sync)
        {
            if (count <= 0 || !eventIds.Add(liveEvent.Id))
                return;

            string roomId = liveEvent.RoomId;

            heartTotals.TryGetValue(roomId, out long total);

            heartTotals[roomId] = total + count;

            changedRooms.Add(roomId);
        }
    }

    public List<LiveEvent> FlushHeartTotals()
    {
        lock (sync)
        {
            var result = new List<LiveEvent>();

            foreach (string roomId in changedRooms)
            {
                var liveEvent = new LiveEvent
                {
                    Id = Guid.NewGuid().ToString(),
                    RoomId = roomId,
                    Type = "heart.total",

                    From = new LiveUser
                    {
                        Id = "server",
                        Name = "Server",
                        Role = "producer"
                    },

                    Payload = JsonSerializer.SerializeToElement(
                        new { total = heartTotals[roomId] }
                    )
                };

                eventIds.Add(liveEvent.Id);

                result.Add(SaveEvent(liveEvent));
            }

            changedRooms.Clear();

            return result;
        }
    }

    public List<LiveEvent> GetEvents(
        string roomId, long afterSeq)
    {
        lock (sync)
        {
            return events
                .Where(e => e.RoomId == roomId &&
                            e.Seq > afterSeq)
                .OrderBy(e => e.Seq)
                .Take(500)
                .ToList();
        }
    }
}