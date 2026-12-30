using System.Text.Json;

namespace Fanar.Api.Models;

public class LiveEvent
{
    public string Id { get; set; } = "";
    public string RoomId { get; set; } = "";
    public string Type { get; set; } = "";
    public long Seq { get; set; }
    public DateTime At { get; set; }
    public LiveUser From { get; set; } = new();
    public JsonElement Payload { get; set; }
}