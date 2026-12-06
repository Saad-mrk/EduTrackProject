using EduTrack_api.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System.Text;

namespace EduTrack_api.Data.Seed;

public static class DatabaseSeeder
{
    private const string CredentialsDir = @"C:\Users\USER\Desktop\DEVops\Credentials";
    private const string CredentialsFile = @"C:\Users\USER\Desktop\DEVops\Credentials\default-credentials.md";
    private const string CredentialsReadmeFile = @"C:\Users\USER\Desktop\DEVops\Credentials\README.md";

    public static async Task SeedAsync(IServiceProvider services, IWebHostEnvironment env, ILogger logger)
    {
        if (!env.IsDevelopment())
        {
            logger.LogInformation("Database seeder skipped (not Development).");
            return;
        }

        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<PortfolioDbContext>();

        await db.Database.MigrateAsync();

        var hasher = new PasswordHasher<AdminUser>();

        // Roles
        var adminRole = await EnsureRoleAsync(db, "admin", "Administrator");
        var editorRole = await EnsureRoleAsync(db, "editor", "Editor");

        // Permissions (from DB README examples)
        var permContentRead = await EnsurePermissionAsync(db, "content.read", "Read content");
        var permContentPublish = await EnsurePermissionAsync(db, "content.publish", "Publish content");
        var permMediaManage = await EnsurePermissionAsync(db, "media.manage", "Manage media");

        await EnsureRolePermissionAsync(db, adminRole.Id, permContentRead.Id);
        await EnsureRolePermissionAsync(db, adminRole.Id, permContentPublish.Id);
        await EnsureRolePermissionAsync(db, adminRole.Id, permMediaManage.Id);
        await EnsureRolePermissionAsync(db, editorRole.Id, permContentRead.Id);

        await db.SaveChangesAsync();

        var createdAccounts = new List<SeededAccountInfo>();

        // Default admin (super admin)
        var adminEmail = "admin@edutrack.local";
        var adminPassword = GetOrGeneratePassword("SEED_ADMIN_PASSWORD", "Admin");
        var adminUser = await EnsureAdminUserAsync(db, hasher, adminEmail, "Default Admin", adminPassword, logger);
        await EnsureAdminUserRoleAsync(db, adminUser.Id, adminRole.Id);
        createdAccounts.Add(new SeededAccountInfo(
            Role: "admin (Super Admin)",
            UsernameOrEmail: adminEmail,
            Password: adminPassword,
            Purpose: "Full CMS/admin access (seeded).",
            AppliesTo: "Development/Staging",
            MustChangeOnFirstLogin: "No (column not present in model)"));

        // Default editor
        var editorEmail = "editor@edutrack.local";
        var editorPassword = GetOrGeneratePassword("SEED_EDITOR_PASSWORD", "Editor");
        var editorUser = await EnsureAdminUserAsync(db, hasher, editorEmail, "Default Editor", editorPassword, logger);
        await EnsureAdminUserRoleAsync(db, editorUser.Id, editorRole.Id);
        createdAccounts.Add(new SeededAccountInfo(
            Role: "editor",
            UsernameOrEmail: editorEmail,
            Password: editorPassword,
            Purpose: "Content editing (read + limited publish per seeded permissions).",
            AppliesTo: "Development/Staging",
            MustChangeOnFirstLogin: "No (column not present in model)"));

        await db.SaveChangesAsync();

        WriteCredentialsFiles(createdAccounts, logger);
        logger.LogInformation("Database seeding completed (idempotent).");
    }

    private static async Task<Role> EnsureRoleAsync(PortfolioDbContext db, string code, string name)
    {
        var existing = await db.Roles.FirstOrDefaultAsync(r => r.Code == code);
        if (existing != null)
            return existing;
        var role = new Role { Code = code, Name = name };
        db.Roles.Add(role);
        await db.SaveChangesAsync();
        return role;
    }

    private static async Task<Permission> EnsurePermissionAsync(PortfolioDbContext db, string code, string desc)
    {
        var existing = await db.Permissions.FirstOrDefaultAsync(p => p.Code == code);
        if (existing != null)
            return existing;
        var perm = new Permission { Code = code, Description = desc };
        db.Permissions.Add(perm);
        await db.SaveChangesAsync();
        return perm;
    }

    private static async Task EnsureRolePermissionAsync(PortfolioDbContext db, Guid roleId, Guid permId)
    {
        var exists = await db.RolePermissions.AnyAsync(rp => rp.RoleId == roleId && rp.PermissionId == permId);
        if (exists) return;
        db.RolePermissions.Add(new RolePermission { RoleId = roleId, PermissionId = permId, GrantedAt = DateTime.UtcNow });
    }

    private static async Task<AdminUser> EnsureAdminUserAsync(PortfolioDbContext db, PasswordHasher<AdminUser> hasher, string email, string displayName, string password, ILogger logger)
    {
        var existing = await db.AdminUsers.FirstOrDefaultAsync(u => u.Email == email);
        if (existing != null)
        {
            logger.LogInformation("Admin user {Email} already exists; password not changed.", email);
            return existing;
        }

        var user = new AdminUser
        {
            Email = email,
            DisplayName = displayName,
            IsActive = true,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };
        user.PasswordHash = hasher.HashPassword(user, password);
        db.AdminUsers.Add(user);
        await db.SaveChangesAsync();
        logger.LogInformation("Created admin user {Email}.", email);
        return user;
    }

    private static async Task EnsureAdminUserRoleAsync(PortfolioDbContext db, Guid userId, Guid roleId)
    {
        var exists = await db.AdminUserRoles.AnyAsync(ur => ur.AdminUserId == userId && ur.RoleId == roleId);
        if (exists) return;
        db.AdminUserRoles.Add(new AdminUserRole { AdminUserId = userId, RoleId = roleId, AssignedAt = DateTime.UtcNow });
    }

