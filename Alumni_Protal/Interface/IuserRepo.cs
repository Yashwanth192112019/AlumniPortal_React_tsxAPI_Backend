using AlumniPortal.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Interface
{
    public interface IUserRepository
    {
        Task<IEnumerable<User>> GetAllAsync();
        Task<User?> GetByIdAsync(Guid id);
        Task<IEnumerable<User>> SearchAsync(string keyword);
        Task<IEnumerable<User>> FilterAsync(int? roleId, bool? isActive, bool? isDeleted);
        Task AddAsync(User user);
        Task UpdateAsync(User user);
        Task SoftDeleteAsync(Guid id);
        Task SaveAsync();
    }
}
