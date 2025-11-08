using System;
using System.ComponentModel.DataAnnotations;

public class News
{
    [Key]
    public int Id { get; set; }

    [Required, MaxLength(250, ErrorMessage = "Title cannot exceed 250 characters.")]
    public string Title { get; set; }

    [Required, MinLength(20, ErrorMessage = "Content must have at least 20 characters.")]
    public string Content { get; set; }

    [MaxLength(255)]
    public string? ImageUrl { get; set; }  // stores file path or image link

    public DateTime PublishedAt { get; set; } = DateTime.UtcNow;

    [Required]
    public Guid? PublishedByUserId { get; set; }
}
