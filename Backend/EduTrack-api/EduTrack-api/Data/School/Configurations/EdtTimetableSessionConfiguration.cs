using EduTrack_api.Entities.School;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EduTrack_api.Data.School.Configurations;

public sealed class EdtTimetableSessionConfiguration : IEntityTypeConfiguration<EdtTimetableSession>
{
    public void Configure(EntityTypeBuilder<EdtTimetableSession> builder)
    {
        builder.ToTable("edt_timetable_sessions");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Room).HasMaxLength(80).IsRequired();
        builder.HasIndex(x => x.ClassId);
        builder.HasIndex(x => x.TeacherId);
        builder.HasIndex(x => x.Day);

        builder.HasOne(x => x.Class)
            .WithMany(c => c.Sessions)
            .HasForeignKey(x => x.ClassId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.Subject)
            .WithMany(s => s.Sessions)
            .HasForeignKey(x => x.SubjectId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.Teacher)
            .WithMany(u => u.TimetableSessions)
            .HasForeignKey(x => x.TeacherId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
