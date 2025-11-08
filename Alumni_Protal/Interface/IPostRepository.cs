using AlumniPortal.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Interface
{
    public interface IPostRepository
    {
        Task<IEnumerable<Post>> GetAllAsync();
        Task<Post?> GetByIdAsync(Guid id);
        Task<IEnumerable<Post>> GetByUserIdAsync(Guid userId);
        Task<IEnumerable<Post>> SearchAsync(string keyword);
        Task<Post> AddAsync(Post post);
        Task<Post> UpdateAsync(Post post);
        Task<bool> DeleteAsync(Guid id);

        Task<bool> PostExistsAsync(Guid postId);

        Task<Guid?> GetPostOwnerIdAsync(Guid postId);

    }
}
