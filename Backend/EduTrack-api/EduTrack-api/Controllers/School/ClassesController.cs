using EduTrack_api.Data.School;
using EduTrack_api.Dtos.School;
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
        var list = await _db.Classes.AsNoTracking().OrderBy(c => c.Name).Select(c => new ClassDto(c.Id.ToString(), c.Name, c.Filiere)).ToListAsync();
        return Ok(list);
    }
}
