using Alumni_Protal.DTOs;
using AlumniPortal.Interface;
using AlumniPortal.Models;
using AlumniPortal.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Hosting;
using System;
using System.Numerics;
using System.Reflection;
using System.Security.Claims;
using System.Threading.Tasks;

namespace AlumniPortal.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AlumniProfileController : ControllerBase
    {
        private readonly AlumniProfileService _service;

        public AlumniProfileController(AlumniProfileService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var profiles = await _service.GetAllProfilesAsync();
            return Ok(profiles);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var profile = await _service.GetProfileByIdAsync(id);
            if (profile == null)
                return NotFound("Alumni profile not found.");
            return Ok(profile);
        }

        [HttpGet("user/{userId}")]
        public async Task<IActionResult> GetByUserId(Guid userId)
        {
            var profile = await _service.GetProfileByUserIdAsync(userId);
            if (profile == null)
                return NotFound("Profile not found for this user.");
            return Ok(profile);
        }

        [Authorize(Roles = "Faculty,Admin")]
        [HttpPut("{id}/approve")]
        public async Task<IActionResult> ApproveProfile(Guid id)
        {
            try
            {
                var profile = await _service.GetProfileByIdAsync(id);
                if (profile == null)
                    return NotFound(new { message = "Profile not found" });

                profile.ProfileVisibleToPublic = true;
                var updated = await _service.UpdateProfileAsync(id, profile);
                return Ok(updated);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to approve profile", error = ex.Message });
            }
        }


        [HttpGet("search")]
        public async Task<IActionResult> Search([FromQuery] string keyword)
        {
            var results = await _service.SearchProfilesAsync(keyword);
            return Ok(results);
        }

        [HttpGet("filter")]
        public async Task<IActionResult> Filter([FromQuery] string? department, [FromQuery] int? graduationYear, [FromQuery] string? location)
        {
            var results = await _service.FilterProfilesAsync(department, graduationYear, location);
            return Ok(results);
        }

        [AuthorizeAlumniOnly]
        [HttpPost]
        public async Task<IActionResult> Add([FromForm] AlumniCreateDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var userRole = User.FindFirstValue(ClaimTypes.Role);

            // Extra server-side validation (redundant safeguard)
            if (userRole != "Alumni")
                return Forbid("Only users with Alumni role can create an alumni profile.");

            // Check if the user already has a profile
            var existing = await _service.GetProfileByUserIdAsync(userId);
            if (existing != null)
                return BadRequest(new { message = "An alumni profile already exists for this user." });

            // 🖼 Handle file upload
            string? photoPath = null;
            if (dto.profileimage != null)
            {
                var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads", "AlumniProfileImages");
                if (!Directory.Exists(uploadsFolder))
                    Directory.CreateDirectory(uploadsFolder);

                var uniqueFileName = $"{Guid.NewGuid()}_{dto.profileimage.FileName}";
                var filePath = Path.Combine(uploadsFolder, uniqueFileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await dto.profileimage.CopyToAsync(stream);
                }

                photoPath = $"/uploads/AlumniProfileImages/{uniqueFileName}";
            }

            // Map DTO → Entity
            var alum = new AlumniProfile
            {
                UserId = userId, // ✅ from claims
                FullName = dto.FullName,
                Phone = dto.Phone,
                GraduationYear = dto.GraduationYear,
                Department = dto.Department,
                Location = dto.Location,
                CollegeName = dto.CollegeName,
                Gender = dto.Gender,
                LinkedInUrl = dto.LinkedInUrl,
                AlumniProfileImage = photoPath,
                Bio = dto.Bio,
                ProfileVisibleToPublic = dto.ProfileVisibleToPublic,
                CreatedAt = DateTime.UtcNow
            };

            var created = await _service.AddProfileAsync(alum);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }


        [Authorize]
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(Guid id, [FromForm] AlumniCreateDto dto)
        {
            var existing = await _service.GetProfileByIdAsync(id);
            if (existing == null)
                return NotFound("Profile not found.");

            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var userRole = User.FindFirstValue(ClaimTypes.Role);

            if (userRole != "Alumni" || existing.UserId != userId)
                return Forbid("You can only update your own alumni profile.");

            // Update fields
            existing.FullName = dto.FullName ?? existing.FullName;
            existing.Phone = dto.Phone ?? existing.Phone;
            existing.GraduationYear = dto.GraduationYear != 0 ? dto.GraduationYear : existing.GraduationYear;
            existing.Department = dto.Department ?? existing.Department;
            existing.Location = dto.Location ?? existing.Location;
            existing.CollegeName = dto.CollegeName ?? existing.CollegeName;
            existing.Gender = dto.Gender ?? existing.Gender;
            existing.LinkedInUrl = dto.LinkedInUrl ?? existing.LinkedInUrl;
            existing.Bio = dto.Bio ?? existing.Bio;
            existing.ProfileVisibleToPublic = dto.ProfileVisibleToPublic;

            // 🖼 Handle image update
            if (dto.profileimage != null)
            {
                var folderPath = Path.Combine("wwwroot", "Uploads", "AlumniProfileImages");
                if (!Directory.Exists(folderPath))
                    Directory.CreateDirectory(folderPath);

                var fileName = $"{Guid.NewGuid()}{Path.GetExtension(dto.profileimage.FileName)}";
                var filePath = Path.Combine(folderPath, fileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await dto.profileimage.CopyToAsync(stream);
                }

                existing.AlumniProfileImage = $"/Uploads/AlumniProfileImages/{fileName}";
            }

            existing.UpdatedAt = DateTime.UtcNow;
            await _service.UpdateProfileAsync(id, existing);

            return Ok(existing);
        }


        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var deleted = await _service.DeleteProfileAsync(id);
            if (!deleted)
                return NotFound("Profile not found.");
            return Ok("Profile deleted successfully.");
        }
    }
}
