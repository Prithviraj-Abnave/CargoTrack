using Microsoft.EntityFrameworkCore;
using CargoTrack.Api.Models;

namespace CargoTrack.Api.Data;

/// <summary>
/// Entity Framework database context for CargoTrack.
/// Uses SQLite for lightweight, file-based persistence.
/// </summary>
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Shipment> Shipments => Set<Shipment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Seed the database with sample shipments
        modelBuilder.Entity<Shipment>().HasData(SeedData.GetSampleShipments());
    }
}
