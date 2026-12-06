using EduTrack_api.Data.School;
using EduTrack_api.Dtos.School;
using EduTrack_api.Entities.School;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EduTrack_api.Controllers.School;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SettingsController : ControllerBase
{
    private readonly EduTrackDbContext _db;
    public SettingsController(EduTrackDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<SettingsDto>> Get()
    {
        var s = await _db.Settings.FirstOrDefaultAsync();
        if (s == null)
        {
            s = new EdtSetting { Threshold = 5 };
            _db.Settings.Add(s);
            await _db.SaveChangesAsync();
        }
        return Ok(new SettingsDto(s.Threshold));
    }

    [HttpPut]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<SettingsDto>> Update([FromBody] SettingsDto dto)
    {
        var s = await _db.Settings.FirstOrDefaultAsync();
        if (s == null)
        {
            s = new EdtSetting { Threshold = Math.Max(1, dto.Threshold) };
            _db.Settings.Add(s);
        }
        else
        {
            s.Threshold = Math.Max(1, dto.Threshold);
        }
        await _db.SaveChangesAsync();
        return Ok(new SettingsDto(s.Threshold));
    }
}
