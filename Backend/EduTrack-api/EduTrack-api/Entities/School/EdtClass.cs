namespace EduTrack_api.Entities.School;

public class EdtClass
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string Name { get; set; } = string.Empty;

    public string Filiere { get; set; } = string.Empty;

    public ICollection<EdtUser> Students { get; set; } = new List<EdtUser>();

    public ICollection<EdtTimetableSession> Sessions { get; set; } = new List<EdtTimetableSession>();

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
