using AlumniPortal.Interfaces;
using AlumniPortal.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Repositories
{
    public class EmploymentRepository : IEmploymentRepository
    {
        private readonly Context _context;

        public EmploymentRepository(Context context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Employment>> GetByAlumniIdAsync(Guid alumniProfileId)
        {
            return await _context.Employments
                                 .Where(e => e.AlumniProfileId == alumniProfileId)
                                 .ToListAsync();
        }

        public async Task<Employment> GetByIdAsync(int id)
        {
            return await _context.Employments.FindAsync(id);
        }

        public async Task<bool> AddAsync(Employment employment)
        {
            _context.Employments.Add(employment);
            return await _context.SaveChangesAsync() > 0;
        }

        public async Task<bool> UpdateAsync(Employment employment)
        {
            _context.Employments.Update(employment);
            return await _context.SaveChangesAsync() > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var existing = await _context.Employments.FindAsync(id);
            if (existing == null) return false;

            _context.Employments.Remove(existing);
            return await _context.SaveChangesAsync() > 0;
        }
    }
}
