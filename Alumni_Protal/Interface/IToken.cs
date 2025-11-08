using AlumniPortal.Models;

namespace AlumniPortal.Interface
{
    public interface IToken
    {
        string GenerateToken(User user);
    }
}
