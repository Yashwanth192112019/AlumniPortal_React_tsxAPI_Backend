using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace AlumniPortal.Models
{
    public class User
    {
        [Key]
        public Guid Id { get; set; } 

        // ======= BASIC LOGIN DETAILS =======
        [Required, EmailAddress, MaxLength(254)]
        public string Email { get; set; }

        [Required, MinLength(8, ErrorMessage = "Password must be at least 8 characters long.")]
        public string PasswordHash { get; set; }

        public bool EmailConfirmed { get; set; } = false;

        // ======= PERSONAL DETAILS =======
        [Required, StringLength(50, MinimumLength = 2)]
        public string FirstName { get; set; }   

        [Required, StringLength(50, MinimumLength = 2)]
        public string LastName { get; set; }

        [Phone]
        public string? PhoneNumber { get; set; }

        [StringLength(10)]
        public string? Gender { get; set; }

        [DataType(DataType.Date)]
        public DateTime? DateOfBirth { get; set; }

        [MaxLength(255)]
        public string? ProfileImageUrl { get; set; }

        // ======= ACCOUNT STATUS =======
        public bool IsActive { get; set; } = true;
        public bool IsDeleted { get; set; } = false;

        // ======= ROLE RELATIONSHIP =======
        [Required]
        public int RoleId { get; set; }        // FK to Role
        public Role Role { get; set; }         // Navigation

        // ======= RELATIONSHIPS =======
        public AlumniProfile? Profile { get; set; }
        public ICollection<Connection>? ConnectionsSent { get; set; } = new List<Connection>();
        public ICollection<Connection>? ConnectionsReceived { get; set; } = new List<Connection>();
        public ICollection<EventRegistration>? Registrations { get; set; } = new List<EventRegistration>();
        public ICollection<Message>? MessagesSent { get; set; } = new List<Message>();
        public ICollection<Message>? MessagesReceived { get; set; } = new List<Message>();
        public ICollection<Post>? Posts { get; set; } = new List<Post>();
        public ICollection<Comment>? Comments { get; set; } = new List<Comment>();
        public ICollection<Like>? Likes { get; set; } = new List<Like>();
        public ICollection<News>? News { get; set; } = new List<News>();


        // ======= AUDIT INFO =======
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
    }
}
