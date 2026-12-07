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
public class ClassesController : ControllerBase
{
    private readonly EduTrackDbContext _db;
    public ClassesController(EduTrackDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<List<ClassDto>>> List()
    {
        var role = User.FindFirstValue(ClaimTypes.Role);
        var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub);
        if (!Guid.TryParse(sub, out var userId)) return Unauthorized();

        var query = _db.Classes.AsNoTracking().AsQueryable();
        if (role == nameof(EdtRole.STUDENT))
        {
            var classId = await _db.Users.Where(u => u.Id == userId && u.Role == EdtRole.STUDENT)
                .Select(u => u.ClassId).SingleOrDefaultAsync();
            query = classId.HasValue ? query.Where(c => c.Id == classId.Value) : query.Where(_ => false);
        }
        else if (role == nameof(EdtRole.PARENT))
        {
            var childClassId = await _db.Users.Where(u => u.Id == userId && u.Role == EdtRole.PARENT)
                .Join(_db.Users.Where(child => child.Role == EdtRole.STUDENT), parent => parent.ChildId, child => (Guid?)child.Id, (_, child) => child.ClassId)
                .SingleOrDefaultAsync();
            query = childClassId.HasValue ? query.Where(c => c.Id == childClassId.Value) : query.Where(_ => false);
        }
        else if (role == nameof(EdtRole.TEACHER))
        {
            var assignedClassIds = _db.TimetableSessions.Where(session => session.TeacherId == userId)
                .Select(session => session.ClassId);
            query = query.Where(classroom => assignedClassIds.Contains(classroom.Id));
        }

        var list = await query.OrderBy(c => c.Name)
            .Select(c => new ClassDto(c.Id.ToString(), c.Name, c.Filiere)).ToListAsync();
        return Ok(list);
    }
}
