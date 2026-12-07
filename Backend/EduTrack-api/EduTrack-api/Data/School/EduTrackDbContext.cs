using EduTrack_api.Entities.School;
using Microsoft.EntityFrameworkCore;

namespace EduTrack_api.Data.School;

public class EduTrackDbContext : DbContext
{
    public EduTrackDbContext(DbContextOptions<EduTrackDbContext> options)
        : base(options)
    {
    }

    public DbSet<EdtUser> Users => Set<EdtUser>();
    public DbSet<EdtClass> Classes => Set<EdtClass>();
    public DbSet<EdtSubject> Subjects => Set<EdtSubject>();
    public DbSet<EdtGrade> Grades => Set<EdtGrade>();
    public DbSet<EdtAbsence> Absences => Set<EdtAbsence>();
    public DbSet<EdtNotification> Notifications => Set<EdtNotification>();
    public DbSet<EdtTimetableSession> TimetableSessions => Set<EdtTimetableSession>();
    public DbSet<EdtSetting> Settings => Set<EdtSetting>();
    public DbSet<EdtRefreshToken> RefreshTokens => Set<EdtRefreshToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("edutrack");
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(EduTrackDbContext).Assembly, t =>
            t.Namespace != null && t.Namespace.StartsWith("EduTrack_api.Data.School.Configurations"));
        base.OnModelCreating(modelBuilder);
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        foreach (var entry in ChangeTracker.Entries())
        {
            if (entry.State == EntityState.Added)
            {
                if (entry.Properties.Any(p => p.Metadata.Name == "CreatedAt"))
                    entry.Property("CreatedAt").CurrentValue ??= now;
                if (entry.Properties.Any(p => p.Metadata.Name == "UpdatedAt"))
                    entry.Property("UpdatedAt").CurrentValue = now;
                if (entry.Properties.Any(p => p.Metadata.Name == "CreatedAtUtc"))
                    entry.Property("CreatedAtUtc").CurrentValue ??= now;
            }
            else if (entry.State == EntityState.Modified)
            {
                if (entry.Properties.Any(p => p.Metadata.Name == "UpdatedAt"))
                    entry.Property("UpdatedAt").CurrentValue = now;
            }
        }

        return base.SaveChangesAsync(cancellationToken);
    }
}
