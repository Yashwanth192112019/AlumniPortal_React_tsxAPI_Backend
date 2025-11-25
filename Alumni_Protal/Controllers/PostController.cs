using Alumni_Protal.DTOs;
using AlumniPortal.DTOs.AlumniPortal.DTOs;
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
    public class PostController : ControllerBase
    {
        private readonly PostService _postService;

        public PostController(PostService postService)
        {
            _postService = postService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var posts = await _postService.GetAllPostsAsync();
            return Ok(posts);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var post = await _postService.GetPostByIdAsync(id);
            if (post == null)
                return NotFound();
            return Ok(post);
        }

        [HttpGet("user/{userId}")]
        public async Task<IActionResult> GetByUser(Guid userId)
        {
            var posts = await _postService.GetPostsByUserAsync(userId);
            return Ok(posts);
        }

        [HttpGet("search")]
        public async Task<IActionResult> Search([FromQuery] string keyword)
        {
            var results = await _postService.SearchPostsAsync(keyword);
            return Ok(results);
        }

        [Authorize(Roles = "Alumni,Faculty")]
        [HttpPost]
        public async Task<IActionResult> Add([FromForm] PostCreateDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            // ✅ Get the logged-in user from claims
            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var userRole = User.FindFirstValue(ClaimTypes.Role);

            // 🖼 Handle file upload
            string? photoPath = null;
            if (dto.postimage != null)
            {
                var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads", "PostImages");
                if (!Directory.Exists(uploadsFolder))
                    Directory.CreateDirectory(uploadsFolder);

                var uniqueFileName = $"{Guid.NewGuid()}_{dto.postimage.FileName}";
                var filePath = Path.Combine(uploadsFolder, uniqueFileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await dto.postimage.CopyToAsync(stream);
                }

                photoPath = $"/uploads/PostImages/{uniqueFileName}";
            }

            // ✅ Map DTO → Entity
            var post = new Post
            {
                UserId = userId,          // from JWT claim
                Caption = dto.Caption,
                ImageUrl = photoPath,
                CreatedAt = DateTime.UtcNow
            };

            var created = await _postService.AddPostAsync(post);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }



        [Authorize(Roles = "Alumni,Faculty,Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(Guid id, [FromForm] PostCreateDto dto)
        {
            try
            {
                var postOwnerId = await _postService.GetPostOwnerIdAsync(id);
                if (postOwnerId == null)
                    return NotFound("Post not found.");

                var currentUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
                var userRole = User.FindFirstValue(ClaimTypes.Role);

                if (userRole == "Alumni" || userRole == "Faculty")
                {
                    if (postOwnerId != currentUserId)
                        return Forbid("You can only edit your own post.");
                }

                string imageUrl = null;
                if (dto.postimage != null)
                {
                    var folderPath = Path.Combine("wwwroot", "uploads", "PostImages");
                    if (!Directory.Exists(folderPath))
                        Directory.CreateDirectory(folderPath);

                    var fileName = $"{Guid.NewGuid()}{Path.GetExtension(dto.postimage.FileName)}";
                    var filePath = Path.Combine(folderPath, fileName);

                    using (var stream = new FileStream(filePath, FileMode.Create))
                    {
                        await dto.postimage.CopyToAsync(stream);
                    }

                    imageUrl = $"/uploads/PostImages/{fileName}";
                }

                var updatedPost = new Post
                {
                    Id = id,
                    Caption = dto.Caption,
                    ImageUrl = imageUrl
                };

                var result = await _postService.UpdatePostAsync(id, updatedPost);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to update post", error = ex.Message });
            }
        }


        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var deleted = await _postService.DeletePostAsync(id);
            if (!deleted)
                return NotFound();

            return NoContent();
        }
    }
}
