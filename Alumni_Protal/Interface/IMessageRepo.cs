using AlumniPortal.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Interfaces
{
    public interface IMessageRepository
    {
        Task<Message> SendMessageAsync(Message message);
        Task<IEnumerable<Message>> GetConversationAsync(Guid userId1, Guid userId2);
        Task<IEnumerable<Message>> GetMessagesForUserAsync(Guid userId);
        Task<bool> MarkAsReadAsync(Guid messageId);
        Task<bool> DeleteMessageAsync(Guid messageId);
        Task<Message?> GetMessageByIdAsync(Guid id);
    }
}
