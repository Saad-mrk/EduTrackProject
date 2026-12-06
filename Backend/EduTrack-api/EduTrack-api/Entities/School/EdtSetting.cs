namespace EduTrack_api.Entities.School;

public class EdtSetting
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public int Threshold { get; set; } = 5;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
