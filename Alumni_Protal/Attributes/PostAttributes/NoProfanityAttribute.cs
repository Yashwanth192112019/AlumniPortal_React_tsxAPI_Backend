using System.ComponentModel.DataAnnotations;

public class NoProfanityAttribute : ValidationAttribute
{
    private readonly string[] _bannedWords = { "badword1", "badword2", "xxx", "idiot" };

    public override bool IsValid(object value)
    {
        if (value == null) return true;
        var content = value.ToString().ToLower();

        return !_bannedWords.Any(bw => content.Contains(bw));
    }
}
