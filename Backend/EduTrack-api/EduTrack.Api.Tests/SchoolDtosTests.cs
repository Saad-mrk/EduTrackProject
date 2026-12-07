using EduTrack_api.Dtos.School;

namespace EduTrack.Api.Tests;

public class SchoolDtosTests
{
    [Fact]
    public void AuthUserDto_StoresValues()
    {
        var dto = new AuthUserDto("id1", "Name", "a@b.com", "ADMIN", true, "class1", null);
        Assert.Equal("id1", dto.Id);
        Assert.Equal("Name", dto.Name);
        Assert.Equal("ADMIN", dto.Role);
        Assert.True(dto.Active);
        Assert.Equal("class1", dto.ClassId);
    }

    [Fact]
    public void SettingsDto_DefaultShape()
    {
        var dto = new SettingsDto(5);
        Assert.Equal(5, dto.Threshold);
    }
}
