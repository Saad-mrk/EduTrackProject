using EduTrack_api.Entities.School;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EduTrack_api.Data.School.Configurations;

public sealed class EdtClassConfiguration : IEntityTypeConfiguration<EdtClass>
{
    public void Configure(EntityTypeBuilder<EdtClass> builder)
    {
        builder.ToTable("edt_classes");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Name).HasMaxLength(120).IsRequired();
        builder.Property(x => x.Filiere).HasMaxLength(120).IsRequired();
        builder.HasIndex(x => x.Name);
    }
}
