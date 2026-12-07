using System.Security.Claims;
using EduTrack_api.Data.School;
using EduTrack_api.Dtos.School;
using EduTrack_api.Entities.School;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EduTrack_api.Controllers.School;

[ApiController]
[Route("api/absences")]
[Authorize]
public class AttendanceController : ControllerBase
{
    private readonly EduTrackDbContext _db;
    public AttendanceController(EduTrackDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<List<AbsenceDto>>> List([FromQuery] string? classId, [FromQuery] string? subjectId, [FromQuery] string? date, [FromQuery] string? studentId)
    {
        var role = User.FindFirstValue(ClaimTypes.Role);
        var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub);
        Guid.TryParse(sub, out var uid);

        var q = _db.Absences.AsNoTracking().AsQueryable();
        if (role == "STUDENT")
            q = q.Where(a => a.StudentId == uid);
        else if (role == "PARENT")
        {
            var childId = await _db.Users.Where(u => u.Id == uid && u.Role == EdtRole.PARENT)
                .Select(u => u.ChildId).SingleOrDefaultAsync();
            q = childId.HasValue ? q.Where(a => a.StudentId == childId.Value) : q.Where(_ => false);
        }
        else if (!string.IsNullOrWhiteSpace(studentId) && Guid.TryParse(studentId, out var sid))
            q = q.Where(a => a.StudentId == sid);

        if (!string.IsNullOrWhiteSpace(subjectId) && Guid.TryParse(subjectId, out var subjId))
            q = q.Where(a => a.SubjectId == subjId);
        if (!string.IsNullOrWhiteSpace(date) && DateOnly.TryParse(date, out var d))
            q = q.Where(a => a.Date == d);
        if (!string.IsNullOrWhiteSpace(classId) && Guid.TryParse(classId, out var cid) && role is not ("STUDENT" or "PARENT"))
        {
            var studentIds = await _db.Users.Where(u => u.ClassId == cid && u.Role == EdtRole.STUDENT).Select(u => u.Id).ToListAsync();
            q = q.Where(a => studentIds.Contains(a.StudentId));
        }

        var list = await q.OrderByDescending(a => a.Date).Select(a => new AbsenceDto(
            a.Id.ToString(), a.StudentId.ToString(), a.SubjectId.ToString(), a.Date.ToString("yyyy-MM-dd"),
            a.Kind == EdtAbsenceKind.Retard ? "Retard" : "Absent",
            a.Status == EdtAbsenceStatus.Justifiee ? "justifiée" : a.Status == EdtAbsenceStatus.EnAttente ? "en attente" : "non justifiée",
            a.Reason)).ToListAsync();
        return Ok(list);
    }

    [HttpPost]
    [Authorize(Roles = "ADMIN,TEACHER")]
    public async Task<IActionResult> Record([FromBody] RecordAttendanceRequest req)
    {
        if (!Guid.TryParse(req.ClassId, out var cid) || !Guid.TryParse(req.SubjectId, out var sid)) return BadRequest();
        if (!DateOnly.TryParse(req.Date, out var date)) return BadRequest(new { message = "Invalid date." });
        var studentIds = await _db.Users.Where(u => u.ClassId == cid && u.Role == EdtRole.STUDENT && u.IsActive).Select(u => u.Id).ToListAsync();
        var set = studentIds.ToHashSet();
        var created = new List<EdtAbsence>();
        foreach (var kv in req.Marks)
        {
            if (!Guid.TryParse(kv.Key, out var stId) || !set.Contains(stId)) continue;
            if (kv.Value == "Présent") continue;
            var kind = kv.Value == "Retard" ? EdtAbsenceKind.Retard : EdtAbsenceKind.Absent;
            created.Add(new EdtAbsence
            {
                StudentId = stId,
                SubjectId = sid,
                Date = date,
                Kind = kind,
                Status = EdtAbsenceStatus.NonJustifiee,
            });
        }
        _db.Absences.AddRange(created);
        await _db.SaveChangesAsync();
        return StatusCode(201);
    }

    [HttpPost("{id}/decision")]
    [Authorize(Roles = "ADMIN,TEACHER")]
    public async Task<ActionResult<AbsenceDto>> Decide(string id, [FromBody] DecisionRequest req)
    {
        if (!Guid.TryParse(id, out var gid)) return NotFound();
        var a = await _db.Absences.FindAsync(gid);
        if (a == null) return NotFound();
        a.Status = req.Approved ? EdtAbsenceStatus.Justifiee : EdtAbsenceStatus.NonJustifiee;
        await _db.SaveChangesAsync();
        return Ok(new AbsenceDto(a.Id.ToString(), a.StudentId.ToString(), a.SubjectId.ToString(), a.Date.ToString("yyyy-MM-dd"),
            a.Kind == EdtAbsenceKind.Retard ? "Retard" : "Absent",
            a.Status == EdtAbsenceStatus.Justifiee ? "justifiée" : a.Status == EdtAbsenceStatus.EnAttente ? "en attente" : "non justifiée",
            a.Reason));
    }

    [HttpPost("{id}/justification")]
    [Authorize(Roles = "STUDENT")]
    public async Task<ActionResult<AbsenceDto>> Justify(string id, [FromBody] JustificationRequest req)
    {
        if (!Guid.TryParse(id, out var gid)) return NotFound();
        var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub);
        if (!Guid.TryParse(sub, out var uid)) return Unauthorized();
        var a = await _db.Absences.FirstOrDefaultAsync(x => x.Id == gid && x.StudentId == uid);
        if (a == null) return NotFound();
        a.Reason = req.Reason;
        a.Status = EdtAbsenceStatus.EnAttente;
        await _db.SaveChangesAsync();
        return Ok(new AbsenceDto(a.Id.ToString(), a.StudentId.ToString(), a.SubjectId.ToString(), a.Date.ToString("yyyy-MM-dd"),
            a.Kind == EdtAbsenceKind.Retard ? "Retard" : "Absent",
            a.Status == EdtAbsenceStatus.Justifiee ? "justifiée" : a.Status == EdtAbsenceStatus.EnAttente ? "en attente" : "non justifiée",
            a.Reason));
    }
}
