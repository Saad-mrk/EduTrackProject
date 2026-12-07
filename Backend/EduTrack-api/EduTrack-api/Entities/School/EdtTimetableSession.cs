namespace EduTrack_api.Entities.School;

public class EdtTimetableSession
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid ClassId { get; set; }

    public EdtClass? Class { get; set; }

    public Guid SubjectId { get; set; }

    public EdtSubject? Subject { get; set; }

    public Guid TeacherId { get; set; }

    public EdtUser? Teacher { get; set; }

    /// <summary>0..5 (Lundi..Samedi) per frontend DAYS.</summary>
    public int Day { get; set; }

    /// <summary>0..3 per frontend SLOTS.</summary>
    public int Slot { get; set; }

    public string Room { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
