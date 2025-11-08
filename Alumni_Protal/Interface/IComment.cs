using AlumniPortal.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Interface
{
    public interface ICommentRepository
    {
        Task<IEnumerable<Comment>> GetByPostIdAsync(Guid postId);
        Task<Comment?> GetByIdAsync(Guid id);
        Task<Comment> AddAsync(Comment comment);
        Task<Comment?> UpdateAsync(Comment comment);
        Task<bool> DeleteAsync(Guid id);

        Task<bool> PostExistsAsync(Guid postId);

    }
}
