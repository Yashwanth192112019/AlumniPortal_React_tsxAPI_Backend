using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;

public class FutureDateNotAllowedAttribute : ValidationAttribute
{
    protected override ValidationResult IsValid(object value, ValidationContext validationContext)
    {
        if (value is DateTime date && date > DateTime.UtcNow)
            return new ValidationResult("Date of birth cannot be in the future.");

        return ValidationResult.Success;
    }
}


public class PhoneNumberIndiaAttribute : ValidationAttribute
{
    public override bool IsValid(object value)
    {
        if (value == null) return true;
        return Regex.IsMatch(value.ToString(), @"^[6-9]\d{9}$");
    }
}
