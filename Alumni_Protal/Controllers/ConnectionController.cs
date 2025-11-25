using AlumniPortal.Models;
using AlumniPortal.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;

namespace AlumniPortal.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize] // ✅ All endpoints now require authentication
    public class ConnectionController : ControllerBase
    {
        private readonly ConnectionService _service;

        private readonly Context _context;

        public ConnectionController(ConnectionService service, Context context)
        {
            _service = service;
            _context = context;
        }

        // ✅ Get all connections for logged-in user
        [HttpGet("me")]
        public async Task<IActionResult> GetMyConnections()
        {
            var currentUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var connections = await _service.GetConnectionsForUserAsync(currentUserId);
            return Ok(connections);
        }

        [Authorize]
        [HttpGet("accepted")]
        public async Task<IActionResult> GetAcceptedConnections()
        {
            var currentUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var connections = await _service.GetConnectionsForUserAsync(currentUserId);
            return Ok(connections);
        }

        [Authorize]
        [HttpGet("pending/received")]
        public async Task<IActionResult> GetPendingReceived()
        {
            var currentUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var pending = await _service.GetPendingRequestsForReceiverAsync(currentUserId);
            return Ok(pending);
        }

        [Authorize]
        [HttpGet("pending/sent")]
        public async Task<IActionResult> GetPendingSent()
        {
            var currentUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var pending = await _service.GetPendingRequestsForSenderAsync(currentUserId);
            return Ok(pending);
        }


        // ✅ Send a connection request (uses current user as requester)
        [HttpPost("send/{receiverId}")]
        public async Task<IActionResult> SendRequest(Guid receiverId)
        {
            var requesterId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));

            if (receiverId == requesterId)
                return BadRequest("You cannot send a connection request to yourself.");

            var result = await _service.SendRequestAsync(requesterId, receiverId);

            if (result == null)
                return BadRequest("Connection already exists or invalid request.");

            return Ok(result);
        }

        // ✅ Respond to a connection request (accept or reject)
        [HttpPut("respond/{id}")]
        public async Task<IActionResult> Respond(Guid id, [FromQuery] bool accept)
        {
            var currentUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));

            // Validate that the logged-in user is the receiver of the request
            var connection = await _service.GetByIdAsync(id);
            if (connection == null)
                return NotFound("Connection request not found.");

            if (connection.ReceiverId != currentUserId)
                return Forbid("You can only respond to connection requests addressed to you.");

            var result = await _service.RespondToRequestAsync(id, accept);
            return Ok(result);
        }

        // ✅ Remove a connection (only owner can remove)
        [HttpDelete("{id}")]
        public async Task<IActionResult> Remove(Guid id)
        {
            var currentUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));

            var connection = await _service.GetByIdAsync(id);
            if (connection == null)
                return NotFound("Connection not found.");

            if (connection.RequesterId != currentUserId && connection.ReceiverId != currentUserId)
                return Forbid("You can only remove your own connections.");

            var success = await _service.RemoveConnectionAsync(id);
            if (!success)
                return StatusCode(500, "Failed to delete connection.");

            return NoContent();
        }

        // ✅ Get connection status between logged-in user and another user
        [HttpGet("status/{otherUserId}")]
        public async Task<IActionResult> GetStatus(Guid otherUserId)
        {
            var currentUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));

            var existing = await _service.GetExistingConnectionAsync(currentUserId, otherUserId);

            if (existing == null)
                return Ok(new { Status = "None" });

            return Ok(new
            {
                existing.Status,
                existing.RequesterId,
                existing.ReceiverId,
                existing.RequestedAt,
                existing.RespondedAt
            });
        }

        // ✅ Admin-only endpoint (get all connections)
        [Authorize(Roles = "Admin")]
        [HttpGet("all")]
        public async Task<IEnumerable<Connection?>> GetALLConnections()
        {
            return await _service.GetallConnections();
        }
    }
}
