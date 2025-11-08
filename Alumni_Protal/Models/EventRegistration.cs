// Models/EventRegistration.cs
using AlumniPortal.Models;

public class EventRegistration
{
    public int Id { get; set; }
    public int EventId { get; set; }
    public Event? Event { get; set; }

    public Guid UserId { get; set; }
    public User? User { get; set; }

    public DateTime RegisteredAt { get; set; } = DateTime.UtcNow;
}