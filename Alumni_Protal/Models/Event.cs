using AlumniPortal.Models;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

public class Event
{
    [Key]
    public int Id { get; set; }

    [Required, MaxLength(200, ErrorMessage = "Event title cannot exceed 200 characters.")]
    public string Title { get; set; }

    [Required, MaxLength(1000, ErrorMessage = "Description cannot exceed 1000 characters.")]
    public string Description { get; set; }

    [Required, DataType(DataType.DateTime)]
    public DateTime StartsAt { get; set; }

    [Required, DataType(DataType.DateTime)]
    [Compare(nameof(StartsAt), ErrorMessage = "End date must be after the start date.")]
    public DateTime EndsAt { get; set; }

    [Required]
    public Guid CreatedByUserId { get; set; }
    [JsonIgnore]
    public User? CreatedByUser { get; set; }

    // NEW: Tracks whether it's approved and by whom
    public bool IsApproved { get; set; } = false;
    public Guid? ApprovedByUserId { get; set; }
    public User? ApprovedByUser { get; set; }

    public bool IsPublic { get; set; } = false;  // default false until approved
    public string? RejectionReason { get; set; } // optional reason for rejection

    // 🆕 NEW: Image field
    [MaxLength(255)]
    public string? ImageUrl { get; set; }
    public ICollection<EventRegistration> Registrations { get; set; } = new List<EventRegistration>();
}
