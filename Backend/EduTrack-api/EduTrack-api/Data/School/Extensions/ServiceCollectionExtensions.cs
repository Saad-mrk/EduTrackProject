using EduTrack_api.Data.School;
using Microsoft.EntityFrameworkCore;

namespace EduTrack_api.Data.School.Extensions;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddEduTrackDataAccess(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString =
            configuration.GetConnectionString("EduTrack")
            ?? configuration.GetConnectionString("DefaultConnection");

        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException(
                "Missing database connection string. Set ConnectionStrings:EduTrack or ConnectionStrings:DefaultConnection.");
        }

        services.AddDbContext<EduTrackDbContext>(options =>
        {
            options.UseNpgsql(connectionString, npgsql =>
            {
                npgsql.MigrationsAssembly(typeof(EduTrackDbContext).Assembly.FullName);
                npgsql.MigrationsHistoryTable("__EFMigrationsHistory", "edutrack");
                npgsql.EnableRetryOnFailure(3);
            });
        });

        return services;
    }
}
