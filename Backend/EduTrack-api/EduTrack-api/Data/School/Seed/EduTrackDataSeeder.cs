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

        // Ensure default class and settings
        var cls = await db.Classes.FirstOrDefaultAsync(c => c.Name == "INFO-1A");
        if (cls == null)
        {
            cls = new EdtClass { Name = "INFO-1A", Filiere = "Informatique" };
            db.Classes.Add(cls);
            await db.SaveChangesAsync();
        }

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

        // STUDENT
        var student = await EnsureUserAsync(db, hasher, "student@edutrack.com", "Yassine El Amrani", EdtRole.STUDENT, cls.Id, null, logger);
        created.Add(("STUDENT", student.Email, GetOrEnv("SEED_EDT_STUDENT_PASSWORD", "Student"), "Default student account (dev)."));

        // PARENT linked to student
        var parent = await EnsureUserAsync(db, hasher, "parent@edutrack.com", "Karim El Amrani", EdtRole.PARENT, null, student.Id, logger);
        created.Add(("PARENT", parent.Email, GetOrEnv("SEED_EDT_PARENT_PASSWORD", "Parent"), "Default parent linked to default student (dev)."));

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
