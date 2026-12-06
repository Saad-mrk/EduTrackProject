using System.Security.Claims;
using EduTrack_api.Data.School;
using EduTrack_api.Dtos.School;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EduTrack_api.Controllers.School;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class NotificationsController : ControllerBase
{
    private readonly EduTrackDbContext _db;
    public NotificationsController(EduTrackDbContext db) => _db = db;

    private Guid CurrentUserId()
    {
        var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub);
        Guid.TryParse(sub, out var uid);
        return uid;
    }

    [HttpGet]
    public async Task<ActionResult<List<NotificationDto>>> List()
    {
        var uid = CurrentUserId();
        var list = await _db.Notifications.AsNoTracking().Where(n => n.UserId == uid).OrderByDescending(n => n.Date)
            .Select(n => new NotificationDto(n.Id.ToString(), n.UserId.ToString(), n.Title, n.Date.ToString("o"), n.Read)).ToListAsync();
        return Ok(list);
    }

    [HttpPatch("{id}")]
    public async Task<ActionResult<NotificationDto>> Patch(string id, [FromBody] PatchNotificationRequest? req)
    {
        if (!Guid.TryParse(id, out var gid)) return NotFound();
        var uid = CurrentUserId();
        var n = await _db.Notifications.FirstOrDefaultAsync(x => x.Id == gid && x.UserId == uid);
        if (n == null) return NotFound();
        if (req?.Read != null) n.Read = req.Read.Value;
        else n.Read = !n.Read;
        await _db.SaveChangesAsync();
        return Ok(new NotificationDto(n.Id.ToString(), n.UserId.ToString(), n.Title, n.Date.ToString("o"), n.Read));
    }

    [HttpPost("read-all")]
    public async Task<IActionResult> ReadAll()
    {
        var uid = CurrentUserId();
        var items = await _db.Notifications.Where(n => n.UserId == uid && !n.Read).ToListAsync();
        foreach (var n in items) n.Read = true;
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
