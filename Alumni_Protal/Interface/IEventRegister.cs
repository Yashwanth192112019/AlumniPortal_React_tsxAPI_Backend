using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using AlumniPortal.Models;

namespace AlumniPortal.Interfaces
{
    public interface IEventRegistrationRepository
    {
        Task<EventRegistration> RegisterAsync(EventRegistration registration);
        Task<IEnumerable<EventRegistration>> GetRegistrationsByEventAsync(int eventId);
        Task<bool> IsUserRegisteredAsync(int eventId, Guid userId);
        Task<bool> CancelRegistrationAsync(int eventId, Guid userId);
    }
}
