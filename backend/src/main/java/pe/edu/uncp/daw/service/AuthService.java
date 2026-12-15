package pe.edu.uncp.daw.service;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.uncp.daw.dto.AuthResponse;
import pe.edu.uncp.daw.dto.LoginRequest;
import pe.edu.uncp.daw.dto.RegisterRequest;
import pe.edu.uncp.daw.dto.UserSummary;
import pe.edu.uncp.daw.exception.DuplicateResourceException;
import pe.edu.uncp.daw.model.Rol;
import pe.edu.uncp.daw.model.Usuario;
import pe.edu.uncp.daw.repository.UsuarioRepository;
import pe.edu.uncp.daw.security.JwtService;

import java.util.List;
import java.util.Map;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(UsuarioRepository usuarioRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtService jwtService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (usuarioRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Ya existe una cuenta registrada con el correo: " + email);
        }

        Usuario usuario = new Usuario(
                request.nombreCompleto().trim(),
                email,
                passwordEncoder.encode(request.password()),
                Rol.USER
        );
        Usuario saved = usuarioRepository.save(usuario);

        UserDetails userDetails = new User(
                saved.getEmail(),
                saved.getPassword(),
                List.of(new SimpleGrantedAuthority("ROLE_" + saved.getRol().name()))
        );
        String token = jwtService.generateToken(userDetails, buildClaims(saved));
        return AuthResponse.bearer(token, jwtService.getExpirationSeconds(), toSummary(saved));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.password())
        );

        Usuario usuario = usuarioRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalStateException("Usuario autenticado no encontrado en la base de datos"));

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String token = jwtService.generateToken(userDetails, buildClaims(usuario));
        return AuthResponse.bearer(token, jwtService.getExpirationSeconds(), toSummary(usuario));
    }

    private Map<String, Object> buildClaims(Usuario usuario) {
        return Map.of(
                "uid", usuario.getId(),
                "nombre", usuario.getNombreCompleto(),
                "rol", usuario.getRol().name()
        );
    }

    private UserSummary toSummary(Usuario usuario) {
        return new UserSummary(
                usuario.getId(),
                usuario.getNombreCompleto(),
                usuario.getEmail(),
                usuario.getRol().name()
        );
    }
}
