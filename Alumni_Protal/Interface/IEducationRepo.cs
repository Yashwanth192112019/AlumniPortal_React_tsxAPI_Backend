using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using AlumniPortal.Models;

namespace AlumniPortal.Interface
{
    public interface IEducationRepository
    {
        Task<IEnumerable<Education>> GetByProfileIdAsync(Guid alumniProfileId);
        Task<Education?> GetByIdAsync(int id);
        Task<Education> AddAsync(Education education);
        Task<Education> UpdateAsync(Education education);
        Task<bool> DeleteAsync(int id);
    }
}
