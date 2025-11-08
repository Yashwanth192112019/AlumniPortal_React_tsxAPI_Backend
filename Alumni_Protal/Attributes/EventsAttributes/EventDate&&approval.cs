using System.ComponentModel.DataAnnotations;

using System;
using System.ComponentModel.DataAnnotations;
using System.Reflection;


public class EventDateValidationAttribute : ValidationAttribute
{
    protected override ValidationResult IsValid(object value, ValidationContext context)
    {
        var instance = context.ObjectInstance;
        var type = instance.GetType();

        var startProp = type.GetProperty("StartsAt", BindingFlags.Public | BindingFlags.Instance);
        var endProp = type.GetProperty("EndsAt", BindingFlags.Public | BindingFlags.Instance);

        if (startProp == null || endProp == null)
            return ValidationResult.Success; // not the right type, skip

        var start = (DateTime?)startProp.GetValue(instance);
        var end = (DateTime?)endProp.GetValue(instance);

        if (start.HasValue && end.HasValue && end <= start)
            return new ValidationResult("End date must be after the start date.");

        return ValidationResult.Success;
    }
}



public class AlumniApprovalRequiredAttribute : ValidationAttribute
{
    protected override ValidationResult IsValid(object value, ValidationContext context)
    {
        var instance = context.ObjectInstance;
        var type = instance.GetType();

        // Dynamically get the properties (works for both Event and DTO)
        var createdByUserIdProp = type.GetProperty("CreatedByUserId");
        var isApprovedProp = type.GetProperty("IsApproved");

        // If either property doesn't exist, skip validation
        if (createdByUserIdProp == null || isApprovedProp == null)
            return ValidationResult.Success;

        var createdByUserId = (Guid?)createdByUserIdProp.GetValue(instance);
        var isApproved = (bool?)isApprovedProp.GetValue(instance) ?? false;

        if (!isApproved && createdByUserId.HasValue)
        {
            // Fail if it's an alumni-created event that’s still unapproved
            return new ValidationResult("Alumni-created events must be approved by a Faculty or Admin.");
        }

        return ValidationResult.Success;
    }
}


