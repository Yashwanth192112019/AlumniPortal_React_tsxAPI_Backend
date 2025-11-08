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
    [Authorize] // ✅ All comment actions require authentication
    public class CommentController : ControllerBase
    {
        private readonly CommentService _service;

        public CommentController(CommentService service)
        {
            _service = service;
        }

        // ✅ GET: api/comment/post/{postId}
        [HttpGet("post/{postId}")]
        public async Task<IActionResult> GetByPost(Guid postId)
        {
            var comments = await _service.GetCommentsByPostAsync(postId);
            return Ok(comments);
        }

        // ✅ GET: api/comment/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var comment = await _service.GetCommentByIdAsync(id);
            if (comment == null)
                return NotFound("Comment not found.");
            return Ok(comment);
        }

        // ✅ POST: api/comment
        [HttpPost]
        public async Task<IActionResult> Add([FromBody] CommentCreateDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var userRole = User.FindFirstValue(ClaimTypes.Role);

            // Only logged-in users with Alumni/Faculty/Admin can comment
            if (userRole != "Alumni" && userRole != "Faculty" && userRole != "Admin")
                return Forbid("Only authenticated users can comment.");

            // Optional validation: ensure post exists (if you have a PostService)
            var postExists = await _service.PostExistsAsync(dto.PostId);
            if (!postExists)
                return BadRequest("The specified post does not exist.");

            var newComment = new Comment
            {
                Id = Guid.NewGuid(),
                PostId = dto.PostId,
                UserId = userId, // ✅ from JWT
                Content = dto.Content.Trim(),
                CreatedAt = DateTime.UtcNow
            };

            var created = await _service.AddCommentAsync(newComment);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        // ✅ PUT: api/comment/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(Guid id, [FromBody] CommentUpdateDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var existing = await _service.GetCommentByIdAsync(id);
            if (existing == null)
                return NotFound("Comment not found.");

            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var userRole = User.FindFirstValue(ClaimTypes.Role);

            // Only author or admin can edit
            if (existing.UserId != userId && userRole != "Admin")
                return Forbid("You can only edit your own comments.");

            existing.Content = dto.Content ?? existing.Content;
            existing.CreatedAt = DateTime.UtcNow;

            var updated = await _service.UpdateCommentAsync(id, existing);
            return Ok(updated);
        }

        // ✅ DELETE: api/comment/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var existing = await _service.GetCommentByIdAsync(id);
            if (existing == null)
                return NotFound("Comment not found.");

            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var userRole = User.FindFirstValue(ClaimTypes.Role);

            // Only author or admin can delete
            if (existing.UserId != userId && userRole != "Admin")
                return Forbid("You can only delete your own comments.");

            var removed = await _service.DeleteCommentAsync(id);
            if (!removed)
                return StatusCode(500, "Failed to delete comment.");

            return NoContent();
        }
    }
}
