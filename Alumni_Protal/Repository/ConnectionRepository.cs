using AlumniPortal.Interface;
using AlumniPortal.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace AlumniPortal.Repository
{
    public class ConnectionRepository : IConnectionRepository
    {
        private readonly Context _context;

        public ConnectionRepository(Context context)
        {
            _context = context;
        }

        public async Task<Connection?> GetByIdAsync(Guid id)
        {
            return await _context.Connections
                .Include(c => c.Requester)
                .Include(c => c.Receiver)
                .FirstOrDefaultAsync(c => c.Id == id);
        }

        public async Task<IEnumerable<Connection?>> Getallconnections()
        {
            return await _context.Connections.ToListAsync();
        }

        public async Task<Connection?> GetExistingConnectionAsync(Guid requesterId, Guid receiverId)
        {
            return await _context.Connections
                .FirstOrDefaultAsync(c =>
                    (c.RequesterId == requesterId && c.ReceiverId == receiverId) ||
                    (c.RequesterId == receiverId && c.ReceiverId == requesterId));
        }

        public async Task<IEnumerable<Connection>> GetConnectionsForUserAsync(Guid userId)
        {
            // ✅ Return accepted connections for both sides
            return await _context.Connections
                .Where(c => (c.RequesterId == userId || c.ReceiverId == userId) && c.Status == "Accepted")
                .Include(c => c.Requester)
                .Include(c => c.Receiver)
                .ToListAsync();
        }

        public async Task<IEnumerable<Connection>> GetPendingRequestsForReceiverAsync(Guid receiverId)
        {
            // ✅ Return pending requests that current user has to approve
            return await _context.Connections
                .Where(c => c.ReceiverId == receiverId && c.Status == "Pending")
                .Include(c => c.Requester)
                .ToListAsync();
        }

        public async Task<IEnumerable<Connection>> GetPendingRequestsForSenderAsync(Guid senderId)
        {
            // ✅ Return pending requests that current user has sent
            return await _context.Connections
                .Where(c => c.RequesterId == senderId && c.Status == "Pending")
                .Include(c => c.Receiver)
                .ToListAsync();
        }


        public async Task<Connection> AddAsync(Connection connection)
        {
            _context.Connections.Add(connection);
            await _context.SaveChangesAsync();
            return connection;
        }

        public async Task<Connection?> UpdateAsync(Connection connection)
        {
            var existing = await _context.Connections.FindAsync(connection.Id);
            if (existing == null) return null;

            existing.Status = connection.Status;
            existing.RespondedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return existing;
        }

        public async Task<bool> DeleteAsync(Guid id)
        {
            var existing = await _context.Connections.FindAsync(id);
            if (existing == null) return false;

            _context.Connections.Remove(existing);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
