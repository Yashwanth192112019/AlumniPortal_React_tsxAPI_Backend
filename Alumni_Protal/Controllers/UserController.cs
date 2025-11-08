using AlumniPortal.DTOs;
using AlumniPortal.DTOs.AlumniPortal.DTOs;
using AlumniPortal.Interface;
using AlumniPortal.Models;
using AlumniPortal.Services;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace AlumniPortal.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UserController : ControllerBase
    {
        private readonly UserService _service;

        public UserController(UserService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var users = await _service.GetAllUsersAsync();
            return Ok(users);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var user = await _service.GetUserByIdAsync(id);
            if (user == null)
                return NotFound("User not found.");
            return Ok(user);
        }

        [HttpGet("search")]
        public async Task<IActionResult> Search([FromQuery] string keyword)
        {
            var users = await _service.SearchUsersAsync(keyword);
            return Ok(users);
        }

        [HttpGet("filter")]
        public async Task<IActionResult> Filter([FromQuery] int? roleId, [FromQuery] bool? isActive, [FromQuery] bool? isDeleted)
        {
            var users = await _service.FilterUsersAsync(roleId, isActive, isDeleted);
            return Ok(users);
        }

        [HttpPost]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> Add([FromForm] UserRegisterDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);


            // Final check (server-side safety)
            if (dto.RoleId == 1)
                return BadRequest(new { message = "You cannot register as an Admin." });

            // Handle file upload if provided
            string? photoPath = null;
            if (dto.ProfilePhoto != null)
            {
                var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads", "ProfileImages");
                if (!Directory.Exists(uploadsFolder))
                    Directory.CreateDirectory(uploadsFolder);

                var uniqueFileName = $"{Guid.NewGuid()}_{dto.ProfilePhoto.FileName}";
                var filePath = Path.Combine(uploadsFolder, uniqueFileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await dto.ProfilePhoto.CopyToAsync(stream);
                }

                // Save relative path (e.g., /uploads/filename)
                photoPath = $"/uploads/{uniqueFileName}";
            }

            // Map DTO to entity
            var user = new User
            {
                Email = dto.Email,
                PasswordHash = dto.Password,  // ideally hashed
                FirstName = dto.FirstName,
                LastName = dto.LastName,
                PhoneNumber = dto.PhoneNumber,
                Gender = dto.Gender,
                DateOfBirth = dto.DateOfBirth,
                RoleId = dto.RoleId,
                ProfileImageUrl = photoPath,
                CreatedAt = DateTime.UtcNow
            };

            var created = await _service.AddUserAsync(user);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }



        [HttpPut("{id}")]
        public async Task<IActionResult> Update(Guid id, [FromForm] UserUpdateDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var updated = await _service.UpdateUserAsync(id, dto);
            if (updated == null)
                return NotFound("User not found.");
            return Ok(updated);
        }


        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var result = await _service.DeleteUserAsync(id);
            if (!result)
                return NotFound("User not found.");
            return Ok("User deleted successfully (soft delete).");
        }
    }
}
