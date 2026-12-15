package pe.edu.uncp.daw.dto;

import pe.edu.uncp.daw.model.Estudiante;

import java.time.LocalDateTime;

public record EstudianteResponse(
        Long id,
        String codigo,
        String dni,
        String nombres,
        String apellidos,
        String correoElectronico,
        String carreraProfesional,
        LocalDateTime fechaCreacion,
        LocalDateTime fechaActualizacion
) {
    public static EstudianteResponse fromEntity(Estudiante estudiante) {
        return new EstudianteResponse(
                estudiante.getId(),
                estudiante.getCodigo(),
                estudiante.getDni(),
                estudiante.getNombres(),
                estudiante.getApellidos(),
                estudiante.getCorreoElectronico(),
                estudiante.getCarreraProfesional(),
                estudiante.getFechaCreacion(),
                estudiante.getFechaActualizacion()
        );
    }
}
