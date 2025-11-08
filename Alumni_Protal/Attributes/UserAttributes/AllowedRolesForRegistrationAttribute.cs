using System.ComponentModel.DataAnnotations;

namespace Alumni_Protal.Attributes.UserAttributes
{
    public class AllowedRolesForRegistrationAttribute : ValidationAttribute
    {
        private readonly int[] _allowedRoleIds = { 2, 3 }; // 2=Faculty, 3=Alumni

        protected override ValidationResult IsValid(object value, ValidationContext validationContext)
        {
            if (value == null)
                return new ValidationResult("Role is required.");

            if (int.TryParse(value.ToString(), out int roleId))
            {
                if (_allowedRoleIds.Contains(roleId))
                    return ValidationResult.Success;

                return new ValidationResult("You are not allowed to register as an Admin.");
            }

            return new ValidationResult("Invalid role selection.");
        }
    }
}
