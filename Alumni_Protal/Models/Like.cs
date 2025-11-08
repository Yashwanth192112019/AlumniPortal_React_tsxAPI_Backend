using AlumniPortal.Models;

public class Like
{
    [PreventSelfLike]
    public Guid Id { get; set; }
    public Guid PostId { get; set; }
    public Guid UserId { get; set; }

    // Navigation
    public Post? Post { get; set; }
    public User? User { get; set; }
}
