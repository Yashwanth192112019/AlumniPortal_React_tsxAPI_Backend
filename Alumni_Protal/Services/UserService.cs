using AlumniPortal.DTOs.AlumniPortal.DTOs;
using AlumniPortal.Interface;
using AlumniPortal.Models;
using AlumniPortal.Repository;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Services
{
    public class UserService 
    {
        private readonly IUserRepository _repo;

        public UserService(IUserRepository repo)
        {
            _repo = repo;   
        }

        public async Task<IEnumerable<User>> GetAllUsersAsync()
        {
            return await _repo.GetAllAsync();
        }

        public async Task<User?> GetUserByIdAsync(Guid id)
        {
            return await _repo.GetByIdAsync(id);
        }

        public async Task<IEnumerable<User>> SearchUsersAsync(string keyword)
        {
            return await _repo.SearchAsync(keyword);
        }

        public async Task<IEnumerable<User>> FilterUsersAsync(int? roleId, bool? isActive, bool? isDeleted)
        {
            return await _repo.FilterAsync(roleId, isActive, isDeleted);
        }

        public async Task<User> AddUserAsync(User user)
        {
            user.CreatedAt = DateTime.UtcNow;
            await _repo.AddAsync(user);
            await _repo.SaveAsync();
            return user;
        }

        public async Task<UserProfileDto> UpdateUserAsync(Guid id, UserUpdateDto dto)
        {
            var user = await _repo.GetByIdAsync(id);
            if (user == null)
                throw new Exception("User not found");

            // Update simple fields
            user.FirstName = dto.FirstName ?? user.FirstName;
            user.LastName = dto.LastName ?? user.LastName;
            user.PhoneNumber = dto.PhoneNumber ?? user.PhoneNumber;
            user.Gender = dto.Gender ?? user.Gender;
            user.DateOfBirth = dto.DateOfBirth ?? user.DateOfBirth;

            // Handle file upload (service can do this too)
            if (dto.ProfileImage != null)
            {
                var folderPath = Path.Combine("wwwroot", "Uploads", "ProfileImages");
                if (!Directory.Exists(folderPath))
                    Directory.CreateDirectory(folderPath);

                var fileName = $"{Guid.NewGuid()}{Path.GetExtension(dto.ProfileImage.FileName)}";
                var filePath = Path.Combine(folderPath, fileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await dto.ProfileImage.CopyToAsync(stream);
                }

                user.ProfileImageUrl = $"/Uploads/ProfileImages/{fileName}";
            }

            user.UpdatedAt = DateTime.UtcNow;
            await _repo.UpdateAsync(user);
            await _repo.SaveAsync();

            // Return a DTO for frontend
            return new UserProfileDto
            {
                Id = user.Id,
                Email = user.Email,
                FullName = $"{user.FirstName} {user.LastName}",
                ProfileImageUrl = user.ProfileImageUrl,
                PhoneNumber = user.PhoneNumber,
                Gender = user.Gender,
                RoleName = user.Role?.Name ?? "Unknown"
            };
        }

        public async Task<bool> DeleteUserAsync(Guid id)
        {
            var existing = await _repo.GetByIdAsync(id);
            if (existing == null)
                return false;

            await _repo.SoftDeleteAsync(id);
            await _repo.SaveAsync();
            return true;
        }
    }
}
