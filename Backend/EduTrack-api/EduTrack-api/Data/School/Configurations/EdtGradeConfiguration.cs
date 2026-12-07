using EduTrack_api.Entities.School;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EduTrack_api.Data.School.Configurations;

public sealed class EdtGradeConfiguration : IEntityTypeConfiguration<EdtGrade>
{
    public void Configure(EntityTypeBuilder<EdtGrade> builder)
    {
        builder.ToTable("edt_grades");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Type).HasMaxLength(20).IsRequired();
        builder.Property(x => x.Value).HasColumnType("numeric(5,2)");
        builder.HasIndex(x => new { x.StudentId, x.SubjectId, x.Type }).IsUnique();

        builder.HasOne(x => x.Student)
            .WithMany(u => u.Grades)
            .HasForeignKey(x => x.StudentId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.Subject)
            .WithMany(s => s.Grades)
            .HasForeignKey(x => x.SubjectId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
