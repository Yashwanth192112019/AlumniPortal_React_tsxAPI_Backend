using AlumniPortal.Interface;
using AlumniPortal.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace AlumniPortal.Repository
{
    public class UserRepository : IUserRepository
    {
        private readonly Context _context;

        public UserRepository(Context context)
        {
            _context = context;
        }

        public async Task<IEnumerable<User>> GetAllAsync()
        {
            return await _context.Users
                .Include(u => u.Role)
                .Include(u => u.Profile)
                .Where(u => !u.IsDeleted)
                .ToListAsync();
        }

        public async Task<User?> GetByIdAsync(Guid id)
        {
            return await _context.Users
                .Include(u => u.Role)
                .Include(u => u.Profile)
                .FirstOrDefaultAsync(u => u.Id == id && !u.IsDeleted);
        }

        public async Task<IEnumerable<User>> SearchAsync(string keyword)
        {
            return await _context.Users
                .Where(u => !u.IsDeleted &&
                            (u.FirstName.Contains(keyword) ||
                             u.LastName.Contains(keyword) ||
                             u.Email.Contains(keyword)))
                .Include(u => u.Role)
                .ToListAsync();
        }

        public async Task<IEnumerable<User>> FilterAsync(int? roleId, bool? isActive, bool? isDeleted)
        {
            var query = _context.Users.AsQueryable();

            if (roleId.HasValue)
                query = query.Where(u => u.RoleId == roleId);

            if (isActive.HasValue)
                query = query.Where(u => u.IsActive == isActive);

            if (isDeleted.HasValue)
                query = query.Where(u => u.IsDeleted == isDeleted);

            return await query.Include(u => u.Role).ToListAsync();
        }

        public async Task AddAsync(User user)
        {
            await _context.Users.AddAsync(user);
        }

        public async Task UpdateAsync(User user)
        {
            _context.Users.Update(user);
        }

        public async Task SoftDeleteAsync(Guid id)
        {
            var existing = await _context.Users.FindAsync(id);
            if (existing != null)
            {
                existing.IsDeleted = true;
                existing.IsActive = false;
                _context.Users.Update(existing);
            }
        }

        public async Task SaveAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
