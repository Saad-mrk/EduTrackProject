using System.Security.Cryptography;
using System.Text;
using EduTrack_api.Data.School;
using EduTrack_api.Entities.School;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace EduTrack_api.Data.School.Seed;

public static class EduTrackDataSeeder
{
    private const string CredentialsDir = "Credentials";
    private const string CredFile = "default-credentials.md";
    private const string CredReadme = "README.md";

    public static async Task SeedAsync(IServiceProvider services, IHostEnvironment env, ILogger logger)
    {
        if (!env.IsDevelopment())
        {
            logger.LogInformation("EduTrack seeder skipped (not Development).");
            return;
        }

        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<EduTrackDbContext>();

        await db.Database.MigrateAsync();

        // Ensure demo classes and settings.
        var cls = await EnsureClassAsync(db, "INFO-1A", "Informatique");
        var info2 = await EnsureClassAsync(db, "INFO-2A", "Informatique");
        var civil = await EnsureClassAsync(db, "GCL-1A", "Génie Civil");
        var classrooms = new[] { cls, info2, civil };

        var settings = await db.Settings.FirstOrDefaultAsync();
        if (settings == null)
        {
            db.Settings.Add(new EdtSetting { Threshold = 5 });
            await db.SaveChangesAsync();
        }

        var hasher = new PasswordHasher<EdtUser>();
        var created = new List<(string Role, string Email, string Password, string Purpose)>();

        // ADMIN
        var admin = await EnsureUserAsync(db, hasher, "admin@edutrack.com", "Rachid Admin", EdtRole.ADMIN, null, null, logger);
        created.Add(("ADMIN", admin.Email, GetOrEnv("SEED_EDT_ADMIN_PASSWORD", "Admin"), "Default admin account (dev)."));

        // TEACHER
        var teacher = await EnsureUserAsync(db, hasher, "teacher@edutrack.com", "Nadia Bennis", EdtRole.TEACHER, null, null, logger);
        created.Add(("TEACHER", teacher.Email, GetOrEnv("SEED_EDT_TEACHER_PASSWORD", "Teacher"), "Default teacher account (dev)."));
        var teachers = new List<EdtUser> { teacher };
        for (var index = 2; index <= classrooms.Length; index++)
        {
            var extraTeacher = await EnsureUserAsync(
                db, hasher, $"teacher{index}@edutrack.com", $"Enseignant Démo {index}",
                EdtRole.TEACHER, null, null, logger);
            teachers.Add(extraTeacher);
            created.Add(("TEACHER", extraTeacher.Email, GetOrEnv("SEED_EDT_TEACHER_PASSWORD", "Teacher"), "Demo teacher account."));
        }

        // STUDENT
        var student = await EnsureUserAsync(db, hasher, "student@edutrack.com", "Yassine El Amrani", EdtRole.STUDENT, cls.Id, null, logger);
        created.Add(("STUDENT", student.Email, GetOrEnv("SEED_EDT_STUDENT_PASSWORD", "Student"), "Default student account (dev)."));
        var students = new List<(EdtUser User, EdtClass Class, int Index)> { (student, cls, 1) };
        var demoNames = new[]
        {
            "Salma Bennani", "Amine Alaoui", "Imane Tazi", "Omar Berrada", "Khadija Chraibi",
            "Mehdi El Idrissi", "Fatima Zahra Fassi", "Hamza Benjelloun", "Aya Lahlou",
            "Ayoub Ouazzani", "Nour Kettani",
        };
        for (var index = 2; index <= 12; index++)
        {
            var classroom = classrooms[(index - 1) % classrooms.Length];
            var extraStudent = await EnsureUserAsync(
                db, hasher, $"student{index:00}@edutrack.com", demoNames[index - 2],
                EdtRole.STUDENT, classroom.Id, null, logger);
            students.Add((extraStudent, classroom, index));
            created.Add(("STUDENT", extraStudent.Email, GetOrEnv("SEED_EDT_STUDENT_PASSWORD", "Student"), "Demo student account."));
        }

        // PARENT linked to student
        var parent = await EnsureUserAsync(db, hasher, "parent@edutrack.com", "Karim El Amrani", EdtRole.PARENT, null, student.Id, logger);
        created.Add(("PARENT", parent.Email, GetOrEnv("SEED_EDT_PARENT_PASSWORD", "Parent"), "Default parent linked to default student (dev)."));
        for (var index = 2; index <= 4; index++)
        {
            var linkedStudent = students[index - 1].User;
            var extraParent = await EnsureUserAsync(
                db, hasher, $"parent{index:00}@edutrack.com", $"Parent Démo {index}",
                EdtRole.PARENT, null, linkedStudent.Id, logger);
            created.Add(("PARENT", extraParent.Email, GetOrEnv("SEED_EDT_PARENT_PASSWORD", "Parent"), $"Linked to {linkedStudent.Email}."));
        }

        var subjects = new[]
        {
            await EnsureSubjectAsync(db, "Mathématiques", 2, 1, teachers[0], logger),
            await EnsureSubjectAsync(db, "Informatique", 3, 1, teachers[1], logger),
            await EnsureSubjectAsync(db, "Physique", 2, 1, teachers[2], logger),
        };
        for (var index = 0; index < classrooms.Length; index++)
            await EnsureTimetableSessionAsync(db, classrooms[index], subjects[index], teachers[index], logger);

        foreach (var sample in students)
        {
            var subjectIndex = Array.IndexOf(classrooms, sample.Class);
            var subject = subjects[subjectIndex];
            await EnsureDemoGradeAsync(db, sample.User, subject, "DS", 8 + (sample.Index * 7 % 13), logger);
            await EnsureDemoGradeAsync(db, sample.User, subject, "Examen", 9 + (sample.Index * 5 % 12), logger);
            if (sample.Index % 2 == 0)
            {
                var status = sample.Index % 4 == 0 ? EdtAbsenceStatus.EnAttente : EdtAbsenceStatus.NonJustifiee;
                var reason = status == EdtAbsenceStatus.EnAttente ? "Certificat médical à valider" : null;
                await EnsureDemoAbsenceAsync(
                    db, sample.User, subject, DateOnly.FromDateTime(DateTime.UtcNow.Date.AddDays(-sample.Index)),
                    status, reason, logger);
            }
            await EnsureDemoNotificationAsync(db, sample.User, "Votre relevé EduTrack est disponible", logger);
        }
        foreach (var account in new[] { admin, teacher, parent })
            await EnsureDemoNotificationAsync(db, account, "Bienvenue sur EduTrack", logger);

        await db.SaveChangesAsync();
        WriteCredentials(created, logger);
        logger.LogInformation("EduTrack seeding completed (idempotent).");
    }

