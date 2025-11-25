using AlumniPortal.Interface;
using AlumniPortal.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Services
{
    public class ConnectionService
    {
        private readonly IConnectionRepository _repo;

        public ConnectionService(IConnectionRepository repo)
        {
            _repo = repo;
        }

       

        public async Task<Connection?> GetByIdAsync(Guid id)
        {
            return await _repo.GetByIdAsync(id);
        }


        public async Task<IEnumerable<Connection?>> GetallConnections()
            => await _repo.Getallconnections();

        public async Task<IEnumerable<Connection>> GetConnectionsForUserAsync(Guid userId)
     => await _repo.GetConnectionsForUserAsync(userId);

        public async Task<IEnumerable<Connection>> GetPendingRequestsForReceiverAsync(Guid userId)
            => await _repo.GetPendingRequestsForReceiverAsync(userId);

        public async Task<IEnumerable<Connection>> GetPendingRequestsForSenderAsync(Guid userId)
            => await _repo.GetPendingRequestsForSenderAsync(userId);


        public async Task<Connection?> GetExistingConnectionAsync(Guid requesterId, Guid receiverId)
            => await _repo.GetExistingConnectionAsync(requesterId, receiverId);

        public async Task<Connection?> SendRequestAsync(Guid requesterId, Guid receiverId)
        {
            // prevent self-request or duplicate
            if (requesterId == receiverId) return null;

            var existing = await _repo.GetExistingConnectionAsync(requesterId, receiverId);
            if (existing != null) return null;



            var newConn = new Connection
            {
                Id = Guid.NewGuid(),
                RequesterId = requesterId,
                ReceiverId = receiverId,
                Status = "Pending",
                RequestedAt = DateTime.UtcNow
            };

            return await _repo.AddAsync(newConn);
        }

        public async Task<Connection?> RespondToRequestAsync(Guid connectionId, bool accept)
        {
            var connection = await _repo.GetByIdAsync(connectionId);
            if (connection == null) return null;

            connection.Status = accept ? "Accepted" : "Rejected";
            connection.RespondedAt = DateTime.UtcNow;
            return await _repo.UpdateAsync(connection);
        }

        public async Task<bool> RemoveConnectionAsync(Guid connectionId)
            => await _repo.DeleteAsync(connectionId);
    }
}
