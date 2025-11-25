using AlumniPortal.Models;
using AlumniPortal.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Security.Claims;
using System.Threading.Tasks;

namespace AlumniPortal.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EducationController : ControllerBase
    {
        private readonly EducationService _educationService;
        private readonly AlumniProfileService _profileService;

        public EducationController(EducationService educationService, AlumniProfileService profileService)
        {
            _educationService = educationService;
            _profileService = profileService;
        }

        // ✅ Get all education records for a profile
        [HttpGet("profile/{profileId}")]
        public async Task<IActionResult> GetByProfile(Guid profileId)
        {
            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var role = User.FindFirstValue(ClaimTypes.Role);

            // 🧠 Admin or Owner check
            var profile = await _profileService.GetProfileByIdAsync(profileId);
            if (profile == null)
                return NotFound(new { message = "Profile not found." });

            // Allow Admin, Faculty, Alumni (for approved profiles), and the profile owner to view education records
            bool isOwner = profile.UserId == userId;
            bool canView = role == "Admin" || role == "Faculty" || role == "Alumni" || isOwner;
            
            if (!canView)
                return Forbid("You do not have permission to view these education records.");
            
            // Non-owners can only view approved profiles
            if (!isOwner && !profile.ProfileVisibleToPublic && role != "Admin" && role != "Faculty")
                return Forbid("This profile is pending approval.");

            var educations = await _educationService.GetEducationsByProfileAsync(profileId);
            return Ok(educations);
        }

        // ✅ Get education by ID
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var education = await _educationService.GetEducationByIdAsync(id);
            if (education == null)
                return NotFound(new { message = "Education record not found." });

            return Ok(education);
        }

        // ✅ Add a new education entry (Only Alumni)
        [HttpPost]
        public async Task<IActionResult> Add([FromBody] EducationCreateDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var role = User.FindFirstValue(ClaimTypes.Role);

            if (role != "Alumni")
                return Forbid("Only Alumni can add education details.");

            // ✅ Get alumni profile for this user
            var profile = await _profileService.GetProfileByUserIdAsync(userId);
            if (profile == null)
                return BadRequest(new { message = "You must create your Alumni Profile before adding education." });

            // 🧠 Year validation
            if (dto.EndYear.HasValue && dto.EndYear < dto.StartYear)
                return BadRequest(new { message = "End year cannot be earlier than start year." });

            var newEdu = new Education
            {
                AlumniProfileId = profile.Id,
                Institution = dto.Institution,
                Degree = dto.Degree,
                StartYear = dto.StartYear,
                EndYear = dto.EndYear
            };

            var created = await _educationService.AddEducationAsync(newEdu);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        // ✅ Update an education record
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] EducationUpdateDto dto)
        {
            var education = await _educationService.GetEducationByIdAsync(id);
            if (education == null)
                return NotFound(new { message = "Education record not found." });

            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var role = User.FindFirstValue(ClaimTypes.Role);

            // ✅ Only the Alumni who owns the profile can update
            var profile = await _profileService.GetProfileByIdAsync(education.AlumniProfileId);
            if (profile == null)
                return BadRequest(new { message = "Associated Alumni Profile not found." });

            if (role != "Admin" && profile.UserId != userId)
                return Forbid("You can only update your own education records.");

            // ✅ Apply updates
            education.Institution = dto.Institution ?? education.Institution;
            education.Degree = dto.Degree ?? education.Degree;
            education.StartYear = dto.StartYear ?? education.StartYear;
            education.EndYear = dto.EndYear ?? education.EndYear;

            // 🧠 Validate year logic
            if (education.EndYear.HasValue && education.EndYear < education.StartYear)
                return BadRequest(new { message = "End year cannot be earlier than start year." });

            var updated = await _educationService.UpdateEducationAsync(id, education);
            return Ok(updated);
        }

        // ✅ Delete an education record
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var education = await _educationService.GetEducationByIdAsync(id);
            if (education == null)
                return NotFound(new { message = "Education record not found." });

            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var role = User.FindFirstValue(ClaimTypes.Role);

            var profile = await _profileService.GetProfileByIdAsync(education.AlumniProfileId);
            if (profile == null)
                return BadRequest(new { message = "Associated Alumni Profile not found." });

            if (role != "Admin" && profile.UserId != userId)
                return Forbid("You can only delete your own education records.");

            var deleted = await _educationService.DeleteEducationAsync(id);
            if (!deleted)
                return StatusCode(500, new { message = "Failed to delete education record." });

            return NoContent();
        }
    }
}
