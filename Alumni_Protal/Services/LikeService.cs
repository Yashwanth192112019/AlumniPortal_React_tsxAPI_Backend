using AlumniPortal.Interfaces;
using AlumniPortal.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Services
{
    public class LikeService
    {
        private readonly ILikeRepository _repo;

        public LikeService(ILikeRepository repo)
        {
            _repo = repo;
        }

        public async Task<Like> AddLikeAsync(Guid postId, Guid userId)
        {
            var alreadyLiked = await _repo.IsLikedAsync(postId, userId);
            if (alreadyLiked)
                throw new InvalidOperationException("User has already liked this post.");

            var like = new Like
            {
                Id = Guid.NewGuid(),
                PostId = postId,
                UserId = userId
            };

            return await _repo.AddLikeAsync(postId, userId);
        }

        public async Task<bool> RemoveLikeAsync(Guid postId, Guid userId)
        {
            return await _repo.RemoveLikeAsync(postId, userId);
        }

        public async Task<int> GetLikesCountAsync(Guid postId)
        {
            return await _repo.GetLikesCountAsync(postId);
        }

        public async Task<IEnumerable<Like>> GetLikesByPostAsync(Guid postId)
        {
            return await _repo.GetLikesByPostAsync(postId);
        }
    }
}
