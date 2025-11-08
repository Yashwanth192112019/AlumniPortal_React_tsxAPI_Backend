using System;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

public class Employment
{
    [Key]
    public int Id { get; set; }

    [Required]
    public Guid AlumniProfileId { get; set; }
    [JsonIgnore]
    public AlumniProfile AlumniProfile { get; set; }

    [Required, MaxLength(150, ErrorMessage = "Company name cannot exceed 150 characters.")]
    public string Company { get; set; }

    [Required, MaxLength(100, ErrorMessage = "Job title cannot exceed 100 characters.")]
    public string Title { get; set; }

    [DataType(DataType.Date)]
    public DateTime? StartDate { get; set; }

    [DataType(DataType.Date)]
    public DateTime? EndDate { get; set; }

    public bool IsCurrent { get; set; } = false;
}
