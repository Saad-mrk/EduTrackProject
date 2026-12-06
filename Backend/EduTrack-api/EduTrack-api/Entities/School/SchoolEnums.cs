namespace EduTrack_api.Entities.School;

public enum EdtRole
{
    ADMIN = 0,
    TEACHER = 1,
    STUDENT = 2,
    PARENT = 3
}

public enum EdtAbsenceKind
{
    Absent = 0,
    Retard = 1
}

public enum EdtAbsenceStatus
{
    NonJustifiee = 0,
    EnAttente = 1,
    Justifiee = 2
}
