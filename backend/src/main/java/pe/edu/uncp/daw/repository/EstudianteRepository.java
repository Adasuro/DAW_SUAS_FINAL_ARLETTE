package pe.edu.uncp.daw.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.edu.uncp.daw.model.Estudiante;

public interface EstudianteRepository extends JpaRepository<Estudiante, Long> {

    boolean existsByCodigoIgnoreCase(String codigo);

    boolean existsByDni(String dni);

    boolean existsByCorreoElectronicoIgnoreCase(String correoElectronico);

    boolean existsByCodigoIgnoreCaseAndIdNot(String codigo, Long id);

    boolean existsByDniAndIdNot(String dni, Long id);

    boolean existsByCorreoElectronicoIgnoreCaseAndIdNot(String correoElectronico, Long id);
}
