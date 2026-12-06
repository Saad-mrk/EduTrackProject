using EduTrack_api.Entities.School;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EduTrack_api.Data.School.Configurations;

public sealed class EdtNotificationConfiguration : IEntityTypeConfiguration<EdtNotification>
{
    public void Configure(EntityTypeBuilder<EdtNotification> builder)
    {
        builder.ToTable("edt_notifications");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Title).HasMaxLength(300).IsRequired();
        builder.HasIndex(x => new { x.UserId, x.Date });

        builder.HasOne(x => x.User)
            .WithMany(u => u.Notifications)
            .HasForeignKey(x => x.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
