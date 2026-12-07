namespace EduTrack_api.Dtos.School;

public record LoginRequest(string Email, string Password);

public record AuthUserDto(
    string Id,
    string Name,
    string Email,
    string Role,
    bool Active,
    string? ClassId,
    string? ChildId);

public record LoginResponse(AuthUserDto User, string AccessToken, string RefreshToken);

public record RefreshRequest(string RefreshToken);

public record RefreshResponse(string AccessToken, string RefreshToken);
