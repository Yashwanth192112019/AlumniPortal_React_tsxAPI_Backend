using AlumniPortal.Interface;
using AlumniPortal.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Services
{
    public class EducationService
    {
        private readonly IEducationRepository _educationRepository;

        public EducationService(IEducationRepository educationRepository)
        {
            _educationRepository = educationRepository;
        }

        public async Task<IEnumerable<Education>> GetEducationsByProfileAsync(Guid profileId)
        {
            return await _educationRepository.GetByProfileIdAsync(profileId);
        }

        public async Task<Education?> GetEducationByIdAsync(int id)
        {
            return await _educationRepository.GetByIdAsync(id);
        }

        public async Task<Education> AddEducationAsync(Education education)
        {
            return await _educationRepository.AddAsync(education);
        }

        public async Task<Education?> UpdateEducationAsync(int id, Education updated)
        {
            var existing = await _educationRepository.GetByIdAsync(id);
            if (existing == null)
                return null;

            existing.Institution = updated.Institution ?? existing.Institution;
            existing.Degree = updated.Degree ?? existing.Degree;
            existing.StartYear = updated.StartYear;
            existing.EndYear = updated.EndYear;

            return await _educationRepository.UpdateAsync(existing);
        }

        public async Task<bool> DeleteEducationAsync(int id)
        {
            return await _educationRepository.DeleteAsync(id);
        }
    }
}
