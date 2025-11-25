using Alumni_Protal.DTOs;
using AlumniPortal.Models;
using AlumniPortal.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Hosting;
using System;
using System.Security.Claims;
using System.Threading.Tasks;

namespace AlumniPortal.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class NewsController : ControllerBase
    {
        private readonly NewsService _newsService;

        public NewsController(NewsService newsService)
        {
            _newsService = newsService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var newsList = await _newsService.GetAllNewsAsync();
            return Ok(newsList);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var news = await _newsService.GetNewsByIdAsync(id);
            if (news == null)
                return NotFound();

            return Ok(news);
        }

        [HttpGet("search")]
        public async Task<IActionResult> Search([FromQuery] string keyword)
        {
            var results = await _newsService.SearchNewsAsync(keyword);
            return Ok(results);
        }

        [HttpGet("filter")]
        public async Task<IActionResult> FilterByDateRange([FromQuery] DateTime start, [FromQuery] DateTime end)
        {
            var results = await _newsService.FilterNewsByDateAsync(start, end);
            return Ok(results);
        }

        [Authorize(Roles = "Faculty,Admin")] // Only Faculty/Admin can publish news
        [HttpPost]
        public async Task<IActionResult> Add([FromForm] NewsCreateDto dto)
        {
            Console.WriteLine($"News Create - Title: {dto.Title}, HasThumbnail: {dto.Thumbnail != null}");
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            // Get user info from token
            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var userRole = User.FindFirstValue(ClaimTypes.Role);

            // 🖼 Handle file upload
            string? photoPath = null;
            if (dto.Thumbnail != null)
            {
                Console.WriteLine($"Processing thumbnail: {dto.Thumbnail.FileName}");
                var folderPath = Path.Combine("wwwroot", "Uploads", "NewsImages");
                if (!Directory.Exists(folderPath))
                    Directory.CreateDirectory(folderPath);

                var fileName = $"{Guid.NewGuid()}{Path.GetExtension(dto.Thumbnail.FileName)}";
                var filePath = Path.Combine(folderPath, fileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await dto.Thumbnail.CopyToAsync(stream);
                }

                photoPath = $"/Uploads/NewsImages/{fileName}";
            }

            // Map DTO → Entity
            var news = new News
            {
                Title = dto.Title,
                Content = dto.Content,
                ImageUrl = photoPath,
                PublishedByUserId = userId, // ✅ taken from claims
                PublishedAt = DateTime.UtcNow
            };

            var created = await _newsService.AddNewsAsync(news);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }



        [Authorize(Roles = "Faculty,Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromForm] NewsCreateDto dto)
        {
            var existing = await _newsService.GetNewsByIdAsync(id);
            if (existing == null)
                return NotFound("News not found");

            // Get current user info
            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var userRole = User.FindFirstValue(ClaimTypes.Role);

            // Allow only author or admin to edit
            if ((userRole == "Faculty" || userRole == "Alumni") && existing.PublishedByUserId != userId)
                return Forbid("You can only edit your own news items.");

            // Update simple fields
            existing.Title = dto.Title ?? existing.Title;
            existing.Content = dto.Content ?? existing.Content;

            // Handle file upload if provided
            if (dto.Thumbnail != null)
            {
                var folderPath = Path.Combine("wwwroot", "Uploads", "NewsImages");
                if (!Directory.Exists(folderPath))
                    Directory.CreateDirectory(folderPath);

                var fileName = $"{Guid.NewGuid()}{Path.GetExtension(dto.Thumbnail.FileName)}";
                var filePath = Path.Combine(folderPath, fileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await dto.Thumbnail.CopyToAsync(stream);
                }

                existing.ImageUrl = $"/Uploads/NewsImages/{fileName}";
            }

            existing.PublishedByUserId = userId; // ✅ Automatically assigned
            existing.PublishedAt = DateTime.UtcNow;

            await _newsService.UpdateNewsAsync(id, existing);
            return Ok(existing);
        }


        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _newsService.DeleteNewsAsync(id);
            if (!deleted)
                return NotFound();

            return NoContent();
        }
    }
}
