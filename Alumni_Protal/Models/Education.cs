using System;
using System.ComponentModel.DataAnnotations;

public class Education
{
    [Key]
    public int Id { get; set; }

    [Required]
    public Guid AlumniProfileId { get; set; }
    public AlumniProfile AlumniProfile { get; set; }

    [Required, MaxLength(150, ErrorMessage = "Institution name cannot exceed 150 characters.")]
    public string Institution { get; set; }

    [Required, MaxLength(100, ErrorMessage = "Degree name cannot exceed 100 characters.")]
    public string Degree { get; set; }

    [Range(1950, 2030, ErrorMessage = "Start year must be between 1950 and 2030.")]
    public int StartYear { get; set; }

    [Range(1950, 2030, ErrorMessage = "End year must be between 1950 and 2030.")]
    public int? EndYear { get; set; }
}
