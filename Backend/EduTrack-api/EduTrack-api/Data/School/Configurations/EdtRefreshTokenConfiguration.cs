using EduTrack_api.Entities.School;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EduTrack_api.Data.School.Configurations;

public sealed class EdtRefreshTokenConfiguration : IEntityTypeConfiguration<EdtRefreshToken>
{
    public void Configure(EntityTypeBuilder<EdtRefreshToken> builder)
    {
        builder.ToTable("edt_refresh_tokens");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.TokenHash).HasMaxLength(512).IsRequired();
        builder.HasIndex(x => x.TokenHash).IsUnique();
        builder.HasIndex(x => x.UserId);

        builder.HasOne(x => x.User)
            .WithMany(u => u.RefreshTokens)
            .HasForeignKey(x => x.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
