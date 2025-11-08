using AlumniPortal.Interfaces;
using AlumniPortal.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Services
{
    public class MessageService
    {
        private readonly IMessageRepository _repo;
        private readonly Context _context;

        public MessageService(IMessageRepository repo, Context context)
        {
            _repo = repo;
            _context = context;
        }

        public async Task<Message> SendMessageAsync(Guid senderId, Guid receiverId, string content)
        {
            if (string.IsNullOrWhiteSpace(content))
                throw new ArgumentException("Message content cannot be empty.");

            // ✅ Check if connection exists and is accepted
            var areConnected = await _context.Connections.AnyAsync(c =>
                ((c.RequesterId == senderId && c.ReceiverId == receiverId) ||
                 (c.RequesterId == receiverId && c.ReceiverId == senderId)) &&
                c.Status == "Accepted");

            if (!areConnected)
                throw new UnauthorizedAccessException("You can only send messages to connected users.");


            // ✅ Proceed with message creation
            var message = new Message
            {
                Id = Guid.NewGuid(),
                SenderId = senderId,
                ReceiverId = receiverId,
                Content = content.Trim(),
                SentAt = DateTime.UtcNow,
                IsRead = false
            };

            return await _repo.SendMessageAsync(message);
        }



        public async Task<IEnumerable<Message>> GetConversationAsync(Guid userId1, Guid userId2)
        {
            return await _repo.GetConversationAsync(userId1, userId2);
        }

        public async Task<IEnumerable<Message>> GetMessagesForUserAsync(Guid userId)
        {
            return await _repo.GetMessagesForUserAsync(userId);
        }

        public async Task<bool> MarkAsReadAsync(Guid messageId)
        {
            return await _repo.MarkAsReadAsync(messageId);
        }

        public async Task<bool> DeleteMessageAsync(Guid messageId)
        {
            return await _repo.DeleteMessageAsync(messageId);
        }

        public async Task<Message?> GetMessageByIdAsync(Guid id)
        {
            return await _repo.GetMessageByIdAsync(id);
        }


    }
}
