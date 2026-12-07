using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace EduTrack_api.Data.School;

public sealed class EduTrackDesignTimeDbContextFactory : IDesignTimeDbContextFactory<EduTrackDbContext>
{
    public EduTrackDbContext CreateDbContext(string[] args)
    {
        var basePath = Directory.GetCurrentDirectory();
        var configuration = new ConfigurationBuilder()
            .SetBasePath(basePath)
            .AddJsonFile("appsettings.json", optional: true)
            .AddJsonFile("appsettings.Development.json", optional: true)
            .AddEnvironmentVariables()
            .Build();

        var connectionString =
            configuration.GetConnectionString("EduTrack")
            ?? configuration.GetConnectionString("DefaultConnection")
            ?? "Host=localhost;Port=5432;Database=edutrack;Username=postgres;Password=postgres";

        var optionsBuilder = new DbContextOptionsBuilder<EduTrackDbContext>();
        optionsBuilder.UseNpgsql(connectionString, npgsql =>
            npgsql.MigrationsAssembly(typeof(EduTrackDbContext).Assembly.FullName)
                .MigrationsHistoryTable("__EFMigrationsHistory", "edutrack"));

        return new EduTrackDbContext(optionsBuilder.Options);
    }
}
