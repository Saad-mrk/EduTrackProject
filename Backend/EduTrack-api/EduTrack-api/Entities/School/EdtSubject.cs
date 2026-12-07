namespace EduTrack_api.Entities.School;

public class EdtSubject
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string Name { get; set; } = string.Empty;

    public decimal Coef { get; set; }

    public int Semester { get; set; }

    public Guid TeacherId { get; set; }

    public EdtUser? Teacher { get; set; }

    public ICollection<EdtGrade> Grades { get; set; } = new List<EdtGrade>();

    public ICollection<EdtAbsence> Absences { get; set; } = new List<EdtAbsence>();

    public ICollection<EdtTimetableSession> Sessions { get; set; } = new List<EdtTimetableSession>();

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
