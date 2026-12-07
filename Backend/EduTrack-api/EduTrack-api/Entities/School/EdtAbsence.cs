namespace EduTrack_api.Entities.School;

public class EdtAbsence
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid StudentId { get; set; }

    public EdtUser? Student { get; set; }

    public Guid SubjectId { get; set; }

    public EdtSubject? Subject { get; set; }

    public DateOnly Date { get; set; }

    public EdtAbsenceKind Kind { get; set; }

    public EdtAbsenceStatus Status { get; set; } = EdtAbsenceStatus.NonJustifiee;

    public string? Reason { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
