using System.Security.Claims;
using EduTrack_api.Auth;
using EduTrack_api.Data.School;
using EduTrack_api.Dtos.School;
using EduTrack_api.Entities.School;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EduTrack_api.Controllers.School;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly EduTrackDbContext _db;
    private readonly TokenService _tokens;
    private readonly PasswordHasher<EdtUser> _hasher = new();

    public AuthController(EduTrackDbContext db, TokenService tokens)
    {
        _db = db;
        _tokens = tokens;
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest req)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == req.Email.ToLower());
        if (user == null || !user.IsActive)
            return Unauthorized(new { message = "Invalid credentials." });

        var result = _hasher.VerifyHashedPassword(user, user.PasswordHash, req.Password);
        if (result == PasswordVerificationResult.Failed)
            return Unauthorized(new { message = "Invalid credentials." });

        var access = _tokens.CreateAccessToken(user);
        var (refreshRaw, _) = await _tokens.CreateRefreshTokenAsync(user.Id, HttpContext.Connection.RemoteIpAddress?.ToString());

        return Ok(new LoginResponse(ToDto(user), access, refreshRaw));
    }

    [HttpPost("refresh")]
    [AllowAnonymous]
    public async Task<ActionResult<RefreshResponse>> Refresh([FromBody] RefreshRequest req)
    {
        var validated = await _tokens.ValidateRefreshTokenAsync(req.RefreshToken);
        if (validated == null) return Unauthorized(new { message = "Invalid refresh token." });
        var (oldToken, user) = validated.Value;
        if (!user.IsActive) return Unauthorized(new { message = "User inactive." });

        var newRaw = TokenService.GenerateRefreshTokenRaw();
        var newHash = TokenService.HashRefreshToken(newRaw);
        await _tokens.RevokeRefreshTokenAsync(oldToken, newHash);
        var newEntity = new EdtRefreshToken
        {
            UserId = user.Id,
            TokenHash = newHash,
            ExpiresAtUtc = oldToken.ExpiresAtUtc > DateTime.UtcNow.AddDays(6) ? DateTime.UtcNow.AddDays(7) : DateTime.UtcNow.AddDays(7),
            CreatedByIp = HttpContext.Connection.RemoteIpAddress?.ToString(),
        };
        _db.RefreshTokens.Add(newEntity);
        await _db.SaveChangesAsync();

        var access = _tokens.CreateAccessToken(user);
        return Ok(new RefreshResponse(access, newRaw));
    }

    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout([FromBody] RefreshRequest? req)
    {
        if (req?.RefreshToken != null)
        {
            var validated = await _tokens.ValidateRefreshTokenAsync(req.RefreshToken);
            if (validated != null)
                await _tokens.RevokeRefreshTokenAsync(validated.Value.oldToken);
        }
        return NoContent();
    }

    [HttpGet("session")]
    [Authorize]
    public async Task<ActionResult<AuthUserDto>> Session()
    {
        var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub);
        if (!Guid.TryParse(sub, out var id)) return Unauthorized();
        var user = await _db.Users.FindAsync(id);
        if (user == null || !user.IsActive) return Unauthorized();
        return Ok(ToDto(user));
    }

    private static AuthUserDto ToDto(EdtUser u) => new(
        u.Id.ToString(),
        u.Name,
        u.Email,
        u.Role.ToString(),
        u.IsActive,
        u.ClassId?.ToString(),
        u.ChildId?.ToString());
}
