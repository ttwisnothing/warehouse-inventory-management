using Microsoft.EntityFrameworkCore;
using warehouse_server.Models;

namespace warehouse_server.Data
{
    public class DbDevContext : DbContext
    {
        public DbDevContext(DbContextOptions<DbDevContext> options) : base(options)
        {

        }

        public DbSet<Export> Exports { get; set; }
    }
}
