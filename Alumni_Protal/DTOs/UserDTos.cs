using System;
using System.ComponentModel.DataAnnotations;

namespace AlumniPortal.DTOs
{
    using Alumni_Protal.Attributes.UserAttributes;
    using Microsoft.AspNetCore.Http;
    using System;
    using System.ComponentModel.DataAnnotations;

    public class UserRegisterDto
    {
        [Required, EmailAddress]
        public string Email { get; set; }

        [Required, MinLength(8)]
        [StrongPassword]
        public string Password { get; set; }

        [Required, StringLength(50, MinimumLength = 2)]
        public string FirstName { get; set; }

        [Required, StringLength(50, MinimumLength = 2)]
        public string LastName { get; set; }

        [PhoneNumberIndia]
        public string? PhoneNumber { get; set; }

        public string? Gender { get; set; }
        [FutureDateNotAllowed]
        public DateTime? DateOfBirth { get; set; }

        [Required]
        [AllowedRolesForRegistration]
        public int RoleId { get; set; }

        // Optional file upload (e.g., profile photo)
        public IFormFile? ProfilePhoto { get; set; }
    }



    namespace AlumniPortal.DTOs
    {
        public class UserLoginDto
        {
            [Required, EmailAddress]
            public string Email { get; set; }

            [Required]
            public string Password { get; set; }
        }
    }



namespace AlumniPortal.DTOs
    {
        public class UserUpdateDto
        {
            public string? FirstName { get; set; }
            public string? LastName { get; set; }
            public string? PhoneNumber { get; set; }
            public string? Gender { get; set; }
            public DateTime? DateOfBirth { get; set; }

            public IFormFile? ProfileImage { get; set; } // file upload
        }
    }

    namespace AlumniPortal.DTOs
    {
        public class UserProfileDto
        {
            public Guid Id { get; set; }
            public string Email { get; set; }
            public string FullName { get; set; }
            public string? PhoneNumber { get; set; }
            public string? Gender { get; set; }
            public string? ProfileImageUrl { get; set; }
            public string RoleName { get; set; }
        }
    }


}
