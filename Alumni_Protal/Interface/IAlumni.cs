using AlumniPortal.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Interface
{
    public interface IAlumniProfileRepository
    {
        Task<IEnumerable<AlumniProfile>> GetAllAsync();
        Task<AlumniProfile?> GetByIdAsync(Guid id);
        Task<AlumniProfile?> GetByUserIdAsync(Guid userId);
        Task<IEnumerable<AlumniProfile>> SearchAsync(string keyword);
        Task<IEnumerable<AlumniProfile>> FilterAsync(string? department, int? graduationYear, string? location);
        Task AddAsync(AlumniProfile profile);
        Task UpdateAsync(AlumniProfile profile);
        Task DeleteAsync(Guid id);
        Task SaveAsync();

        Task<AlumniProfile?> ApproveProfileAsync(Guid id);
    }
}
