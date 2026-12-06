using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EduTrack_api.Data.School.Migrations
{
    /// <inheritdoc />
    public partial class EduTrack_InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "edutrack");

            migrationBuilder.CreateTable(
                name: "edt_classes",
                schema: "edutrack",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    Filiere = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_edt_classes", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "edt_settings",
                schema: "edutrack",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Threshold = table.Column<int>(type: "integer", nullable: false, defaultValue: 5),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_edt_settings", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "edt_users",
                schema: "edutrack",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    Email = table.Column<string>(type: "character varying(320)", maxLength: 320, nullable: false),
                    PasswordHash = table.Column<string>(type: "text", nullable: false),
                    Role = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    IsActive = table.Column<bool>(type: "boolean", nullable: false, defaultValue: true),
                    ClassId = table.Column<Guid>(type: "uuid", nullable: true),
                    ChildId = table.Column<Guid>(type: "uuid", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_edt_users", x => x.Id);
                    table.ForeignKey(
                        name: "FK_edt_users_edt_classes_ClassId",
                        column: x => x.ClassId,
                        principalSchema: "edutrack",
                        principalTable: "edt_classes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "FK_edt_users_edt_users_ChildId",
                        column: x => x.ChildId,
                        principalSchema: "edutrack",
                        principalTable: "edt_users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "edt_notifications",
                schema: "edutrack",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    Title = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: false),
                    Date = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Read = table.Column<bool>(type: "boolean", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_edt_notifications", x => x.Id);
                    table.ForeignKey(
                        name: "FK_edt_notifications_edt_users_UserId",
                        column: x => x.UserId,
                        principalSchema: "edutrack",
                        principalTable: "edt_users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "edt_refresh_tokens",
                schema: "edutrack",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    TokenHash = table.Column<string>(type: "character varying(512)", maxLength: 512, nullable: false),
                    ExpiresAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    RevokedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    ReplacedByTokenHash = table.Column<string>(type: "text", nullable: true),
                    CreatedByIp = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_edt_refresh_tokens", x => x.Id);
                    table.ForeignKey(
                        name: "FK_edt_refresh_tokens_edt_users_UserId",
                        column: x => x.UserId,
                        principalSchema: "edutrack",
                        principalTable: "edt_users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "edt_subjects",
                schema: "edutrack",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    Coef = table.Column<decimal>(type: "numeric(6,2)", nullable: false),
                    Semester = table.Column<int>(type: "integer", nullable: false),
                    TeacherId = table.Column<Guid>(type: "uuid", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_edt_subjects", x => x.Id);
                    table.ForeignKey(
                        name: "FK_edt_subjects_edt_users_TeacherId",
                        column: x => x.TeacherId,
                        principalSchema: "edutrack",
                        principalTable: "edt_users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "edt_absences",
                schema: "edutrack",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    StudentId = table.Column<Guid>(type: "uuid", nullable: false),
                    SubjectId = table.Column<Guid>(type: "uuid", nullable: false),
                    Date = table.Column<DateOnly>(type: "date", nullable: false),
                    Kind = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Status = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    Reason = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_edt_absences", x => x.Id);
                    table.ForeignKey(
                        name: "FK_edt_absences_edt_subjects_SubjectId",
                        column: x => x.SubjectId,
                        principalSchema: "edutrack",
                        principalTable: "edt_subjects",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_edt_absences_edt_users_StudentId",
                        column: x => x.StudentId,
                        principalSchema: "edutrack",
                        principalTable: "edt_users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "edt_grades",
                schema: "edutrack",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    StudentId = table.Column<Guid>(type: "uuid", nullable: false),
                    SubjectId = table.Column<Guid>(type: "uuid", nullable: false),
                    Type = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Value = table.Column<decimal>(type: "numeric(5,2)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_edt_grades", x => x.Id);
                    table.ForeignKey(
                        name: "FK_edt_grades_edt_subjects_SubjectId",
                        column: x => x.SubjectId,
                        principalSchema: "edutrack",
                        principalTable: "edt_subjects",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_edt_grades_edt_users_StudentId",
                        column: x => x.StudentId,
                        principalSchema: "edutrack",
                        principalTable: "edt_users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "edt_timetable_sessions",
                schema: "edutrack",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ClassId = table.Column<Guid>(type: "uuid", nullable: false),
                    SubjectId = table.Column<Guid>(type: "uuid", nullable: false),
                    TeacherId = table.Column<Guid>(type: "uuid", nullable: false),
                    Day = table.Column<int>(type: "integer", nullable: false),
                    Slot = table.Column<int>(type: "integer", nullable: false),
                    Room = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_edt_timetable_sessions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_edt_timetable_sessions_edt_classes_ClassId",
                        column: x => x.ClassId,
                        principalSchema: "edutrack",
                        principalTable: "edt_classes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_edt_timetable_sessions_edt_subjects_SubjectId",
                        column: x => x.SubjectId,
                        principalSchema: "edutrack",
                        principalTable: "edt_subjects",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_edt_timetable_sessions_edt_users_TeacherId",
                        column: x => x.TeacherId,
                        principalSchema: "edutrack",
                        principalTable: "edt_users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_edt_absences_Date",
                schema: "edutrack",
                table: "edt_absences",
                column: "Date");

            migrationBuilder.CreateIndex(
                name: "IX_edt_absences_StudentId",
                schema: "edutrack",
                table: "edt_absences",
                column: "StudentId");

            migrationBuilder.CreateIndex(
                name: "IX_edt_absences_SubjectId",
                schema: "edutrack",
                table: "edt_absences",
                column: "SubjectId");

            migrationBuilder.CreateIndex(
                name: "IX_edt_classes_Name",
                schema: "edutrack",
                table: "edt_classes",
                column: "Name");

            migrationBuilder.CreateIndex(
                name: "IX_edt_grades_StudentId_SubjectId_Type",
                schema: "edutrack",
                table: "edt_grades",
                columns: new[] { "StudentId", "SubjectId", "Type" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_edt_grades_SubjectId",
                schema: "edutrack",
                table: "edt_grades",
                column: "SubjectId");

            migrationBuilder.CreateIndex(
                name: "IX_edt_notifications_UserId_Date",
                schema: "edutrack",
                table: "edt_notifications",
                columns: new[] { "UserId", "Date" });

            migrationBuilder.CreateIndex(
                name: "IX_edt_refresh_tokens_TokenHash",
                schema: "edutrack",
                table: "edt_refresh_tokens",
                column: "TokenHash",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_edt_refresh_tokens_UserId",
                schema: "edutrack",
                table: "edt_refresh_tokens",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_edt_subjects_Semester",
                schema: "edutrack",
                table: "edt_subjects",
                column: "Semester");

            migrationBuilder.CreateIndex(
                name: "IX_edt_subjects_TeacherId",
                schema: "edutrack",
                table: "edt_subjects",
                column: "TeacherId");

            migrationBuilder.CreateIndex(
                name: "IX_edt_timetable_sessions_ClassId",
                schema: "edutrack",
                table: "edt_timetable_sessions",
                column: "ClassId");

            migrationBuilder.CreateIndex(
                name: "IX_edt_timetable_sessions_Day",
                schema: "edutrack",
                table: "edt_timetable_sessions",
                column: "Day");

            migrationBuilder.CreateIndex(
                name: "IX_edt_timetable_sessions_SubjectId",
                schema: "edutrack",
                table: "edt_timetable_sessions",
                column: "SubjectId");

            migrationBuilder.CreateIndex(
                name: "IX_edt_timetable_sessions_TeacherId",
                schema: "edutrack",
                table: "edt_timetable_sessions",
                column: "TeacherId");

            migrationBuilder.CreateIndex(
                name: "IX_edt_users_ChildId",
                schema: "edutrack",
                table: "edt_users",
                column: "ChildId");

            migrationBuilder.CreateIndex(
                name: "IX_edt_users_ClassId",
                schema: "edutrack",
                table: "edt_users",
                column: "ClassId");

            migrationBuilder.CreateIndex(
                name: "IX_edt_users_Email",
                schema: "edutrack",
                table: "edt_users",
                column: "Email",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "edt_absences",
                schema: "edutrack");

            migrationBuilder.DropTable(
                name: "edt_grades",
                schema: "edutrack");

            migrationBuilder.DropTable(
                name: "edt_notifications",
                schema: "edutrack");

            migrationBuilder.DropTable(
                name: "edt_refresh_tokens",
                schema: "edutrack");

            migrationBuilder.DropTable(
                name: "edt_settings",
                schema: "edutrack");

            migrationBuilder.DropTable(
                name: "edt_timetable_sessions",
                schema: "edutrack");

            migrationBuilder.DropTable(
                name: "edt_subjects",
                schema: "edutrack");

            migrationBuilder.DropTable(
                name: "edt_users",
                schema: "edutrack");

            migrationBuilder.DropTable(
                name: "edt_classes",
                schema: "edutrack");
        }
    }
}
