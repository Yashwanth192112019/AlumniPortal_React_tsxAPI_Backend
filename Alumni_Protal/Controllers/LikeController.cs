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
    public class LikeController : ControllerBase
    {
        private readonly LikeService _service;
        private readonly PostService _postService;

        public LikeController(LikeService service, PostService postService)
        {
            _service = service;
            _postService = postService;
        }

        // ✅ POST: api/like/{postId}
        [HttpPost("{postId}")]
        public async Task<IActionResult> LikePost(Guid postId)
        {
            try
            {
                var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
                var role = User.FindFirstValue(ClaimTypes.Role);

                // ✅ Role-based restriction
                if (role != "Alumni" && role != "Faculty" && role != "Admin")
                    return Forbid("Only registered users can like posts.");

                // ✅ Validate post existence
                var postExists = await _postService.PostExistsAsync(postId);
                if (!postExists)
                    return BadRequest(new { message = "Invalid post ID. Post not found." });

                // ✅ Prevent user from liking own post
                var postOwnerId = await _postService.GetPostOwnerIdAsync(postId);
                if (postOwnerId == userId)
                    return BadRequest(new { message = "You cannot like your own post." });

                // ✅ Add like (duplicate prevention handled inside service)
                var result = await _service.AddLikeAsync(postId, userId);
                return Ok(new { message = "Post liked successfully.", result });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error while liking post.", error = ex.Message });
            }
        }

        // ✅ DELETE: api/like/{postId}
        [HttpDelete("{postId}")]
        public async Task<IActionResult> UnlikePost(Guid postId)
        {
            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));

            var success = await _service.RemoveLikeAsync(postId, userId);
            if (!success)
                return NotFound(new { message = "You have not liked this post yet." });

            return Ok(new { message = "Post unliked successfully." });
        }

        // ✅ GET: api/like/count/{postId}
        [HttpGet("count/{postId}")]
        [AllowAnonymous] // Anyone can view like count
        public async Task<IActionResult> GetLikesCount(Guid postId)
        {
            var count = await _service.GetLikesCountAsync(postId);
            return Ok(new { postId, likesCount = count });
        }

        // ✅ GET: api/like/users/{postId}
        [HttpGet("users/{postId}")]
        [AllowAnonymous] // Anyone can view who liked
        public async Task<IActionResult> GetLikedUsers(Guid postId)
        {
            var users = await _service.GetLikesByPostAsync(postId);
            return Ok(users);
        }
    }
}
