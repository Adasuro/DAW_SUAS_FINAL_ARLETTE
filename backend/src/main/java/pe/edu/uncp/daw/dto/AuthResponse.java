package pe.edu.uncp.daw.dto;

public record AuthResponse(
        String token,
        String tokenType,
        long expiresIn,
        UserSummary user
) {
    public static AuthResponse bearer(String token, long expiresIn, UserSummary user) {
        return new AuthResponse(token, "Bearer", expiresIn, user);
    }
}
