using EduTrack_api.Entities.School;

namespace EduTrack.Api.Tests;

public class AbsenceStatusMappingTests
{
    [Fact]
    public void EdtAbsenceStatus_HasExpectedValues()
    {
        Assert.Equal(0, (int)EdtAbsenceStatus.NonJustifiee);
        Assert.Equal(1, (int)EdtAbsenceStatus.EnAttente);
        Assert.Equal(2, (int)EdtAbsenceStatus.Justifiee);
    }

    [Fact]
    public void EdtAbsenceKind_HasExpectedValues()
    {
        Assert.Equal(0, (int)EdtAbsenceKind.Absent);
        Assert.Equal(1, (int)EdtAbsenceKind.Retard);
    }
}
