using AlumniPortal.Interface;
using AlumniPortal.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

namespace AlumniPortal.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TokenController : ControllerBase
    {
        private readonly Context _context;
        private readonly IToken _tokenService;

        public TokenController(Context context, IToken tokenService)
        {
            _context = context;
            _tokenService = tokenService;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto login)
        {
            if (!ModelState.IsValid)
                return BadRequest(new { message = "Invalid input data.", errors = ModelState });

            try
            {
                var user = await _context.Users
                    .Include(u => u.Role)
                    .FirstOrDefaultAsync(u => u.Email == login.Email);

                if (user == null)
                    return Unauthorized(new { message = "Invalid email or password." });


                if (user.PasswordHash != login.Password)
                    return Unauthorized(new { message = "Invalid email or password." });

                var token = _tokenService.GenerateToken(user);

                return Ok(new
                {
                    token,
                    user = new
                    {
                        user.Id,
                        user.Email,
                        role = user.Role?.Name
                    },
                    message = "Login successful."
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[ERROR] Login failed: {ex.Message}");

                return StatusCode(StatusCodes.Status500InternalServerError, new
                {
                    message = "Login failed. Please check your credentials or try again later."
                });
            }
        }


        // DTO for Login
        public class LoginDto
        {
            [Required, EmailAddress]
            public string Email { get; set; }

            [Required]
            public string Password { get; set; }
        }
    }

}