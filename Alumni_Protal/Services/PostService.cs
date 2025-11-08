using AlumniPortal.Interface;
using AlumniPortal.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Services
{
    public class PostService
    {
        private readonly IPostRepository _postRepository;

        public PostService(IPostRepository postRepository)
        {
            _postRepository = postRepository;
        }

        public async Task<IEnumerable<Post>> GetAllPostsAsync() => await _postRepository.GetAllAsync();

        public async Task<Post?> GetPostByIdAsync(Guid id) => await _postRepository.GetByIdAsync(id);

        public async Task<IEnumerable<Post>> GetPostsByUserAsync(Guid userId) => await _postRepository.GetByUserIdAsync(userId);

        public async Task<IEnumerable<Post>> SearchPostsAsync(string keyword) => await _postRepository.SearchAsync(keyword);

        public async Task<Post> AddPostAsync(Post post)
        {
            post.Id = Guid.NewGuid();
            post.CreatedAt = DateTime.UtcNow;
            return await _postRepository.AddAsync(post);
        }

        public async Task<Post?> UpdatePostAsync(Guid id, Post updatedPost)
        {
            var existingPost = await _postRepository.GetByIdAsync(id);
            if (existingPost == null)
                return null;

            existingPost.Caption = updatedPost.Caption ?? existingPost.Caption;
            existingPost.ImageUrl = updatedPost.ImageUrl ?? existingPost.ImageUrl;
            existingPost.CreatedAt = existingPost.CreatedAt; // preserve creation date

            return await _postRepository.UpdateAsync(existingPost);
        }

        public async Task<bool> DeletePostAsync(Guid id) => await _postRepository.DeleteAsync(id);

        public async Task<bool> PostExistsAsync(Guid postId)
        {
            return await _postRepository.PostExistsAsync(postId);
        }

        public async Task<Guid?> GetPostOwnerIdAsync(Guid postId)
        {
            return await _postRepository.GetPostOwnerIdAsync(postId);
        }

    }
}
