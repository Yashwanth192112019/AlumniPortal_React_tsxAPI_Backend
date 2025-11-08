using System.ComponentModel.DataAnnotations;

using System;
using System.ComponentModel.DataAnnotations;


public class EducationCreateDto
{
    [Required, MaxLength(150)]
    public string Institution { get; set; }

    [Required, MaxLength(100)]
    public string Degree { get; set; }

    [Range(1950, 2030)]
    public int StartYear { get; set; }

    [Range(1950, 2030)]
    public int? EndYear { get; set; }
}

public class EducationUpdateDto
{
    [MaxLength(150)]
    public string Institution { get; set; }

    [MaxLength(100)]
    public string Degree { get; set; }

    [Range(1950, 2030)]
    public int? StartYear { get; set; }

    [Range(1950, 2030)]
    public int? EndYear { get; set; }
}

