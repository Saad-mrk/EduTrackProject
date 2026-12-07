namespace EduTrack_api.Entities.School;

public class EdtUser
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string Name { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string PasswordHash { get; set; } = string.Empty;

    public EdtRole Role { get; set; }

    public bool IsActive { get; set; } = true;

    public Guid? ClassId { get; set; }

    public EdtClass? Class { get; set; }

    public Guid? ChildId { get; set; }

    public EdtUser? Child { get; set; }

    public ICollection<EdtUser> Children { get; set; } = new List<EdtUser>();

    public ICollection<EdtSubject> TaughtSubjects { get; set; } = new List<EdtSubject>();

    public ICollection<EdtGrade> Grades { get; set; } = new List<EdtGrade>();

    public ICollection<EdtAbsence> Absences { get; set; } = new List<EdtAbsence>();

    public ICollection<EdtNotification> Notifications { get; set; } = new List<EdtNotification>();

    public ICollection<EdtTimetableSession> TimetableSessions { get; set; } = new List<EdtTimetableSession>();

    public ICollection<EdtRefreshToken> RefreshTokens { get; set; } = new List<EdtRefreshToken>();

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
