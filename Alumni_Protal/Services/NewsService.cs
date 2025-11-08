using AlumniPortal.Interface;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AlumniPortal.Services
{
    public class NewsService
    {
        private readonly INewsRepository _newsRepository;

        public NewsService(INewsRepository newsRepository)
        {
            _newsRepository = newsRepository;
        }

        public async Task<IEnumerable<News>> GetAllNewsAsync() => await _newsRepository.GetAllAsync();

        public async Task<News?> GetNewsByIdAsync(int id) => await _newsRepository.GetByIdAsync(id);

        public async Task<IEnumerable<News>> SearchNewsAsync(string keyword) => await _newsRepository.SearchAsync(keyword);

        public async Task<IEnumerable<News>> FilterNewsByDateAsync(DateTime start, DateTime end) => await _newsRepository.FilterByDateRangeAsync(start, end);

        public async Task<News> AddNewsAsync(News news)
        {
            news.PublishedAt = DateTime.UtcNow;
            return await _newsRepository.AddAsync(news);
        }

        public async Task<News?> UpdateNewsAsync(int id, News updated)
        {
            var existing = await _newsRepository.GetByIdAsync(id);
            if (existing == null)
                return null;

            existing.Title = updated.Title ?? existing.Title;
            existing.Content = updated.Content ?? existing.Content;
            existing.PublishedByUserId = updated.PublishedByUserId ?? existing.PublishedByUserId;
            existing.PublishedAt = DateTime.UtcNow;

            return await _newsRepository.UpdateAsync(existing);
        }

        public async Task<bool> DeleteNewsAsync(int id) => await _newsRepository.DeleteAsync(id);
    }
}
