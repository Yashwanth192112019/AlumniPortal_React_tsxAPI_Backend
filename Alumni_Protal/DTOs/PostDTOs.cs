namespace Alumni_Protal.DTOs
{
    public class PostCreateDto
    {
        [NoProfanity]
        public string? Caption { get; set; }    
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public IFormFile? postimage {  get; set; } 

    }

}
