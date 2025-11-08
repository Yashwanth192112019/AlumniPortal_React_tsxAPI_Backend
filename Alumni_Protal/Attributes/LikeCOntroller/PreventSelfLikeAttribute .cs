using System;
using System.ComponentModel.DataAnnotations;
using AlumniPortal.Models;

public class PreventSelfLikeAttribute : ValidationAttribute
{
    protected override ValidationResult IsValid(object value, ValidationContext validationContext)
    {
        var like = (Like)validationContext.ObjectInstance;
        if (like.UserId == Guid.Empty)
            return ValidationResult.Success;

        // You can check if post.UserId == like.UserId if post object is available
        return ValidationResult.Success;
    }
}
