using AlumniPortal.Interface;
using AlumniPortal.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Services
{
    public class AlumniProfileService 
    {
        private readonly IAlumniProfileRepository _repo;

        public AlumniProfileService(IAlumniProfileRepository repo)
        {
            _repo = repo;
        }

        public async Task<IEnumerable<AlumniProfile>> GetAllProfilesAsync()
        {
            return await _repo.GetAllAsync();
        }

        public async Task<AlumniProfile?> GetProfileByIdAsync(Guid id)
        {
            return await _repo.GetByIdAsync(id);
        }

        public async Task<AlumniProfile?> GetProfileByUserIdAsync(Guid userId)
        {
            return await _repo.GetByUserIdAsync(userId);
        }

        public async Task<IEnumerable<AlumniProfile>> SearchProfilesAsync(string keyword)
        {
            return await _repo.SearchAsync(keyword);
        }

        public async Task<IEnumerable<AlumniProfile>> FilterProfilesAsync(string? department, int? graduationYear, string? location)
        {
            return await _repo.FilterAsync(department, graduationYear, location);
        }

        public async Task<AlumniProfile> AddProfileAsync(AlumniProfile profile)
        {
            profile.CreatedAt = DateTime.UtcNow;
            await _repo.AddAsync(profile);
            await _repo.SaveAsync();
            return profile;
        }

        public async Task<AlumniProfile?> UpdateProfileAsync(Guid id, AlumniProfile updatedProfile)
        {
            var existing = await _repo.GetByIdAsync(id);
            if (existing == null)
                return null;

            existing.FullName = updatedProfile.FullName;
            existing.Phone = updatedProfile.Phone;
            existing.GraduationYear = updatedProfile.GraduationYear;
            existing.Department = updatedProfile.Department;
            existing.CollegeName = updatedProfile.CollegeName;
            existing.Gender = updatedProfile.Gender;
            existing.Location = updatedProfile.Location;
            existing.LinkedInUrl = updatedProfile.LinkedInUrl;
            existing.Bio = updatedProfile.Bio;
            existing.AlumniProfileImage = updatedProfile.AlumniProfileImage;
            existing.ProfileVisibleToPublic = updatedProfile.ProfileVisibleToPublic;
            existing.UpdatedAt = DateTime.UtcNow;

            await _repo.UpdateAsync(existing);
            await _repo.SaveAsync();
            return existing;
        }

        public async Task<bool> DeleteProfileAsync(Guid id)
        {
            var existing = await _repo.GetByIdAsync(id);
            if (existing == null)
                return false;

            await _repo.DeleteAsync(id);
            await _repo.SaveAsync();
            return true;
        }

        public async Task<AlumniProfile?> ApproveProfileAsync(Guid id)
         => await _repo.ApproveProfileAsync(id);

    }
}
