using EduTrack_api.Entities.School;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EduTrack_api.Data.School.Configurations;

public sealed class EdtUserConfiguration : IEntityTypeConfiguration<EdtUser>
{
    public void Configure(EntityTypeBuilder<EdtUser> builder)
    {
        builder.ToTable("edt_users");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
        builder.Property(x => x.Email).HasMaxLength(320).IsRequired();
        builder.HasIndex(x => x.Email).IsUnique();
        builder.Property(x => x.PasswordHash).IsRequired();
        builder.Property(x => x.Role).HasConversion<string>().HasMaxLength(20).IsRequired();
        builder.Property(x => x.IsActive).HasDefaultValue(true);

        builder.HasOne(x => x.Class)
            .WithMany(c => c.Students)
            .HasForeignKey(x => x.ClassId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(x => x.Child)
            .WithMany(p => p.Children)
            .HasForeignKey(x => x.ChildId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasIndex(x => x.ClassId);
        builder.HasIndex(x => x.ChildId);
    }
}
