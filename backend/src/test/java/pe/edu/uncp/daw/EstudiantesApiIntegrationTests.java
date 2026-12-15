package pe.edu.uncp.daw;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class EstudiantesApiIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void studentsEndpointRejectsUnauthenticatedRequests() throws Exception {
        mockMvc.perform(get("/students"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status", is(401)))
                .andExpect(jsonPath("$.error", is("No autorizado")));
    }

    @Test
    void studentsEndpointRejectsInvalidJwt() throws Exception {
        mockMvc.perform(get("/students")
                        .header("Authorization", "Bearer token-invalido-xyz"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void fullAuthAndStudentCrudLifecycleWorks() throws Exception {
        // 1. Registro de usuario
        String registerPayload = objectMapper.writeValueAsString(Map.of(
                "nombreCompleto", "Arlette Suarez Roman",
                "email", "arlette.test@uncp.edu.pe",
                "password", "ClaveSegura2026"
        ));
        mockMvc.perform(post("/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token", notNullValue()))
                .andExpect(jsonPath("$.tokenType", is("Bearer")))
                .andExpect(jsonPath("$.user.email", is("arlette.test@uncp.edu.pe")));

        // 2. Registro duplicado devuelve 409
        mockMvc.perform(post("/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isConflict());

        // 3. Login con credenciales incorrectas devuelve 401
        String badLoginPayload = objectMapper.writeValueAsString(Map.of(
                "email", "arlette.test@uncp.edu.pe",
                "password", "Incorrecta"
        ));
        mockMvc.perform(post("/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(badLoginPayload))
                .andExpect(status().isUnauthorized());

        // 4. Login valido devuelve token JWT
        String loginPayload = objectMapper.writeValueAsString(Map.of(
                "email", "arlette.test@uncp.edu.pe",
                "password", "ClaveSegura2026"
        ));
        MvcResult loginResult = mockMvc.perform(post("/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", notNullValue()))
                .andReturn();

        JsonNode loginJson = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = loginJson.get("token").asText();
        String bearer = "Bearer " + token;

        // 5. Validacion de estudiante con DNI invalido devuelve 400
        String invalidStudent = objectMapper.writeValueAsString(Map.of(
                "codigo", "2022200999Z",
                "dni", "123",
                "nombres", "Luis",
                "apellidos", "Perez",
                "correoElectronico", "correo-invalido",
                "carreraProfesional", "Ingenieria de Sistemas"
        ));
        mockMvc.perform(post("/students")
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidStudent))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.dni", notNullValue()))
                .andExpect(jsonPath("$.fieldErrors.correoElectronico", notNullValue()));

        // 6. Crear estudiante
        String createStudent = objectMapper.writeValueAsString(Map.of(
                "codigo", "2022200999z",
                "dni", "70011223",
                "nombres", "Lucia Andrea",
                "apellidos", "Torres Gomez",
                "correoElectronico", "LUCIA.TORRES@uncp.edu.pe",
                "carreraProfesional", "Ingenieria de Sistemas"
        ));
        MvcResult createdResult = mockMvc.perform(post("/students")
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createStudent))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.codigo", is("2022200999Z")))
                .andExpect(jsonPath("$.correoElectronico", is("lucia.torres@uncp.edu.pe")))
                .andReturn();

        long studentId = objectMapper.readTree(createdResult.getResponse().getContentAsString()).get("id").asLong();

        // 7. Listar estudiantes
        mockMvc.perform(get("/students")
                        .header("Authorization", bearer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id", is((int) studentId)));

        // 8. Actualizar estudiante
        String updateStudent = objectMapper.writeValueAsString(Map.of(
                "codigo", "2022200999Z",
                "dni", "70011223",
                "nombres", "Lucia Andrea",
                "apellidos", "Torres Quispe",
                "correoElectronico", "lucia.torres@uncp.edu.pe",
                "carreraProfesional", "Ingenieria Industrial"
        ));
        mockMvc.perform(put("/students/" + studentId)
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateStudent))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.apellidos", is("Torres Quispe")))
                .andExpect(jsonPath("$.carreraProfesional", is("Ingenieria Industrial")));

        // 9. Eliminar estudiante
        mockMvc.perform(delete("/students/" + studentId)
                        .header("Authorization", bearer))
                .andExpect(status().isNoContent());

        // 10. Verificar lista vacia y 404 al consultar ID eliminado
        mockMvc.perform(get("/students")
                        .header("Authorization", bearer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));

        mockMvc.perform(get("/students/" + studentId)
                        .header("Authorization", bearer))
                .andExpect(status().isNotFound());
    }
}
