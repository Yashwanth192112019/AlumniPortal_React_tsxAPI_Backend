using System;
using System.ComponentModel.DataAnnotations;

public class CommentCreateDto
{
    [Required]
    public Guid PostId { get; set; }

    [Required, MaxLength(1000)]
    public string Content { get; set; }
}


public class CommentUpdateDto
{
    [Required, MaxLength(1000)]
    public string Content { get; set; }
}
