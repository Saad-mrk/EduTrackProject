using EduTrack_api.Auth;

namespace EduTrack.Api.Tests;

public class TokenServiceHashTests
{
    [Fact]
    public void HashRefreshToken_IsDeterministic()
    {
        var raw = "abc123";
        var h1 = TokenService.HashRefreshToken(raw);
        var h2 = TokenService.HashRefreshToken(raw);
        Assert.Equal(h1, h2);
        Assert.False(string.IsNullOrWhiteSpace(h1));
    }

    [Fact]
    public void GenerateRefreshTokenRaw_ReturnsDifferentValues()
    {
        var a = TokenService.GenerateRefreshTokenRaw();
        var b = TokenService.GenerateRefreshTokenRaw();
        Assert.NotEqual(a, b);
    }
}
