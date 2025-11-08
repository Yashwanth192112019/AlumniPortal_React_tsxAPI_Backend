using AlumniPortal.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Interface
{
    public interface IEventRepository
    {
        Task<IEnumerable<Event>> GetAllAsync();
        Task<Event?> GetByIdAsync(int id);
        Task<IEnumerable<Event>> SearchAsync(string keyword);
        Task<IEnumerable<Event>> FilterAsync(bool? isApproved, bool? isPublic, DateTime? fromDate, DateTime? toDate);
        Task AddAsync(Event ev);
        Task UpdateAsync(Event ev);
        Task DeleteAsync(int id);
        Task SaveAsync();
    }
}