    private static string GetOrGeneratePassword(string envVar, string label)
    {
        var fromEnv = Environment.GetEnvironmentVariable(envVar);
        if (!string.IsNullOrWhiteSpace(fromEnv))
            return fromEnv.Trim();
        return GenerateStrongPassword(18);
    }

    private static string GenerateStrongPassword(int length)
    {
        const string upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
        const string lower = "abcdefghijkmnpqrstuvwxyz";
        const string digits = "23456789";
        const string symbols = "!@#$%*+-=?";
        var all = upper + lower + digits + symbols;
        var rng = System.Security.Cryptography.RandomNumberGenerator.Create();
        var bytes = new byte[length];
        rng.GetBytes(bytes);
        var chars = new char[length];
        chars[0] = upper[bytes[0] % upper.Length];
        chars[1] = lower[bytes[1] % lower.Length];
        chars[2] = digits[bytes[2] % digits.Length];
        chars[3] = symbols[bytes[3] % symbols.Length];
        for (var i = 4; i < length; i++)
            chars[i] = all[bytes[i] % all.Length];
        // shuffle
        for (var i = length - 1; i > 0; i--)
        {
            var j = bytes[i % bytes.Length] % (i + 1);
            (chars[i], chars[j]) = (chars[j], chars[i]);
        }
        return new string(chars);
    }

    private static void WriteCredentialsFiles(List<SeededAccountInfo> accounts, ILogger logger)
    {
        try
        {
            Directory.CreateDirectory(CredentialsDir);

            var sb = new StringBuilder();
            sb.AppendLine("# Default credentials (DEVELOPMENT ONLY)");
            sb.AppendLine();
            sb.AppendLine("> **WARNING:** These credentials are for local/development use only. **Change them before any real deployment. Never commit this folder to a public repository.** Rotate passwords immediately if exposed.");
            sb.AppendLine();
            sb.AppendLine("| Role | Username/Email | Password | Purpose | Applies to (environment) | Must change on first login |");
            sb.AppendLine("|---|---|---|---|---|---|");
            foreach (var a in accounts)
            {
                sb.AppendLine($"| {EscapeMd(a.Role)} | {EscapeMd(a.UsernameOrEmail)} | `{EscapeMd(a.Password)}` | {EscapeMd(a.Purpose)} | {EscapeMd(a.AppliesTo)} | {EscapeMd(a.MustChangeOnFirstLogin)} |");
            }
            sb.AppendLine();
            sb.AppendLine("## Notes");
            sb.AppendLine("- Passwords are generated at runtime by the seeder when not provided via environment variables (`SEED_ADMIN_PASSWORD`, `SEED_EDITOR_PASSWORD`).");
            sb.AppendLine("- **Plaintext passwords are written ONLY to this file.** Do not copy them into source code, `appsettings*.json`, logs, or commit history.");
            sb.AppendLine("- **Production:** Create accounts separately using a secure secret manager; do not reuse these seeded accounts.");

            File.WriteAllText(CredentialsFile, sb.ToString(), Encoding.UTF8);

            var readme = new StringBuilder();
            readme.AppendLine("# Credentials (local/dev)");
            readme.AppendLine();
            readme.AppendLine("This folder stores **development-only** seeded account credentials produced by the backend seeder.");
            readme.AppendLine();
            readme.AppendLine("## Files");
            readme.AppendLine("- `default-credentials.md` — table of seeded accounts and passwords (generated/updated by seeder runs in Development).");
            readme.AppendLine();
            readme.AppendLine("## How accounts are created");
            readme.AppendLine("1. Run the API in **Development** environment (e.g. `ASPNETCORE_ENVIRONMENT=Development`).");
            readme.AppendLine("2. On startup, `DatabaseSeeder` runs: applies migrations, ensures roles/permissions, creates missing admin users with hashed passwords, and writes/overwrites `default-credentials.md` with the passwords used for **newly created** users in that run.");
            readme.AppendLine();
            readme.AppendLine("## Re-run the seeder");
            readme.AppendLine("- Start the API again in Development. The seeder is **idempotent**: existing roles/permissions/users are not duplicated; existing users keep their current password (seeder does not overwrite hashes for existing users).");
            readme.AppendLine();
            readme.AppendLine("## Reset a password");
            readme.AppendLine("- Preferred: implement an admin password reset flow in the API (not included in this task).");
            readme.AppendLine("- Manual (dev only): update `admin_users.password_hash` in the database using the same `PasswordHasher<AdminUser>` logic, or delete the user row and re-run seeder (will recreate with a newly generated password written to credentials file).");
            readme.AppendLine();
            readme.AppendLine("## Rotate credentials");
            readme.AppendLine("- Delete or rotate entries in production systems; for dev, you may remove users/roles from DB and re-run seeder, then update any stored passwords.");
            readme.AppendLine();
            readme.AppendLine("## Security");
            readme.AppendLine("- If this folder is inside a Git repository, ensure it is listed in `.gitignore`. Do **not** commit real credentials.");
            readme.AppendLine("- Treat `default-credentials.md` as sensitive even in development.");

            File.WriteAllText(CredentialsReadmeFile, readme.ToString(), Encoding.UTF8);
            logger.LogInformation("Wrote credentials files to {Dir}", CredentialsDir);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Could not write credentials files to {Dir}", CredentialsDir);
        }
    }

    private static string EscapeMd(string s) => s.Replace("|", "\\|").Replace("\r", " ").Replace("\n", " ");

    private sealed record SeededAccountInfo(string Role, string UsernameOrEmail, string Password, string Purpose, string AppliesTo, string MustChangeOnFirstLogin);
}
