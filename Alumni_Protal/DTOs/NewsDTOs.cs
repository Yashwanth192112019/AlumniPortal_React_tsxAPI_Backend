namespace Alumni_Protal.DTOs
{
    using System;
    using System.ComponentModel.DataAnnotations;

    public class NewsCreateDto
    {

        public IFormFile? Thumbnail { get; set; }

        [Required, MaxLength(250, ErrorMessage = "Title cannot exceed 250 characters.")]
        public string Title { get; set; }

        [Required, MinLength(20, ErrorMessage = "Content must have at least 20 characters.")]
        [UniqueTitle]
        public string Content { get; set; }

    }

}
