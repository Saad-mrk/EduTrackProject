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
public class SubjectsController : ControllerBase
{
    private readonly EduTrackDbContext _db;
    public SubjectsController(EduTrackDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<List<SubjectDto>>> List()
    {
        var list = await _db.Subjects.AsNoTracking().OrderBy(s => s.Name)
            .Select(s => new SubjectDto(s.Id.ToString(), s.Name, s.Coef, s.Semester, s.TeacherId.ToString())).ToListAsync();
        return Ok(list);
    }

    [HttpPost]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<SubjectDto>> Create([FromBody] CreateSubjectRequest req)
    {
        if (!Guid.TryParse(req.TeacherId, out var tid)) return BadRequest(new { message = "Invalid teacherId." });
        var subj = new EdtSubject { Name = req.Name.Trim(), Coef = req.Coef, Semester = req.Semester, TeacherId = tid };
        _db.Subjects.Add(subj);
        await _db.SaveChangesAsync();
        return Ok(new SubjectDto(subj.Id.ToString(), subj.Name, subj.Coef, subj.Semester, subj.TeacherId.ToString()));
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Delete(string id)
    {
        if (!Guid.TryParse(id, out var gid)) return NotFound();
        var subj = await _db.Subjects.FindAsync(gid);
        if (subj == null) return NotFound();
        _db.Subjects.Remove(subj);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
