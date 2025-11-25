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
    public class EmploymentController : ControllerBase
    {
        private readonly EmploymentService _service;
        private readonly AlumniProfileService _profileService;

        public EmploymentController(EmploymentService service, AlumniProfileService profileService)
        {
            _service = service;
            _profileService = profileService;
        }

        // ✅ GET: All employments for a specific Alumni profile
        [HttpGet("profile/{profileId}")]
        public async Task<IActionResult> GetByAlumniId(Guid profileId)
        {
            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var role = User.FindFirstValue(ClaimTypes.Role);

            var profile = await _profileService.GetProfileByIdAsync(profileId);
            if (profile == null)
                return NotFound(new { message = "Alumni profile not found." });

            // Allow Admin, Faculty, Alumni (for approved profiles), and the profile owner to view employment records
            bool isOwner = profile.UserId == userId;
            bool canView = role == "Admin" || role == "Faculty" || role == "Alumni" || isOwner;
            
            if (!canView)
                return Forbid("You do not have permission to view these employment records.");
            
            // Non-owners can only view approved profiles
            if (!isOwner && !profile.ProfileVisibleToPublic && role != "Admin" && role != "Faculty")
                return Forbid("This profile is pending approval.");

            var data = await _service.GetByAlumniIdAsync(profileId);
            return Ok(data);
        }

        // ✅ GET by ID
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var item = await _service.GetByIdAsync(id);
            if (item == null)
                return NotFound(new { message = "Employment record not found." });

            return Ok(item);
        }

        // ✅ POST - Add Employment (Only Alumni)
        [HttpPost]
        public async Task<IActionResult> Add([FromBody] EmploymentCreate dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var role = User.FindFirstValue(ClaimTypes.Role);

            if (role != "Alumni")
                return Forbid("Only Alumni can add employment details.");

            var profile = await _profileService.GetProfileByUserIdAsync(userId);
            if (profile == null)
                return BadRequest(new { message = "You must create your Alumni Profile before adding employment." });

            // 🔍 Validation: Date logic
            if (dto.EndDate.HasValue && dto.EndDate < dto.StartDate)
                return BadRequest(new { message = "End date cannot be earlier than start date." });

            if (dto.IsCurrent && dto.EndDate.HasValue)
                return BadRequest(new { message = "If current employment is true, end date must be null." });

            var employment = new Employment
            {
                AlumniProfileId = profile.Id,
                Company = dto.Company,
                Title = dto.Title,
                StartDate = dto.StartDate,
                EndDate = dto.EndDate,
                IsCurrent = dto.IsCurrent
            };

            var result = await _service.AddEmploymentAsync(employment);
            if (!result)
                return StatusCode(500, new { message = "Failed to add employment record." });

            return Ok(new { message = "Employment added successfully.", data = employment });
        }

        // ✅ PUT - Update Employment (Only Owner/Admin)
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] EmploymentUpdateDto dto)
        {
            var employment = await _service.GetByIdAsync(id);
            if (employment == null)
                return NotFound(new { message = "Employment record not found." });

            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var role = User.FindFirstValue(ClaimTypes.Role);

            var profile = await _profileService.GetProfileByIdAsync(employment.AlumniProfileId);
            if (profile == null)
                return BadRequest(new { message = "Associated alumni profile not found." });

            if (role != "Admin" && profile.UserId != userId)
                return Forbid("You can only update your own employment records.");

            // 🧠 Apply updates
            employment.Company = dto.Company ?? employment.Company;
            employment.Title = dto.Title ?? employment.Title;
            employment.StartDate = dto.StartDate ?? employment.StartDate;
            employment.EndDate = dto.EndDate ?? employment.EndDate;
            employment.IsCurrent = dto.IsCurrent ?? employment.IsCurrent;

            // ✅ Logical validations
            if (employment.EndDate.HasValue && employment.EndDate < employment.StartDate)
                return BadRequest(new { message = "End date cannot be earlier than start date." });

            if (employment.IsCurrent && employment.EndDate.HasValue)
                return BadRequest(new { message = "If current employment is true, end date must be null." });

            var updated = await _service.UpdateEmploymentAsync(employment);
            if (!updated)
                return StatusCode(500, new { message = "Failed to update employment." });

            return Ok(new { message = "Employment updated successfully.", data = employment });
        }

        // ✅ DELETE - Only Owner or Admin
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var employment = await _service.GetByIdAsync(id);
            if (employment == null)
                return NotFound(new { message = "Employment record not found." });

            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var role = User.FindFirstValue(ClaimTypes.Role);

            var profile = await _profileService.GetProfileByIdAsync(employment.AlumniProfileId);
            if (profile == null)
                return BadRequest(new { message = "Associated alumni profile not found." });

            if (role != "Admin" && profile.UserId != userId)
                return Forbid("You can only delete your own employment records.");

            var result = await _service.DeleteEmploymentAsync(id);
            if (!result)
                return StatusCode(500, new { message = "Failed to delete employment." });

            return Ok(new { message = "Employment deleted successfully." });
        }
    }
}
