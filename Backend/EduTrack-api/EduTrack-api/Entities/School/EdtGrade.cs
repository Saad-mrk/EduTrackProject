namespace EduTrack_api.Entities.School;

public class EdtGrade
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid StudentId { get; set; }

    public EdtUser? Student { get; set; }

    public Guid SubjectId { get; set; }

    public EdtSubject? Subject { get; set; }

    /// <summary>Exact frontend values: DS, TP, Examen.</summary>
    public string Type { get; set; } = string.Empty;

    public decimal Value { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
