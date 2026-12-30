using Fanar.Api.Hubs;
using Fanar.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

builder.Services.AddSignalR();

builder.Services.AddSingleton<LiveRoomStore>();

builder.Services.AddHostedService<HeartBroadcastService>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularClient", policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

var app = builder.Build();

app.UseCors("AngularClient");

app.MapControllers();

app.MapHub<LiveHub>("/hubs/live");

app.Run();