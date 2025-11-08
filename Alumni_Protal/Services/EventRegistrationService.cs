using AlumniPortal.Interfaces;
using AlumniPortal.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Services
{
    public class EventRegistrationService
    {
        private readonly IEventRegistrationRepository _repo;

        private readonly Context _context;

        public EventRegistrationService(IEventRegistrationRepository repo, Context context)
        {
            _repo = repo;
            _context = context;
        }

        public async Task<EventRegistration> RegisterAsync(int eventId, Guid userId)
        {
            var evt = await _context.Events.FindAsync(eventId);
            if (evt == null)
                throw new ArgumentException("Event not found.");

            // ✅ If event not approved, block registration
            if (!evt.IsApproved || !evt.IsPublic)
                throw new InvalidOperationException("You cannot register for an unapproved event.");

            // ✅ Prevent duplicate registrations
            bool alreadyRegistered = await _context.EventRegistrations
                .AnyAsync(r => r.EventId == eventId && r.UserId == userId);

            if (alreadyRegistered)
                throw new InvalidOperationException("You are already registered for this event.");

            var registration = new EventRegistration
            {
                EventId = eventId,
                UserId = userId,
                RegisteredAt = DateTime.UtcNow
            };

            _context.EventRegistrations.Add(registration);
            await _context.SaveChangesAsync();
            return registration;
        }

        public async Task<IEnumerable<EventRegistration>> GetRegistrationsByEventAsync(int eventId)
        {
            return await _repo.GetRegistrationsByEventAsync(eventId);
        }

        public async Task<bool> CancelRegistrationAsync(int eventId, Guid userId)
        {
            return await _repo.CancelRegistrationAsync(eventId, userId);
        }
    }
}
