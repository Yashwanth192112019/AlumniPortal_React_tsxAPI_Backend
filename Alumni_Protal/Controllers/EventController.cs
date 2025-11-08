using Alumni_Protal.DTOs;
using AlumniPortal.Interface;
using AlumniPortal.Models;
using AlumniPortal.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Security.Claims;
using System.Threading.Tasks;

namespace AlumniPortal.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class EventController : ControllerBase
    {
        private readonly EventService _service;

        public EventController(EventService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var events = await _service.GetAllEventsAsync();
            return Ok(events);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var ev = await _service.GetEventByIdAsync(id);
            if (ev == null)
                return NotFound("Event not found");
            return Ok(ev);
        }

        [HttpGet("search")]
        public async Task<IActionResult> Search([FromQuery] string keyword)
        {
            var results = await _service.SearchEventsAsync(keyword);
            return Ok(results);
        }

        [HttpGet("filter")]
        public async Task<IActionResult> Filter([FromQuery] bool? isApproved, [FromQuery] bool? isPublic,
                                                [FromQuery] DateTime? fromDate, [FromQuery] DateTime? toDate)
        {
            var results = await _service.FilterEventsAsync(isApproved, isPublic, fromDate, toDate);
            return Ok(results);
        }

        [Authorize(Roles = "Alumni,Faculty")]
        [HttpPost("create")]
        public async Task<IActionResult> CreateEvent([FromForm] EventCreateDTO dto)
        {
            try
            {
                var newEvent = await _service.AddEventAsync(dto, User);
                return CreatedAtAction(nameof(GetById), new { id = newEvent.Id }, newEvent);
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error creating event", error = ex.Message });
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromForm] EventUpdateDto dto)
        {
            try
            {
                var updated = await _service.UpdateEventAsync(id, dto, User);
                if (updated == null)
                    return NotFound("Event not found.");

                return Ok(updated);
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error approving event", error = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteEventAsync(id);
            if (!deleted)
                return NotFound("Event not found");
            return Ok("Event deleted successfully");
        }
    }
}
