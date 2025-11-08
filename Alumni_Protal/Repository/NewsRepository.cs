using AlumniPortal.Interface;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace AlumniPortal.Repository
{
    public class NewsRepository : INewsRepository
    {
        private readonly Context _context;

        public NewsRepository(Context context)
        {
            _context = context;
        }

        public async Task<IEnumerable<News>> GetAllAsync()
        {
            return await _context.News
                .OrderByDescending(n => n.PublishedAt)
                .ToListAsync();
        }

        public async Task<News?> GetByIdAsync(int id)
        {
            return await _context.News.FindAsync(id);
        }

        public async Task<IEnumerable<News>> SearchAsync(string keyword)
        {
            if (string.IsNullOrWhiteSpace(keyword))
                return await GetAllAsync();

            return await _context.News
                .Where(n => n.Title.Contains(keyword) || n.Content.Contains(keyword))
                .OrderByDescending(n => n.PublishedAt)
                .ToListAsync();
        }

        public async Task<IEnumerable<News>> FilterByDateRangeAsync(DateTime startDate, DateTime endDate)
        {
            return await _context.News
                .Where(n => n.PublishedAt >= startDate && n.PublishedAt <= endDate)
                .OrderByDescending(n => n.PublishedAt)
                .ToListAsync();
        }

        public async Task<News> AddAsync(News news)
        {
            _context.News.Add(news);
            await _context.SaveChangesAsync();
            return news;
        }

        public async Task<News> UpdateAsync(News news)
        {
            _context.News.Update(news);
            await _context.SaveChangesAsync();
            return news;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var existing = await _context.News.FindAsync(id);
            if (existing == null)
                return false;

            _context.News.Remove(existing);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
