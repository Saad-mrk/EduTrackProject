using EduTrack_api.Entities.School;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EduTrack_api.Data.School.Configurations;

public sealed class EdtSettingConfiguration : IEntityTypeConfiguration<EdtSetting>
{
    public void Configure(EntityTypeBuilder<EdtSetting> builder)
    {
        builder.ToTable("edt_settings");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Threshold).HasDefaultValue(5);
    }
}
