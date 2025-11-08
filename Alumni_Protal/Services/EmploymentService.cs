using AlumniPortal.Interfaces;
using AlumniPortal.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Services
{
    public class EmploymentService
    {
        private readonly IEmploymentRepository _repo;

        public EmploymentService(IEmploymentRepository repo)
        {
            _repo = repo;
        }

        public async Task<IEnumerable<Employment>> GetByAlumniIdAsync(Guid alumniProfileId)
            => await _repo.GetByAlumniIdAsync(alumniProfileId);

        public async Task<Employment> GetByIdAsync(int id)
            => await _repo.GetByIdAsync(id);

        public async Task<bool> AddEmploymentAsync(Employment employment)
            => await _repo.AddAsync(employment);

        public async Task<bool> UpdateEmploymentAsync(Employment employment)
            => await _repo.UpdateAsync(employment);

        public async Task<bool> DeleteEmploymentAsync(int id)
            => await _repo.DeleteAsync(id);
    }
}
