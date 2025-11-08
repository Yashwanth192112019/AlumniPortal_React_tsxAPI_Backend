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
    [Authorize] // ✅ All endpoints require authentication
    public class MessageController : ControllerBase
    {
        private readonly MessageService _service;

        public MessageController(MessageService service)
        {
            _service = service;
        }

        // ✅ SEND MESSAGE
        [HttpPost("send")]
        public async Task<IActionResult> SendMessage([FromBody] SendMessageRequest request)
        {
            try
            {
                var senderIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (senderIdClaim == null)
                    return Unauthorized(new { message = "User not authenticated." });

                var senderId = Guid.Parse(senderIdClaim);
                var userRole = User.FindFirstValue(ClaimTypes.Role);

                // ✅ Custom validation: Message content
                if (string.IsNullOrWhiteSpace(request.Content))
                    return BadRequest(new { message = "Message content cannot be empty." });

                if (request.ReceiverId == Guid.Empty)
                    return BadRequest(new { message = "Receiver ID is required." });

                if (request.ReceiverId == senderId)
                    return BadRequest(new { message = "You cannot send a message to yourself." });

                // ✅ Optional: restrict certain roles
                if (userRole != "Alumni" && userRole != "Faculty" && userRole != "Admin")
                    return Forbid("Your role is not permitted to send messages.");

                // ✅ Call service (with claim-based senderId)
                var msg = await _service.SendMessageAsync(senderId, request.ReceiverId, request.Content);
                return Ok(new { message = "Message sent successfully.", data = msg });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(StatusCodes.Status500InternalServerError,
                    new { message = "An unexpected error occurred.", error = ex.Message });
            }
        }

        // ✅ GET CONVERSATION (between logged-in user and another)
        [HttpGet("conversation/{otherUserId}")]
        public async Task<IActionResult> GetConversation(Guid otherUserId)
        {
            var currentUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));

            if (otherUserId == Guid.Empty)
                return BadRequest(new { message = "Invalid receiver ID." });

            var messages = await _service.GetConversationAsync(currentUserId, otherUserId);
            if (messages == null)
                return NotFound(new { message = "No messages found in this conversation." });

            return Ok(messages);
        }

        // ✅ GET all messages for the logged-in user
        [HttpGet("me")]
        public async Task<IActionResult> GetMessagesForUser()
        {
            var currentUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var messages = await _service.GetMessagesForUserAsync(currentUserId);
            return Ok(messages);
        }

        // ✅ MARK MESSAGE AS READ
        [HttpPut("mark-read/{messageId}")]
        public async Task<IActionResult> MarkAsRead(Guid messageId)
        {
            var currentUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var msg = await _service.GetMessageByIdAsync(messageId);

            if (msg == null)
                return NotFound(new { message = "Message not found." });

            if (msg.ReceiverId != currentUserId)
                return Forbid("You can only mark your received messages as read.");

            var success = await _service.MarkAsReadAsync(messageId);
            if (!success)
                return StatusCode(500, new { message = "Failed to mark message as read." });

            return Ok(new { message = "Message marked as read." });
        }

        // ✅ DELETE MESSAGE
        [HttpDelete("{messageId}")]
        public async Task<IActionResult> DeleteMessage(Guid messageId)
        {
            var currentUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var msg = await _service.GetMessageByIdAsync(messageId);

            if (msg == null)
                return NotFound(new { message = "Message not found." });

            // ✅ Only sender, receiver, or admin can delete
            var role = User.FindFirstValue(ClaimTypes.Role);
            if (msg.SenderId != currentUserId && msg.ReceiverId != currentUserId && role != "Admin")
                return Forbid("You can only delete messages you sent or received.");

            var success = await _service.DeleteMessageAsync(messageId);
            if (!success)
                return StatusCode(500, new { message = "Failed to delete message." });

            return Ok(new { message = "Message deleted successfully." });
        }
    }

    // ✅ DTOs with validation
    public class SendMessageRequest
    {
        public Guid ReceiverId { get; set; }

        [System.ComponentModel.DataAnnotations.Required]
        [System.ComponentModel.DataAnnotations.MaxLength(2000, ErrorMessage = "Message cannot exceed 2000 characters.")]
        public string Content { get; set; }
    }
}
