// Models/Message.cs
using System;
using System.ComponentModel.DataAnnotations;

namespace AlumniPortal.Models
{
    public class Message
    {
        [Key]
        public Guid Id { get; set; }

        [Required]
        public Guid SenderId { get; set; }
        public User Sender { get; set; }

        [Required]
        [NotSelfMessage]
        public Guid ReceiverId { get; set; }
        public User Receiver { get; set; }

        [Required, MaxLength(1000)]
        public string Content { get; set; }

        public DateTime SentAt { get; set; } = DateTime.UtcNow;

        public bool IsRead { get; set; } = false;
    }
}
