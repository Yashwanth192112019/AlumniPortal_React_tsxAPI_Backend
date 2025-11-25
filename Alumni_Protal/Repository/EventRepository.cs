using AlumniPortal.Interface;
using AlumniPortal.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace AlumniPortal.Repository
{
    public class EventRepository : IEventRepository
    {
        private readonly Context _context;

        public EventRepository(Context context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Event>> GetAllAsync()
        {
            return await _context.Events
                .Include(e => e.CreatedByUser)
                .Include(e => e.ApprovedByUser)
                .Include(e => e.Registrations)
                .ToListAsync();
        }

        public async Task<Event?> GetByIdAsync(int id)
        {
            return await _context.Events
                .Include(e => e.CreatedByUser)
                .Include(e => e.ApprovedByUser)
                .Include(e => e.Registrations)
                .FirstOrDefaultAsync(e => e.Id == id);
        }

        public async Task<IEnumerable<Event>> SearchAsync(string keyword)
        {
            return await _context.Events
                .Where(e => e.Title.Contains(keyword) || e.Description.Contains(keyword))
                .ToListAsync();
        }

        public async Task<IEnumerable<Event>> FilterAsync(bool? isApproved, bool? isPublic, DateTime? fromDate, DateTime? toDate)
        {
            var query = _context.Events.AsQueryable();

            if (isApproved.HasValue)
                query = query.Where(e => e.IsApproved == isApproved);

            if (isPublic.HasValue)
                query = query.Where(e => e.IsPublic == isPublic);

            if (fromDate.HasValue)
                query = query.Where(e => e.StartsAt >= fromDate.Value);

            if (toDate.HasValue)
                query = query.Where(e => e.EndsAt <= toDate.Value);

            return await query.ToListAsync();
        }

        public async Task AddAsync(Event ev)
        {
            await _context.Events.AddAsync(ev);
        }

        public async Task UpdateAsync(Event ev)
        {
            await _context.Database.ExecuteSqlInterpolatedAsync(
                $@"UPDATE Events SET 
                    Title = {ev.Title}, 
                    Description = {ev.Description}, 
                    StartsAt = {ev.StartsAt}, 
                    EndsAt = {ev.EndsAt}, 
                    IsApproved = {ev.IsApproved}, 
                    IsPublic = {ev.IsPublic}, 
                    ApprovedByUserId = {ev.ApprovedByUserId}, 
                    ImageUrl = {ev.ImageUrl},
                    RejectionReason = {ev.RejectionReason}
                WHERE Id = {ev.Id}"
            );
        }

        public async Task DeleteAsync(int id)
        {
            var existing = await _context.Events.FindAsync(id);
            if (existing != null)
                _context.Events.Remove(existing);
        }

        public async Task SaveAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