    private static async Task<EdtUser> EnsureUserAsync(EduTrackDbContext db, PasswordHasher<EdtUser> hasher, string email, string name, EdtRole role, Guid? classId, Guid? childId, ILogger logger)
    {
        var existing = await db.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == email.ToLower());
        if (existing != null)
        {
            logger.LogInformation("EduTrack user {Email} exists.", email);
            // Ensure role/class/child if needed (minimal)
            if (role == EdtRole.STUDENT && existing.ClassId == null) existing.ClassId = classId;
            if (role == EdtRole.PARENT && existing.ChildId == null) existing.ChildId = childId;
            return existing;
        }
        var pwd = GetOrGeneratePassword(role);
        var user = new EdtUser
        {
            Email = email.ToLower(),
            Name = name,
            Role = role,
            IsActive = true,
            ClassId = classId,
            ChildId = childId,
        };
        user.PasswordHash = hasher.HashPassword(user, pwd);
        db.Users.Add(user);
        await db.SaveChangesAsync();
        // store generated pwd for this run
        SetGenerated(role, pwd);
        logger.LogInformation("Created EduTrack user {Email}.", email);
        return user;
    }

    private static readonly Dictionary<EdtRole, string> _generated = new();

    private static string GetOrEnv(string envVar, string label)
    {
        var v = Environment.GetEnvironmentVariable(envVar);
        if (!string.IsNullOrWhiteSpace(v)) return v.Trim();
        if (_generated.TryGetValue(Enum.Parse<EdtRole>(label.ToUpperInvariant() == "PARENT" ? "PARENT" : label.ToUpperInvariant()), out var g)) return g;
        // fallback: generate now
        var gen = Generate(16);
        return gen;
    }

    private static string GetOrGeneratePassword(EdtRole role)
    {
        var key = role switch { EdtRole.ADMIN => "SEED_EDT_ADMIN_PASSWORD", EdtRole.TEACHER => "SEED_EDT_TEACHER_PASSWORD", EdtRole.STUDENT => "SEED_EDT_STUDENT_PASSWORD", _ => "SEED_EDT_PARENT_PASSWORD" };
        var v = Environment.GetEnvironmentVariable(key);
        if (!string.IsNullOrWhiteSpace(v)) return v.Trim();
        var gen = Generate(16);
        _generated[role] = gen;
        return gen;
    }

    private static void SetGenerated(EdtRole role, string pwd) => _generated[role] = pwd;

    private static async Task<EdtClass> EnsureClassAsync(EduTrackDbContext db, string name, string filiere)
    {
        var existing = await db.Classes.FirstOrDefaultAsync(classroom => classroom.Name == name);
        if (existing != null) return existing;

        var classroom = new EdtClass { Name = name, Filiere = filiere };
        db.Classes.Add(classroom);
        await db.SaveChangesAsync();
        return classroom;
    }

    private static async Task<EdtSubject> EnsureSubjectAsync(
        EduTrackDbContext db, string name, decimal coef, int semester, EdtUser teacher, ILogger logger)
    {
        var existing = await db.Subjects.FirstOrDefaultAsync(s => s.Name == name && s.TeacherId == teacher.Id);
        if (existing != null) return existing;

        var subject = new EdtSubject { Name = name, Coef = coef, Semester = semester, TeacherId = teacher.Id };
        db.Subjects.Add(subject);
        await db.SaveChangesAsync();
        logger.LogInformation("Created demo subject {Subject}.", subject.Name);
        return subject;
    }

    private static async Task EnsureTimetableSessionAsync(EduTrackDbContext db, EdtClass classroom, EdtSubject subject, EdtUser teacher, ILogger logger)
    {
        var exists = await db.TimetableSessions.AnyAsync(s =>
            s.ClassId == classroom.Id && s.SubjectId == subject.Id && s.TeacherId == teacher.Id && s.Day == 0 && s.Slot == 0);
        if (exists) return;

        db.TimetableSessions.Add(new EdtTimetableSession
        {
            ClassId = classroom.Id,
            SubjectId = subject.Id,
            TeacherId = teacher.Id,
            Day = 0,
            Slot = 0,
            Room = "A1",
        });
        await db.SaveChangesAsync();
        logger.LogInformation("Created demo timetable session for {Class}.", classroom.Name);
    }

    private static async Task EnsureDemoGradeAsync(
        EduTrackDbContext db, EdtUser student, EdtSubject subject, string type, decimal value, ILogger logger)
    {
        var exists = await db.Grades.AnyAsync(g => g.StudentId == student.Id && g.SubjectId == subject.Id && g.Type == type);
        if (exists) return;

        db.Grades.Add(new EdtGrade { StudentId = student.Id, SubjectId = subject.Id, Type = type, Value = value });
        await db.SaveChangesAsync();
        logger.LogInformation("Created demo grade for {Student}.", student.Email);
    }

    private static async Task EnsureDemoAbsenceAsync(
        EduTrackDbContext db, EdtUser student, EdtSubject subject, DateOnly date,
        EdtAbsenceStatus status, string? reason, ILogger logger)
    {
        var exists = await db.Absences.AnyAsync(a => a.StudentId == student.Id && a.SubjectId == subject.Id && a.Date == date);
        if (exists) return;

        db.Absences.Add(new EdtAbsence
        {
            StudentId = student.Id,
            SubjectId = subject.Id,
            Date = date,
            Kind = EdtAbsenceKind.Absent,
            Status = status,
            Reason = reason,
        });
        await db.SaveChangesAsync();
        logger.LogInformation("Created demo absence for {Student}.", student.Email);
    }

    private static async Task EnsureDemoNotificationAsync(
        EduTrackDbContext db, EdtUser user, string title, ILogger logger)
    {
        var exists = await db.Notifications.AnyAsync(notification => notification.UserId == user.Id && notification.Title == title);
        if (exists) return;

        db.Notifications.Add(new EdtNotification { UserId = user.Id, Title = title, Date = DateTime.UtcNow.AddDays(-1), Read = false });
        await db.SaveChangesAsync();
        logger.LogInformation("Created demo notification for {User}.", user.Email);
    }

    private static string Generate(int len)
    {
        const string upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
        const string lower = "abcdefghijkmnpqrstuvwxyz";
        const string digits = "23456789";
        const string symbols = "!@#$%*+-=?";
        var all = upper + lower + digits + symbols;
        var bytes = RandomNumberGenerator.GetBytes(len);
        var chars = new char[len];
        chars[0] = upper[bytes[0] % upper.Length];
        chars[1] = lower[bytes[1] % lower.Length];
        chars[2] = digits[bytes[2] % digits.Length];
        chars[3] = symbols[bytes[3] % symbols.Length];
        for (var i = 4; i < len; i++) chars[i] = all[bytes[i] % all.Length];
        for (var i = len - 1; i > 0; i--) { var j = bytes[i % bytes.Length] % (i + 1); (chars[i], chars[j]) = (chars[j], chars[i]); }
        return new string(chars);
    }

    private static void WriteCredentials(List<(string Role, string Email, string Password, string Purpose)> items, ILogger logger)
    {
        try
        {
            var root = Path.Combine(Directory.GetCurrentDirectory(), "..", "..", "..", "Credentials");
            // Try repo root relative: better use AppContext.BaseDirectory or known path; fallback to repo root from cwd
            var repoRoot = FindRepoRoot(Directory.GetCurrentDirectory()) ?? Directory.GetCurrentDirectory();
            var credDir = Path.Combine(repoRoot, "Credentials");
            Directory.CreateDirectory(credDir);
            var sb = new StringBuilder();
            sb.AppendLine("# EduTrack default credentials (DEVELOPMENT ONLY)");
            sb.AppendLine();
            sb.AppendLine("> **WARNING:** Dev only. Change before any real use. Do not commit.");
            sb.AppendLine();
            sb.AppendLine("| Role | Email | Password | Purpose | Environment |");
            sb.AppendLine("|---|---|---|---|---|");
            foreach (var it in items)
                sb.AppendLine($"| {it.Role} | {it.Email} | `{it.Password.Replace("|","\\|")}` | {it.Purpose.Replace("|","\\|")} | Development |");
            File.WriteAllText(Path.Combine(credDir, CredFile), sb.ToString(), Encoding.UTF8);

            var readme = new StringBuilder();
            readme.AppendLine("# Credentials (EduTrack, local/dev)");
            readme.AppendLine();
            readme.AppendLine("Generated/updated by `EduTrackDataSeeder` when API runs in Development.");
            readme.AppendLine("- Re-run seeder: start API in Development (idempotent; existing users keep passwords).");
            readme.AppendLine("- Reset password: use a secure admin flow or update DB hash via `PasswordHasher<EdtUser>` (dev only).");
            readme.AppendLine("- Rotate: regenerate accounts/passwords in dev DB as needed.");
            File.WriteAllText(Path.Combine(credDir, CredReadme), readme.ToString(), Encoding.UTF8);
            logger.LogInformation("Wrote EduTrack credentials to {Dir}", credDir);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Could not write EduTrack credentials files.");
        }
    }

    private static string? FindRepoRoot(string start)
    {
        var dir = new DirectoryInfo(start);
        while (dir != null)
        {
            if (File.Exists(Path.Combine(dir.FullName, ".gitignore")) || Directory.Exists(Path.Combine(dir.FullName, ".git")))
                return dir.FullName;
            dir = dir.Parent;
        }
        return null;
    }
}
