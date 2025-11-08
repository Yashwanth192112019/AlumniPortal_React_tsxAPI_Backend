using AlumniPortal.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Interface
{
    public interface IConnectionRepository
    {
        Task<Connection?> GetByIdAsync(Guid id);
        Task<IEnumerable<Connection?>> Getallconnections();
        Task<Connection?> GetExistingConnectionAsync(Guid requesterId, Guid receiverId);
        Task<IEnumerable<Connection>> GetConnectionsForUserAsync(Guid userId);
        Task<IEnumerable<Connection>> GetPendingRequestsAsync(Guid receiverId);
        Task<Connection> AddAsync(Connection connection);
        Task<Connection?> UpdateAsync(Connection connection);
        Task<bool> DeleteAsync(Guid id);
    }
}
