using System.ComponentModel.DataAnnotations;

public class UniqueTitleAttribute : ValidationAttribute
{
    protected override ValidationResult IsValid(object value, ValidationContext context)
    {
        var _context = (Context)context.GetService(typeof(Context));
        var title = value?.ToString();

        if (title != null && _context.News.Any(n => n.Title == title))
            return new ValidationResult("A news item with this title already exists.");

        return ValidationResult.Success;
    }
}
