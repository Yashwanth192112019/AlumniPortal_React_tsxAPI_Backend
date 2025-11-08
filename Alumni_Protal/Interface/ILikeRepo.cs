using AlumniPortal.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Interfaces
{
    public interface ILikeRepository
    {
        Task<Like> AddLikeAsync(Guid postId, Guid userId);
        Task<bool> RemoveLikeAsync(Guid postId, Guid userId);
        Task<bool> IsLikedAsync(Guid postId, Guid userId);
        Task<int> GetLikesCountAsync(Guid postId);
        Task<IEnumerable<Like>> GetLikesByPostAsync(Guid postId);



    }
}
