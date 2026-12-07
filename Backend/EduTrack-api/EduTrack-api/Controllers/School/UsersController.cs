using EduTrack_api.Data.School;
using EduTrack_api.Dtos.School;
using EduTrack_api.Entities.School;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EduTrack_api.Controllers.School;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "ADMIN,TEACHER")]
public class UsersController : ControllerBase
{
    private readonly EduTrackDbContext _db;
    public UsersController(EduTrackDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<List<UserDto>>> List([FromQuery] string? classId)
    {
        var role = User.FindFirstValue(ClaimTypes.Role);
        var query = _db.Users.AsNoTracking().AsQueryable();
        if (role == nameof(EdtRole.TEACHER))
        {
            var subject = User.FindFirstValue(ClaimTypes.NameIdentifier)
                ?? User.FindFirstValue(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub);
            if (!Guid.TryParse(subject, out var teacherId)) return Unauthorized();

            var assignedClassIds = _db.TimetableSessions
                .Where(session => session.TeacherId == teacherId)
                .Select(session => session.ClassId);
            if (!string.IsNullOrWhiteSpace(classId))
            {
                if (!Guid.TryParse(classId, out var requestedClassId)) return BadRequest(new { message = "Invalid classId." });
                if (!await assignedClassIds.AnyAsync(id => id == requestedClassId)) return Forbid();
                query = query.Where(user => user.ClassId == requestedClassId);
            }
            else
            {
                query = query.Where(user => user.ClassId.HasValue && assignedClassIds.Contains(user.ClassId.Value));
            }

            query = query.Where(user => user.Role == EdtRole.STUDENT);
        }
        else if (!string.IsNullOrWhiteSpace(classId))
        {
            if (!Guid.TryParse(classId, out var requestedClassId)) return BadRequest(new { message = "Invalid classId." });
            query = query.Where(user => user.ClassId == requestedClassId);
        }

        var users = await query.OrderBy(user => user.Name).ToListAsync();
        return Ok(users.Select(ToDto).ToList());
    }

    [HttpPost]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<UserDto>> Create([FromBody] CreateUserRequest req)
    {
        if (!Enum.TryParse<EdtRole>(req.Role, true, out var role) || role == EdtRole.PARENT)
            return BadRequest(new { message = "Invalid role. Use ADMIN, TEACHER, or STUDENT (PARENT created via seeder rules)." });
        var email = req.Email.Trim().ToLower();
        if (await _db.Users.AnyAsync(u => u.Email.ToLower() == email))
            return Conflict(new { message = "Email already exists." });
        var user = new EdtUser
        {
            Name = req.Name.Trim(),
            Email = email,
            Role = role,
            IsActive = true,
            ClassId = Guid.TryParse(req.ClassId, out var cid) ? cid : null,
        };
        // Set a temporary hash; real password should be set via separate flow; for now require reset later.
        user.PasswordHash = new Microsoft.AspNetCore.Identity.PasswordHasher<EdtUser>().HashPassword(user, Guid.NewGuid().ToString("N") + "Aa1!");
        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        return Ok(ToDto(user));
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<UserDto>> Update(string id, [FromBody] UpdateUserRequest req)
    {
        if (!Guid.TryParse(id, out var gid)) return NotFound();
        var user = await _db.Users.FindAsync(gid);
        if (user == null) return NotFound();
        if (!string.IsNullOrWhiteSpace(req.Name)) user.Name = req.Name.Trim();
        if (!string.IsNullOrWhiteSpace(req.Email)) user.Email = req.Email.Trim().ToLower();
        if (req.Active.HasValue) user.IsActive = req.Active.Value;
        if (req.Role != null && Enum.TryParse<EdtRole>(req.Role, true, out var role) && role != EdtRole.PARENT)
            user.Role = role;
        if (req.ClassId != null)
            user.ClassId = Guid.TryParse(req.ClassId, out var cid) ? cid : null;
        await _db.SaveChangesAsync();
        return Ok(ToDto(user));
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Delete(string id)
    {
        if (!Guid.TryParse(id, out var gid)) return NotFound();
        var user = await _db.Users.FindAsync(gid);
        if (user == null) return NotFound();
        _db.Users.Remove(user);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    private static UserDto ToDto(EdtUser u) => new(u.Id.ToString(), u.Name, u.Email, u.Role.ToString(), u.IsActive, u.ClassId?.ToString());
}
