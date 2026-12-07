using System.Text.Json.Serialization;

namespace EduTrack_api.Dtos.School;

public record ClassDto(string Id, string Name, string Filiere);
public record SubjectDto(string Id, string Name, decimal Coef, int Semester, string TeacherId);
public record CreateSubjectRequest(string Name, decimal Coef, int Semester, string TeacherId);
public record GradeDto(string Id, string StudentId, string SubjectId, string Type, decimal Value);
public record BulkGradesRequest(string ClassId, string SubjectId, string Type, Dictionary<string, decimal?> Values);
public record AbsenceDto(string Id, string StudentId, string SubjectId, string Date, string Kind, string Status, string? Reason);
public record RecordAttendanceRequest(string ClassId, string SubjectId, string Date, Dictionary<string, string> Marks);
public record DecisionRequest(bool Approved);
public record JustificationRequest(string Reason);
public record NotificationDto(string Id, string UserId, string Title, string Date, bool Read);
public record PatchNotificationRequest(bool? Read);
public record SessionDto(string Id, string ClassId, string SubjectId, string TeacherId, int Day, int Slot, string Room);
public record SettingsDto(int Threshold);
public record AnalyticsAbsencesDto(List<AbsenceDto> Absences, List<ClassDto> Classes, List<SubjectDto> Subjects, List<AuthUserDto> Users);
public record CreateUserRequest(string Name, string Email, string Role, string? ClassId);
public record UpdateUserRequest(string? Name, string? Email, string? Role, bool? Active, string? ClassId);
public record UserDto(string Id, string Name, string Email, string Role, bool Active, string? ClassId);
