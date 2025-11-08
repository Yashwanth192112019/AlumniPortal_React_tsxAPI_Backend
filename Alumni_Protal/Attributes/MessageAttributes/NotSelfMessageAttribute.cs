using AlumniPortal.Controllers;
using System.ComponentModel.DataAnnotations;

public class NotSelfMessageAttribute : ValidationAttribute
{
    protected override ValidationResult IsValid(object value, ValidationContext context)
    {
        var dto = (SendMessageRequest)context.ObjectInstance;
        if (dto.ReceiverId == Guid.Empty)
            return new ValidationResult("Receiver is required.");
        return ValidationResult.Success;
    }
}
