using EduTrack_api.Entities.School;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EduTrack_api.Data.School.Configurations;

public sealed class EdtSubjectConfiguration : IEntityTypeConfiguration<EdtSubject>
{
    public void Configure(EntityTypeBuilder<EdtSubject> builder)
    {
        builder.ToTable("edt_subjects");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
        builder.Property(x => x.Coef).HasColumnType("numeric(6,2)");
        builder.Property(x => x.Semester).IsRequired();
        builder.HasIndex(x => x.TeacherId);
        builder.HasIndex(x => x.Semester);

        builder.HasOne(x => x.Teacher)
            .WithMany(u => u.TaughtSubjects)
            .HasForeignKey(x => x.TeacherId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
