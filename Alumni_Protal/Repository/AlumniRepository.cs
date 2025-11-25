
using AlumniPortal.Interface;
using AlumniPortal.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace AlumniPortal.Repository
{
    public class AlumniProfileRepository : IAlumniProfileRepository
    {
        private readonly Context _context;

        public AlumniProfileRepository(Context context)
        {
            _context = context;
        }

        public async Task<IEnumerable<AlumniProfile>> GetAllAsync()
        {
            return await _context.AlumniProfiles
                .Include(a => a.User)
                .Include(a => a.Educations)
                .Include(a => a.Employments)
                .ToListAsync();
        }

        public async Task<AlumniProfile?> GetByIdAsync(Guid id)
        {
            return await _context.AlumniProfiles
                .Include(a => a.User)
                .Include(a => a.Educations)
                .Include(a => a.Employments)
                .FirstOrDefaultAsync(a => a.Id == id);
        }

        public async Task<AlumniProfile?> GetByUserIdAsync(Guid userId)
        {
            return await _context.AlumniProfiles
                .Include(a => a.User)
                .Include(a => a.Educations)
                .Include(a => a.Employments)
                .FirstOrDefaultAsync(a => a.UserId == userId);
        }

        public async Task<IEnumerable<AlumniProfile>> SearchAsync(string keyword)
        {
            return await _context.AlumniProfiles
                .Include(a => a.User)
                .Where(a =>
                    a.FullName.Contains(keyword) ||
                    a.Department.Contains(keyword) ||
                    a.Location.Contains(keyword) ||
                    a.LinkedInUrl.Contains(keyword))
                .ToListAsync();
        }

        public async Task<IEnumerable<AlumniProfile>> FilterAsync(string? department, int? graduationYear, string? location)
        {
            var query = _context.AlumniProfiles.AsQueryable();

            if (!string.IsNullOrEmpty(department))
                query = query.Where(a => a.Department == department);

            if (graduationYear.HasValue)
                query = query.Where(a => a.GraduationYear == graduationYear.Value);

            if (!string.IsNullOrEmpty(location))
                query = query.Where(a => a.Location.Contains(location));

            return await query
                .Include(a => a.User)
                .Include(a => a.Educations)
                .Include(a => a.Employments)
                .ToListAsync();
        }

        public async Task AddAsync(AlumniProfile profile)
        {
            await _context.AlumniProfiles.AddAsync(profile);
        }

        public async Task UpdateAsync(AlumniProfile profile)
        {
            _context.AlumniProfiles.Update(profile);
        }

        public async Task DeleteAsync(Guid id)
        {
            var existing = await _context.AlumniProfiles.FindAsync(id);
            if (existing != null)
                _context.AlumniProfiles.Remove(existing);
        }

        public async Task SaveAsync()
        {
            await _context.SaveChangesAsync();
        }

        // ✅ NEW METHOD: Approve Alumni Profile
        public async Task<AlumniProfile?> ApproveProfileAsync(Guid id)
        {
            var profile = await _context.AlumniProfiles.FirstOrDefaultAsync(p => p.Id == id);
            if (profile == null)
                return null;

            profile.ProfileVisibleToPublic = true;
            profile.UpdatedAt = DateTime.UtcNow;

            _context.AlumniProfiles.Update(profile);
            await _context.SaveChangesAsync();

            return profile;
        }

    }
}
