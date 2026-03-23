using warehouse_server.Models;
using Microsoft.EntityFrameworkCore;

namespace warehouse_server.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {

        }

        public DbSet<CoItem> CoItems { get; set; }
        public DbSet<Co> CoMaster { get; set; }
        public DbSet<CustomerAddress> CustomerAddresses { get; set; }
    }
}
