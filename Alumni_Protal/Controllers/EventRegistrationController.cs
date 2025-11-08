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
    public class EventRegistrationController : ControllerBase
    {
        private readonly EventRegistrationService _service;

        public EventRegistrationController(EventRegistrationService service)
        {
            _service = service;
        }

        [Authorize]
        [HttpPost("register/{eventId}")]
        public async Task<IActionResult> RegisterForEvent(int eventId)
        {
            try
            {
                var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
                var registration = await _service.RegisterAsync(eventId, userId);
                return Ok(registration);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error registering for event", error = ex.Message });
            }
        }


        [HttpGet("event/{eventId}")]
        public async Task<IActionResult> GetRegistrationsByEvent(int eventId)
        {
            var registrations = await _service.GetRegistrationsByEventAsync(eventId);
            return Ok(registrations);
        }

        [HttpDelete("cancel/{eventId}/{userId}")]
        public async Task<IActionResult> Cancel(int eventId, Guid userId)
        {
            var success = await _service.CancelRegistrationAsync(eventId, userId);
            if (!success) return NotFound(new { message = "Registration not found." });

            return Ok(new { message = "Registration cancelled successfully." });
        }
    }
}
