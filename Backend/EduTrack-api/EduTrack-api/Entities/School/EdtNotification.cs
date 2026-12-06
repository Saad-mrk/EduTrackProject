namespace EduTrack_api.Entities.School;

public class EdtNotification
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid UserId { get; set; }

    public EdtUser? User { get; set; }

    public string Title { get; set; } = string.Empty;

    public DateTime Date { get; set; } = DateTime.UtcNow;

    public bool Read { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
