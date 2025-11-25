using AlumniPortal.Interface;
using AlumniPortal.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace AlumniPortal.Repository
{
    public class PostRepository : IPostRepository
    {
        private readonly Context _context;

        public PostRepository(Context context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Post>> GetAllAsync()
        {
            var posts = await _context.Posts
                .Include(p => p.User)
                .Include(p => p.Comments)
                .Include(p => p.Likes)
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();
            
            foreach (var post in posts)
            {
                if (post.User != null)
                {
                    post.User.PasswordHash = null;
                }
            }
            return posts;
        }

        public async Task<Post?> GetByIdAsync(Guid id)
        {
            var post = await _context.Posts
                .Include(p => p.User)
                .Include(p => p.Comments)
                .Include(p => p.Likes)
                .FirstOrDefaultAsync(p => p.Id == id);
            
            if (post?.User != null)
            {
                post.User.PasswordHash = null;
            }
            return post;
        }

        public async Task<IEnumerable<Post>> GetByUserIdAsync(Guid userId)
        {
            var posts = await _context.Posts
                .Where(p => p.UserId == userId)
                .Include(p => p.User)
                .Include(p => p.Comments)
                .Include(p => p.Likes)
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();
            
            foreach (var post in posts)
            {
                if (post.User != null)
                {
                    post.User.PasswordHash = null;
                }
            }
            return posts;
        }

        public async Task<IEnumerable<Post>> SearchAsync(string keyword)
        {
            if (string.IsNullOrWhiteSpace(keyword))
                return await GetAllAsync();

            return await _context.Posts
                .Where(p => p.Caption.Contains(keyword))
                .Include(p => p.User)
                .Include(p => p.Comments)
                .Include(p => p.Likes)
                .ToListAsync();
        }

        public async Task<Post> AddAsync(Post post)
        {
            _context.Posts.Add(post);
            await _context.SaveChangesAsync();
            return post;
        }

        public async Task<Post> UpdateAsync(Post post)
        {
            var existingPost = await _context.Posts
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.Id == post.Id);
            
            if (existingPost == null)
                throw new InvalidOperationException("Post not found");

            if (!string.IsNullOrEmpty(post.Caption) && !string.IsNullOrEmpty(post.ImageUrl))
            {
                await _context.Database.ExecuteSqlInterpolatedAsync(
                    $"UPDATE Posts SET Caption = {post.Caption}, ImageUrl = {post.ImageUrl} WHERE Id = {post.Id}");
            }
            else if (!string.IsNullOrEmpty(post.Caption))
            {
                await _context.Database.ExecuteSqlInterpolatedAsync(
                    $"UPDATE Posts SET Caption = {post.Caption} WHERE Id = {post.Id}");
            }
            else if (!string.IsNullOrEmpty(post.ImageUrl))
            {
                await _context.Database.ExecuteSqlInterpolatedAsync(
                    $"UPDATE Posts SET ImageUrl = {post.ImageUrl} WHERE Id = {post.Id}");
            }
            
            var updatedPost = await _context.Posts
                .Include(p => p.User)
                .FirstOrDefaultAsync(p => p.Id == post.Id);
            
            if (updatedPost?.User != null)
            {
                updatedPost.User.PasswordHash = null;
            }
            
            return updatedPost;
        }

        public async Task<bool> DeleteAsync(Guid id)
        {
            var post = await _context.Posts.FindAsync(id);
            if (post == null)
                return false;

            _context.Posts.Remove(post);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> PostExistsAsync(Guid postId)
        {
            return await _context.Posts.AnyAsync(p => p.Id == postId);
        }

        public async Task<Guid?> GetPostOwnerIdAsync(Guid postId)
        {
            var post = await _context.Posts.FirstOrDefaultAsync(p => p.Id == postId);
            return post?.UserId;
        }


    }
}
