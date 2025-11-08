using AlumniPortal.Interfaces;
using AlumniPortal.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace AlumniPortal.Repositories
{
    public class LikeRepository : ILikeRepository
    {
        private readonly Context _context;

        public LikeRepository(Context context)
        {
            _context = context;
        }

        
        public async Task<Like> AddLikeAsync(Guid postId, Guid userId)
        {
            var existingLike = await _context.Likes
                .FirstOrDefaultAsync(l => l.PostId == postId && l.UserId == userId);

            if (existingLike != null)
                throw new InvalidOperationException("You have already liked this post.");

            var like = new Like
            {
                Id = Guid.NewGuid(),
                PostId = postId,
                UserId = userId
            };

            _context.Likes.Add(like);
            await _context.SaveChangesAsync();
            return like;
        }


        public async Task<bool> RemoveLikeAsync(Guid postId, Guid userId)
        {
            var like = await _context.Likes
                .FirstOrDefaultAsync(l => l.PostId == postId && l.UserId == userId);

            if (like == null) return false;

            _context.Likes.Remove(like);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> IsLikedAsync(Guid postId, Guid userId)
        {
            return await _context.Likes
                .AnyAsync(l => l.PostId == postId && l.UserId == userId);
        }

        public async Task<int> GetLikesCountAsync(Guid postId)
        {
            return await _context.Likes
                .CountAsync(l => l.PostId == postId);
        }

        public async Task<IEnumerable<Like>> GetLikesByPostAsync(Guid postId)
        {
            return await _context.Likes
                .Include(l => l.User)
                .Where(l => l.PostId == postId)
                .ToListAsync();
        }
    }
}
