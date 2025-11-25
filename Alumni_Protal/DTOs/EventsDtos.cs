namespace Alumni_Protal.DTOs
{
    using AlumniPortal.Models;
    using Swashbuckle.AspNetCore.Annotations;
    using System;
    using System.Collections.Generic;
    using System.ComponentModel.DataAnnotations;
    using System.Text.Json.Serialization;

    [EventDateValidation]
    public class EventCreateDTO
    {

        [Required, MaxLength(200, ErrorMessage = "Event title cannot exceed 200 characters.")]
        public string Title { get; set; }

        [Required, MaxLength(1000, ErrorMessage = "Description cannot exceed 1000 characters.")]
        public string Description { get; set; }

        [Required, DataType(DataType.DateTime)]
        [SwaggerSchema(Format = "date-time", Description = "Select the event start date and time.")]
        public DateTime StartsAt { get; set; }

        [Required, DataType(DataType.DateTime)]
        [SwaggerSchema(Format = "date-time", Description = "Select the event start date and time.")]
        public DateTime EndsAt { get; set; }

        public IFormFile? Image { get; set; }

    }

    [EventDateValidation]
    public class EventUpdateDto
    {

        [MaxLength(200, ErrorMessage = "Event title cannot exceed 200 characters.")]
        public string? Title { get; set; }

        [MaxLength(1000, ErrorMessage = "Description cannot exceed 1000 characters.")]
        public string? Description { get; set; }

        [DataType(DataType.DateTime)]
        [SwaggerSchema(Format = "date-time")]
        public DateTime StartsAt { get; set; } 

        [DataType(DataType.DateTime)]
        [SwaggerSchema(Format = "date-time")]
        public DateTime EndsAt { get; set; }

        // NEW: Tracks whether it's approved and by whom
        [AlumniApprovalRequired]
        public bool? IsApproved { get; set; } = false;
        public bool? IsPublic { get; set; } = false;  // default false until approved
        public string? RejectionReason { get; set; } // optional reason for rejection
        public IFormFile? Image { get; set; }
    }
}
