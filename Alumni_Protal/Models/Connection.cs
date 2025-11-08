// Models/Connection.cs
using System;
using System.ComponentModel.DataAnnotations;

namespace AlumniPortal.Models
{
    public class Connection
    {
        [Key]
        public Guid Id { get; set; }

        [Required]
        public Guid RequesterId { get; set; } // The alumni who sends the request
        public User Requester { get; set; }

        [Required]
        public Guid ReceiverId { get; set; }  // The alumni who receives the request
        public User Receiver { get; set; }

        [Required]
        [MaxLength(20)]
        public string Status { get; set; } = "Pending";
        // Possible values: Pending, Accepted, Rejected

        public DateTime RequestedAt { get; set; } = DateTime.UtcNow;
        public DateTime? RespondedAt { get; set; }
    }
}
