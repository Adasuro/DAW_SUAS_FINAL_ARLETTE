package pe.edu.uncp.daw.dto;

public record UserSummary(
        Long id,
        String nombreCompleto,
        String email,
        String rol
) {
}
