using AlumniPortal.Models;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

public class AlumniProfile
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid UserId { get; set; }
    public User User { get; set; }

    [Required, StringLength(100, MinimumLength = 3, ErrorMessage = "Full name must be between 3 and 100 characters.")]
    public string FullName { get; set; }

    [Phone]
    [RegularExpression(@"^[6-9]\d{9}$", ErrorMessage = "Phone number must be a valid 10-digit Indian mobile number.")]
    public string Phone { get; set; }

    [Range(1950, 2030, ErrorMessage = "Graduation year must be between 1950 and 2030.")]
    public int GraduationYear { get; set; }

    [Required, MaxLength(100)]
    public string Department { get; set; }

    [MaxLength(100)]
    public string CollegeName { get; set; } = "ABC College of Engineering"; // default or institution name

    [MaxLength(50)]
    public string Gender { get; set; }

    [MaxLength(100)]
    public string Location { get; set; }

    [Url, MaxLength(255)]
    public string LinkedInUrl { get; set; }

    [MaxLength(500, ErrorMessage = "Bio cannot exceed 500 characters.")]
    public string? Bio { get; set; }

    [MaxLength(255)]
    [RegularExpression(@"^.*\.(jpg|jpeg|png|gif|bmp)$", ErrorMessage = "Photo must be an image file (jpg, jpeg, png, gif, bmp).")]
    public string? AlumniProfileImage { get; set; }

    // Relationships
    public ICollection<Education>? Educations { get; set; } = new List<Education>();
    public ICollection<Employment>? Employments { get; set; } = new List<Employment>();

    // Privacy settings
    public bool ProfileVisibleToPublic { get; set; } = false;

    // Audit fields
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; } 
}

