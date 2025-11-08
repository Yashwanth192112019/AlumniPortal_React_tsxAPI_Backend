using AlumniPortal.Interface;
using AlumniPortal.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Services
{
    public class CommentService 
    {
        private readonly ICommentRepository _repo;

        public CommentService(ICommentRepository repo)
        {
            _repo = repo;
        }

        public async Task<IEnumerable<Comment>> GetCommentsByPostAsync(Guid postId)
            => await _repo.GetByPostIdAsync(postId);

        public async Task<Comment?> GetCommentByIdAsync(Guid id)
            => await _repo.GetByIdAsync(id);

        public async Task<Comment> AddCommentAsync(Comment comment)
        {
            comment.Id = Guid.NewGuid();
            comment.CreatedAt = DateTime.UtcNow;
            return await _repo.AddAsync(comment);
        }

        public async Task<Comment?> UpdateCommentAsync(Guid id, Comment updated)
        {
            var existing = await _repo.GetByIdAsync(id);
            if (existing == null) return null;

            // Only content can be updated here
            existing.Content = updated.Content ?? existing.Content;
            return await _repo.UpdateAsync(existing);
        }

        public async Task<bool> DeleteCommentAsync(Guid id)
            => await _repo.DeleteAsync(id);

        public async Task<bool> PostExistsAsync(Guid postId)
        {
            return await _repo.PostExistsAsync(postId);
        }


    }

}
