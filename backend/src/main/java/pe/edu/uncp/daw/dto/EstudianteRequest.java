package pe.edu.uncp.daw.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record EstudianteRequest(
        @NotBlank(message = "El código de estudiante es obligatorio")
        @Size(min = 4, max = 20, message = "El código debe tener entre 4 y 20 caracteres")
        String codigo,

        @NotBlank(message = "El DNI es obligatorio")
        @Pattern(regexp = "^\\d{8}$", message = "El DNI debe contener exactamente 8 dígitos numéricos")
        String dni,

        @NotBlank(message = "Los nombres son obligatorios")
        @Size(min = 2, max = 100, message = "Los nombres deben tener entre 2 y 100 caracteres")
        String nombres,

        @NotBlank(message = "Los apellidos son obligatorios")
        @Size(min = 2, max = 100, message = "Los apellidos deben tener entre 2 y 100 caracteres")
        String apellidos,

        @NotBlank(message = "El correo electrónico es obligatorio")
        @Email(message = "Ingrese un correo electrónico válido")
        @Size(max = 150, message = "El correo electrónico no debe superar los 150 caracteres")
        String correoElectronico,

        @NotBlank(message = "La carrera profesional es obligatoria")
        @Size(min = 3, max = 120, message = "La carrera profesional debe tener entre 3 y 120 caracteres")
        String carreraProfesional
) {
}
