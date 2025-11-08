using AlumniPortal.Interface;
using AlumniPortal.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace AlumniPortal.Repository
{
    public class EducationRepository : IEducationRepository
    {
        private readonly Context _context;

        public EducationRepository(Context context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Education>> GetByProfileIdAsync(Guid alumniProfileId)
        {
            return await _context.Educations
                .Where(e => e.AlumniProfileId == alumniProfileId)
                .ToListAsync();
        }

        public async Task<Education?> GetByIdAsync(int id)
        {
            return await _context.Educations.FindAsync(id);
        }

        public async Task<Education> AddAsync(Education education)
        {
            _context.Educations.Add(education);
            await _context.SaveChangesAsync();
            return education;
        }

        public async Task<Education> UpdateAsync(Education education)
        {
            _context.Educations.Update(education);
            await _context.SaveChangesAsync();
            return education;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var existing = await _context.Educations.FindAsync(id);
            if (existing == null)
                return false;

            _context.Educations.Remove(existing);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
