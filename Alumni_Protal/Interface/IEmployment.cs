using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Interfaces
{
    public interface IEmploymentRepository
    {
        Task<IEnumerable<Employment>> GetByAlumniIdAsync(Guid alumniProfileId);
        Task<Employment> GetByIdAsync(int id);
        Task<bool> AddAsync(Employment employment);
        Task<bool> UpdateAsync(Employment employment);
        Task<bool> DeleteAsync(int id);
    }
}
