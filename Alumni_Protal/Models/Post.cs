using AlumniPortal.Models;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

public class Post
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string? Caption { get; set; }
    public string? ImageUrl { get; set; }  // optional picture
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    [JsonIgnore]
    [ForeignKey("UserId")]
    public User? User { get; set; }
    [JsonIgnore]
    public ICollection<Comment>? Comments { get; set; }
    [JsonIgnore]
    public ICollection<Like>? Likes { get; set; }
}
