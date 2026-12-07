using EduTrack_api.Data.School;
using EduTrack_api.Dtos.School;
using EduTrack_api.Entities.School;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EduTrack_api.Controllers.School;

[ApiController]
[Route("api/analytics")]
[Authorize(Roles = "ADMIN,TEACHER")]
public class AnalyticsController : ControllerBase
{
    private readonly EduTrackDbContext _db;
    public AnalyticsController(EduTrackDbContext db) => _db = db;

    [HttpGet("absences")]
    public async Task<ActionResult<AnalyticsAbsencesDto>> Absences()
    {
        var absences = await _db.Absences.AsNoTracking().Select(a => new AbsenceDto(
            a.Id.ToString(), a.StudentId.ToString(), a.SubjectId.ToString(), a.Date.ToString("yyyy-MM-dd"),
            a.Kind == EdtAbsenceKind.Retard ? "Retard" : "Absent",
            a.Status == EdtAbsenceStatus.Justifiee ? "justifiée" : a.Status == EdtAbsenceStatus.EnAttente ? "en attente" : "non justifiée",
            a.Reason)).ToListAsync();
        var classes = await _db.Classes.AsNoTracking().Select(c => new ClassDto(c.Id.ToString(), c.Name, c.Filiere)).ToListAsync();
        var subjects = await _db.Subjects.AsNoTracking().Select(s => new SubjectDto(s.Id.ToString(), s.Name, s.Coef, s.Semester, s.TeacherId.ToString())).ToListAsync();
        var users = await _db.Users.AsNoTracking().Select(u => new AuthUserDto(
            u.Id.ToString(), u.Name, u.Email, u.Role.ToString(), u.IsActive,
            u.ClassId != null ? u.ClassId.ToString() : null,
            u.ChildId != null ? u.ChildId.ToString() : null)).ToListAsync();
        return Ok(new AnalyticsAbsencesDto(absences, classes, subjects, users));
    }
}
