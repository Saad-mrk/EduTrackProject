using System.Security.Claims;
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
public class GradesController : ControllerBase
{
    private readonly EduTrackDbContext _db;
    public GradesController(EduTrackDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<List<GradeDto>>> List([FromQuery] string? classId, [FromQuery] string? subjectId, [FromQuery] string? type)
    {
        var role = User.FindFirstValue(ClaimTypes.Role);
        var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub);
        Guid.TryParse(sub, out var uid);

        var q = _db.Grades.AsNoTracking().AsQueryable();
        if (role == "STUDENT")
            q = q.Where(g => g.StudentId == uid);
        else if (role == "PARENT")
        {
            var childId = await _db.Users.Where(u => u.Id == uid && u.Role == EdtRole.PARENT)
                .Select(u => u.ChildId).SingleOrDefaultAsync();
            q = childId.HasValue ? q.Where(g => g.StudentId == childId.Value) : q.Where(_ => false);
        }
        if (!string.IsNullOrWhiteSpace(subjectId) && Guid.TryParse(subjectId, out var sid))
            q = q.Where(g => g.SubjectId == sid);
        if (!string.IsNullOrWhiteSpace(type))
            q = q.Where(g => g.Type == type);
        if (!string.IsNullOrWhiteSpace(classId) && Guid.TryParse(classId, out var cid) && role != "STUDENT")
        {
            var studentIds = await _db.Users.Where(u => u.ClassId == cid && u.Role == EdtRole.STUDENT).Select(u => u.Id).ToListAsync();
            q = q.Where(g => studentIds.Contains(g.StudentId));
        }
        var list = await q.Select(g => new GradeDto(g.Id.ToString(), g.StudentId.ToString(), g.SubjectId.ToString(), g.Type, g.Value)).ToListAsync();
        return Ok(list);
    }

    [HttpPost("bulk")]
    [Authorize(Roles = "ADMIN,TEACHER")]
    public async Task<IActionResult> Bulk([FromBody] BulkGradesRequest req)
    {
        if (!Guid.TryParse(req.ClassId, out var cid) || !Guid.TryParse(req.SubjectId, out var sid))
            return BadRequest(new { message = "Invalid ids." });
        if (req.Type is not ("DS" or "TP" or "Examen"))
            return BadRequest(new { message = "Type must be DS, TP, or Examen." });

        var studentIds = await _db.Users.Where(u => u.ClassId == cid && u.Role == EdtRole.STUDENT && u.IsActive).Select(u => u.Id).ToListAsync();
        var sidSet = studentIds.ToHashSet();
        var existing = await _db.Grades.Where(g => g.SubjectId == sid && g.Type == req.Type && sidSet.Contains(g.StudentId)).ToListAsync();
        _db.Grades.RemoveRange(existing);

        foreach (var kv in req.Values)
        {
            if (!Guid.TryParse(kv.Key, out var stId) || !sidSet.Contains(stId) || kv.Value == null) continue;
            var v = kv.Value.Value;
            if (v < 0 || v > 20) continue;
            _db.Grades.Add(new EdtGrade { StudentId = stId, SubjectId = sid, Type = req.Type, Value = v });
        }
        await _db.SaveChangesAsync();
        return Ok();
    }
}
