using AlumniPortal.Interfaces;
using AlumniPortal.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace AlumniPortal.Repositories
{
    public class EventRegistrationRepository : IEventRegistrationRepository
    {
        private readonly Context _context;

        public EventRegistrationRepository(Context context)
        {
            _context = context;
        }

        public async Task<EventRegistration> RegisterAsync(EventRegistration registration)
        {
            _context.EventRegistrations.Add(registration);
            await _context.SaveChangesAsync();
            return registration;
        }

        public async Task<IEnumerable<EventRegistration>> GetRegistrationsByEventAsync(int eventId)
        {
            return await _context.EventRegistrations
                .Include(er => er.User)
                .Where(er => er.EventId == eventId)
                .ToListAsync();
        }

        public async Task<bool> IsUserRegisteredAsync(int eventId, Guid userId)
        {
            return await _context.EventRegistrations
                .AnyAsync(er => er.EventId == eventId && er.UserId == userId);
        }

        public async Task<bool> CancelRegistrationAsync(int eventId, Guid userId)
        {
            var reg = await _context.EventRegistrations
                .FirstOrDefaultAsync(er => er.EventId == eventId && er.UserId == userId);

            if (reg == null) return false;

            _context.EventRegistrations.Remove(reg);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
