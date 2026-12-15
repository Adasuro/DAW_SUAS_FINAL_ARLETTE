package pe.edu.uncp.daw.service;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.uncp.daw.dto.EstudianteRequest;
import pe.edu.uncp.daw.dto.EstudianteResponse;
import pe.edu.uncp.daw.exception.DuplicateResourceException;
import pe.edu.uncp.daw.exception.ResourceNotFoundException;
import pe.edu.uncp.daw.model.Estudiante;
import pe.edu.uncp.daw.repository.EstudianteRepository;

import java.util.List;

@Service
public class EstudianteService {

    private final EstudianteRepository estudianteRepository;

    public EstudianteService(EstudianteRepository estudianteRepository) {
        this.estudianteRepository = estudianteRepository;
    }

    @Transactional(readOnly = true)
    public List<EstudianteResponse> findAll() {
        return estudianteRepository.findAll(Sort.by(Sort.Direction.ASC, "id"))
                .stream()
                .map(EstudianteResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public EstudianteResponse findById(Long id) {
        return EstudianteResponse.fromEntity(getOrThrow(id));
    }

    @Transactional
    public EstudianteResponse create(EstudianteRequest request) {
        String codigo = request.codigo().trim().toUpperCase();
        String dni = request.dni().trim();
        String correo = request.correoElectronico().trim().toLowerCase();

        validateUniqueness(codigo, dni, correo, null);

        Estudiante estudiante = new Estudiante(
                codigo,
                dni,
                request.nombres().trim(),
                request.apellidos().trim(),
                correo,
                request.carreraProfesional().trim()
        );
        return EstudianteResponse.fromEntity(estudianteRepository.save(estudiante));
    }

    @Transactional
    public EstudianteResponse update(Long id, EstudianteRequest request) {
        Estudiante estudiante = getOrThrow(id);

        String codigo = request.codigo().trim().toUpperCase();
        String dni = request.dni().trim();
        String correo = request.correoElectronico().trim().toLowerCase();

        validateUniqueness(codigo, dni, correo, id);

        estudiante.setCodigo(codigo);
        estudiante.setDni(dni);
        estudiante.setNombres(request.nombres().trim());
        estudiante.setApellidos(request.apellidos().trim());
        estudiante.setCorreoElectronico(correo);
        estudiante.setCarreraProfesional(request.carreraProfesional().trim());

        return EstudianteResponse.fromEntity(estudianteRepository.save(estudiante));
    }

    @Transactional
    public void delete(Long id) {
        Estudiante estudiante = getOrThrow(id);
        estudianteRepository.delete(estudiante);
    }

    private Estudiante getOrThrow(Long id) {
        return estudianteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No se encontró el estudiante con ID " + id));
    }

    private void validateUniqueness(String codigo, String dni, String correo, Long excludedId) {
        boolean codigoExists = excludedId == null
                ? estudianteRepository.existsByCodigoIgnoreCase(codigo)
                : estudianteRepository.existsByCodigoIgnoreCaseAndIdNot(codigo, excludedId);
        if (codigoExists) {
            throw new DuplicateResourceException("Ya existe un estudiante registrado con el código " + codigo);
        }

        boolean dniExists = excludedId == null
                ? estudianteRepository.existsByDni(dni)
                : estudianteRepository.existsByDniAndIdNot(dni, excludedId);
        if (dniExists) {
            throw new DuplicateResourceException("Ya existe un estudiante registrado con el DNI " + dni);
        }

        boolean correoExists = excludedId == null
                ? estudianteRepository.existsByCorreoElectronicoIgnoreCase(correo)
                : estudianteRepository.existsByCorreoElectronicoIgnoreCaseAndIdNot(correo, excludedId);
        if (correoExists) {
            throw new DuplicateResourceException("Ya existe un estudiante registrado con el correo " + correo);
        }
    }
}
