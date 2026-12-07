using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using EduTrack_api.Data.School;
using EduTrack_api.Entities.School;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace EduTrack_api.Auth;

public class TokenService
{
    private readonly EduTrackDbContext _db;
    private readonly JwtOptions _options;

    public TokenService(EduTrackDbContext db, IOptions<JwtOptions> options)
    {
        _db = db;
        _options = options.Value;
    }

    public string CreateAccessToken(EdtUser user)
    {
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, user.Email),
            new(ClaimTypes.Name, user.Name),
            new(ClaimTypes.Role, user.Role.ToString()),
        };

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_options.SigningKey));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: _options.Issuer,
            audience: _options.Audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(_options.AccessTokenMinutes),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public static string GenerateRefreshTokenRaw()
    {
        var bytes = RandomNumberGenerator.GetBytes(64);
        return Convert.ToBase64String(bytes);
    }

    public static string HashRefreshToken(string raw)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(raw));
        return Convert.ToHexString(bytes).ToLowerInvariant();
    }

    public async Task<(string raw, EdtRefreshToken entity)> CreateRefreshTokenAsync(Guid userId, string? ip)
    {
        var raw = GenerateRefreshTokenRaw();
        var hash = HashRefreshToken(raw);
        var entity = new EdtRefreshToken
        {
            UserId = userId,
            TokenHash = hash,
            ExpiresAtUtc = DateTime.UtcNow.AddDays(_options.RefreshTokenDays),
            CreatedByIp = ip,
        };
        _db.RefreshTokens.Add(entity);
        await _db.SaveChangesAsync();
        return (raw, entity);
    }

    public async Task<(EdtRefreshToken oldToken, EdtUser user)?> ValidateRefreshTokenAsync(string raw)
    {
        var hash = HashRefreshToken(raw);
        var token = await _db.RefreshTokens.Include(t => t.User).FirstOrDefaultAsync(t => t.TokenHash == hash);
        if (token == null || token.User == null) return null;
        if (token.RevokedAtUtc != null)
        {
            // Reuse detection: revoke all tokens for user
            var all = await _db.RefreshTokens.Where(t => t.UserId == token.UserId && t.RevokedAtUtc == null).ToListAsync();
            foreach (var t in all) t.RevokedAtUtc = DateTime.UtcNow;
            await _db.SaveChangesAsync();
            return null;
        }
        if (token.ExpiresAtUtc < DateTime.UtcNow) return null;
        return (token, token.User);
    }

    public async Task RevokeRefreshTokenAsync(EdtRefreshToken token, string? replacedByHash = null)
    {
        token.RevokedAtUtc = DateTime.UtcNow;
        token.ReplacedByTokenHash = replacedByHash;
        await _db.SaveChangesAsync();
    }
}
