using AlumniPortal.Models;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

public class Role
{
    public int Id { get; set; }
    [Required, MaxLength(50)]
    public string Name { get; set; }
    [JsonIgnore]
    public ICollection<User> Users { get; set; } = new List<User>();
}