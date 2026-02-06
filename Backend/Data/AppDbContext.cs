using Microsoft.EntityFrameworkCore; 
using TaskManager.API.Models;       

namespace TaskManager.API.Data 
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<WorkTask> Tasks { get; set; }

        public DbSet<User> Users { get; set; }
    }
}