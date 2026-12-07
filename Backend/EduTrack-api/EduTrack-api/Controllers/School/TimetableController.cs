using System.Security.Claims;
using EduTrack_api.Data.School;
using EduTrack_api.Dtos.School;
using EduTrack_api.Entities.School;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EduTrack_api.Controllers.School;

[ApiController]
[Route("api/timetable")]
[Authorize]
public class TimetableController : ControllerBase
{
    private readonly EduTrackDbContext _db;
    public TimetableController(EduTrackDbContext db) => _db = db;

    [HttpGet("sessions")]
    public async Task<ActionResult<List<SessionDto>>> ListSessions([FromQuery] string? classId, [FromQuery] string? teacherId)
    {
        var q = _db.TimetableSessions.AsNoTracking().AsQueryable();
        var role = User.FindFirstValue(ClaimTypes.Role);
        var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub);
        if (!Guid.TryParse(sub, out var userId)) return Unauthorized();

        if (role == nameof(EdtRole.STUDENT))
        {
            var studentClassId = await _db.Users.Where(u => u.Id == userId && u.Role == EdtRole.STUDENT)
                .Select(u => u.ClassId).SingleOrDefaultAsync();
            q = studentClassId.HasValue ? q.Where(s => s.ClassId == studentClassId.Value) : q.Where(_ => false);
        }
        else if (role == nameof(EdtRole.PARENT))
        {
            var childClassId = await _db.Users.Where(u => u.Id == userId && u.Role == EdtRole.PARENT)
                .Join(_db.Users.Where(child => child.Role == EdtRole.STUDENT), parent => parent.ChildId, child => (Guid?)child.Id, (_, child) => child.ClassId)
                .SingleOrDefaultAsync();
            q = childClassId.HasValue ? q.Where(s => s.ClassId == childClassId.Value) : q.Where(_ => false);
        }
        else if (role == nameof(EdtRole.TEACHER) && string.IsNullOrWhiteSpace(teacherId))
        {
            q = q.Where(s => s.TeacherId == userId);
        }
        if (!string.IsNullOrWhiteSpace(classId) && Guid.TryParse(classId, out var cid)) q = q.Where(s => s.ClassId == cid);
        if (role is "ADMIN" or "TEACHER" && !string.IsNullOrWhiteSpace(teacherId) && Guid.TryParse(teacherId, out var tid)) q = q.Where(s => s.TeacherId == tid);
        var list = await q.Select(s => new SessionDto(s.Id.ToString(), s.ClassId.ToString(), s.SubjectId.ToString(), s.TeacherId.ToString(), s.Day, s.Slot, s.Room)).ToListAsync();
        return Ok(list);
    }

    [HttpPut("sessions")]
    [Authorize(Roles = "ADMIN,TEACHER")]
    public async Task<ActionResult<SessionDto>> SaveSession([FromBody] SessionDto dto)
    {
        if (!Guid.TryParse(dto.ClassId, out var cid) || !Guid.TryParse(dto.SubjectId, out var sid) || !Guid.TryParse(dto.TeacherId, out var tid))
            return BadRequest();
        EdtTimetableSession session;
        if (!string.IsNullOrWhiteSpace(dto.Id) && Guid.TryParse(dto.Id, out var gid))
        {
            session = await _db.TimetableSessions.FindAsync(gid) ?? new EdtTimetableSession { Id = gid };
            if (session.Id == Guid.Empty) session.Id = gid;
        }
        else
        {
            session = new EdtTimetableSession();
        }
        session.ClassId = cid;
        session.SubjectId = sid;
        session.TeacherId = tid;
        session.Day = dto.Day;
        session.Slot = dto.Slot;
        session.Room = dto.Room ?? "";
        if (_db.Entry(session).State == Microsoft.EntityFrameworkCore.EntityState.Detached)
            _db.TimetableSessions.Add(session);
        await _db.SaveChangesAsync();
        return Ok(new SessionDto(session.Id.ToString(), session.ClassId.ToString(), session.SubjectId.ToString(), session.TeacherId.ToString(), session.Day, session.Slot, session.Room));
    }

    [HttpDelete("sessions/{id}")]
    [Authorize(Roles = "ADMIN,TEACHER")]
    public async Task<IActionResult> DeleteSession(string id)
    {
        if (!Guid.TryParse(id, out var gid)) return NotFound();
        var s = await _db.TimetableSessions.FindAsync(gid);
        if (s == null) return NotFound();
        _db.TimetableSessions.Remove(s);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
