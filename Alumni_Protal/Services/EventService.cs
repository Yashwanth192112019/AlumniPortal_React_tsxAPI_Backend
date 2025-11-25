using Alumni_Protal.DTOs;
using AlumniPortal.Interface;
using AlumniPortal.Models;
using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;

namespace AlumniPortal.Services
{
    public class EventService 
    {
        private readonly IEventRepository _repo;

        public EventService(IEventRepository repo)
        {
            _repo = repo;
        }

        public async Task<IEnumerable<Event>> GetAllEventsAsync()
        {
            return await _repo.GetAllAsync();
        }

        public async Task<Event?> GetEventByIdAsync(int id)
        {
            return await _repo.GetByIdAsync(id);
        }

        public async Task<IEnumerable<Event>> SearchEventsAsync(string keyword)
        {
            return await _repo.SearchAsync(keyword);
        }

        public async Task<IEnumerable<Event>> FilterEventsAsync(bool? isApproved, bool? isPublic, DateTime? fromDate, DateTime? toDate)
        {
            return await _repo.FilterAsync(isApproved, isPublic, fromDate, toDate);
        }

        public async Task<Event> AddEventAsync(EventCreateDTO dto, ClaimsPrincipal user)
        {
            var userId = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier));
            var userRole = user.FindFirstValue(ClaimTypes.Role);

            var newEvent = new Event
            {
                Title = dto.Title,
                Description = dto.Description,
                StartsAt = dto.StartsAt,
                EndsAt = dto.EndsAt,
                CreatedByUserId = userId,
                IsApproved = false,
                IsPublic = false
            };

            // 🖼️ Handle file upload
            if (dto.Image != null)
            {
                var folderPath = Path.Combine("wwwroot", "Uploads", "EventImages");
                if (!Directory.Exists(folderPath))
                    Directory.CreateDirectory(folderPath);

                var fileName = $"{Guid.NewGuid()}{Path.GetExtension(dto.Image.FileName)}";
                var filePath = Path.Combine(folderPath, fileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await dto.Image.CopyToAsync(stream);
                }

                newEvent.ImageUrl = $"/Uploads/EventImages/{fileName}";
            }

            // Role-based logic
            if (userRole == "Faculty" || userRole == "Admin")
            {
                newEvent.IsApproved = true;
                newEvent.IsPublic = true;
                newEvent.ApprovedByUserId = userId;
            }
            else if (userRole == "Alumni")
            {
                newEvent.IsApproved = false;
                newEvent.IsPublic = false;
            }
            else
            {
                throw new UnauthorizedAccessException("You are not authorized to create events.");
            }

            await _repo.AddAsync(newEvent);
            await _repo.SaveAsync();
            return newEvent;
        }

        public async Task<Event?> UpdateEventAsync(int id, EventUpdateDto dto, ClaimsPrincipal user)
        {
            var existing = await _repo.GetByIdAsync(id);
            if (existing == null) return null;

            var userRole = user.FindFirstValue(ClaimTypes.Role);
            var currentUserId = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier));
            
            Console.WriteLine($"Update Event - ID: {id}, Role: {userRole}, CreatedBy: {existing.CreatedByUserId}, CurrentUser: {currentUserId}");

            // Update basic fields
            existing.Title = dto.Title ?? existing.Title;
            existing.Description = dto.Description ?? existing.Description;
            existing.StartsAt = dto.StartsAt != default ? dto.StartsAt : existing.StartsAt;
            existing.EndsAt = dto.EndsAt != default ? dto.EndsAt : existing.EndsAt;

            // Alumni can only update their own events
            if (userRole == "Alumni")
            {
                if (existing.CreatedByUserId != currentUserId)
                    throw new UnauthorizedAccessException("You can only update your own event.");

                // Alumni updates require re-approval
                existing.IsApproved = false;
                existing.IsPublic = false;
                existing.ApprovedByUserId = null;
                existing.RejectionReason = null;
            }
            else if (userRole == "Faculty" || userRole == "Admin")
            {
                // Faculty/Admin updating their own event - keep approved
                if (existing.CreatedByUserId == currentUserId)
                {
                    existing.IsApproved = true;
                    existing.IsPublic = true;
                    existing.ApprovedByUserId = currentUserId;
                    Console.WriteLine("Faculty updating own event - keeping approved");
                }
                // Faculty/Admin approving someone else's event
                else if (dto.IsApproved.HasValue)
                {
                    existing.IsApproved = dto.IsApproved.Value;
                    existing.IsPublic = dto.IsApproved.Value;
                    existing.ApprovedByUserId = currentUserId;
                    Console.WriteLine($"Faculty approving other event - IsApproved: {dto.IsApproved.Value}");
                }

                existing.RejectionReason = dto.RejectionReason ?? existing.RejectionReason;
            }

            // 🖼️ Handle optional image update
            if (dto.Image != null)
            {
                var folderPath = Path.Combine("wwwroot", "Uploads", "EventImages");
                if (!Directory.Exists(folderPath))
                    Directory.CreateDirectory(folderPath);

                var fileName = $"{Guid.NewGuid()}{Path.GetExtension(dto.Image.FileName)}";
                var filePath = Path.Combine(folderPath, fileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await dto.Image.CopyToAsync(stream);
                }

                existing.ImageUrl = $"/Uploads/EventImages/{fileName}";
            }

            await _repo.UpdateAsync(existing);
            await _repo.SaveAsync();
            return existing;
        }



        public async Task<bool> DeleteEventAsync(int id)
        {
            var existing = await _repo.GetByIdAsync(id);
            if (existing == null)
                return false;

            await _repo.DeleteAsync(id);
            await _repo.SaveAsync();
            return true;
        }
    }
}
