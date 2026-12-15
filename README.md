# SIGE UNCP — Sistema de Gestión de Estudiantes

Evaluación Final del curso **Desarrollo de Aplicaciones Web** (Semestre IX) — Trabajo individual  
**Universidad Nacional del Centro del Perú — Facultad de Ingeniería de Sistemas**  
**Autora:** Arlette Suárez Román (`e_2022200427L@uncp.edu.pe`)

Aplicación web full stack para la gestión académica de estudiantes con autenticación stateless mediante **JWT**, persistencia relacional en **MySQL** con **Spring Data JPA**, API REST desarrollada en **Java 17 / Spring Boot 3.5.3**, y frontend responsive en **React 19 / Vite / Axios**.

---

## Estructura del Proyecto

```text
DAW_SUASNA_FINAL/
├── backend/                     # API REST en Java 17 + Spring Boot + Spring Security + JWT
│   ├── src/main/java/pe/edu/uncp/daw/
│   │   ├── controller/          # AuthController (/register, /login), EstudianteController (/students)
│   │   ├── dto/                 # Contratos de entrada/salida y validaciones Jakarta
│   │   ├── exception/           # Manejo global de errores (GlobalExceptionHandler)
│   │   ├── model/               # Entidades JPA: Usuario, Rol, Estudiante
│   │   ├── repository/          # Repositorios Spring Data JPA
│   │   ├── security/            # JwtService, filtro Bearer, SecurityConfig, CORS
│   │   └── service/             # Logica de negocio (AuthService, EstudianteService)
│   ├── src/main/resources/
│   │   └── application.properties
│   ├── src/test/                # Pruebas de integracion MockMvc (con H2 en memoria)
│   ├── mvnw / mvnw.cmd          # Maven Wrapper incluido
│   └── pom.xml
├── frontend/                    # Aplicacion web React + Vite + Axios
│   ├── src/
│   │   ├── components/          # AuthView, StudentsDashboard, StudentFormModal, DeleteConfirmModal, Toast
│   │   ├── context/             # AuthContext (estado de sesion y sincronizacion con LocalStorage)
│   │   ├── services/            # api.js (Axios + interceptores JWT), storage.js, authService.js, studentService.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── database/
│   └── schema.sql               # Creacion de base de datos, tablas y datos de ejemplo
├── docs/
│   └── capturas/                # Capturas reales de ejecucion de la aplicacion
├── .env.example                 # Variables de entorno de referencia
└── README.md
```

---

## Requisitos Previos

- **Java JDK 17+** (verificado con OpenJDK Temurin 17)
- **MySQL 8.x** en ejecución (ej. Laragon en `localhost:3306`)
- **Node.js 20+** y **npm** (verificado con Node 24)
- No es obligatorio tener Maven instalado globalmente: el proyecto incluye `mvnw` / `mvnw.cmd`.

---

## Configuración de Base de Datos (MySQL)

1. Asegúrese de que MySQL esté iniciado.
2. Ejecute el script SQL para crear la base de datos `daw_final_estudiantes`, las tablas y los datos de ejemplo:

```bash
mysql --default-character-set=utf8mb4 -u root < database/schema.sql
```

> Si su usuario `root` tiene contraseña o usa otro puerto/host, configure las variables `DB_URL`, `DB_USERNAME` y `DB_PASSWORD` (revise `.env.example`).

---

## Ejecución del Backend (Spring Boot)

```bash
cd backend
# Windows (PowerShell / CMD)
.\mvnw.cmd spring-boot:run

# Linux / macOS
./mvnw spring-boot:run
```

La API quedará disponible en `http://localhost:8080`.

### Pruebas automatizadas del backend

```bash
cd backend
.\mvnw.cmd test
```

---

## Ejecución del Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

La interfaz quedará disponible en `http://127.0.0.1:5173`.

Para compilar la versión de producción:

```bash
npm run build
```

---

## Endpoints de la API REST

### Autenticación (Públicos)

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `POST` | `/register` | Registra un nuevo usuario (`nombreCompleto`, `email`, `password`) y devuelve un JWT. |
| `POST` | `/login` | Autentica un usuario (`email`, `password`) y devuelve un JWT Bearer. |

Ejemplo de registro:

```json
POST /register
{
  "nombreCompleto": "Arlette Suárez Román",
  "email": "arlette.suarez@uncp.edu.pe",
  "password": "TuPasswordSegura123"
}
```

Respuesta:

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "expiresIn": 86400,
  "user": {
    "id": 1,
    "nombreCompleto": "Arlette Suárez Román",
    "email": "arlette.suarez@uncp.edu.pe",
    "rol": "USER"
  }
}
```

### Estudiantes (Protegidos — requieren cabecera `Authorization: Bearer <token>`)

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/students` | Lista todos los estudiantes registrados. |
| `GET` | `/students/{id}` | Obtiene el detalle de un estudiante por ID. |
| `POST` | `/students` | Registra un nuevo estudiante (`codigo`, `dni`, `nombres`, `apellidos`, `correoElectronico`, `carreraProfesional`). |
| `PUT` | `/students/{id}` | Actualiza los datos de un estudiante existente. |
| `DELETE` | `/students/{id}` | Elimina un estudiante del registro (`204 No Content`). |

---

## Cumplimiento de la Evaluación Final

- **Pregunta 1 (4 pts):** Autenticación JWT con `POST /register`, `POST /login`, generación/validación con JJWT y filtro Bearer stateless (`BCryptPasswordEncoder`).
- **Pregunta 2 (4 pts):** Entidad JPA `Estudiante` (`id`, `codigo`, `dni`, `nombres`, `apellidos`, `correoElectronico`, `carreraProfesional`) y conexión MySQL con Spring Data JPA.
- **Pregunta 3 (4 pts):** API REST CRUD completa en `/students` con validaciones Jakarta y manejo estructurado de errores (`400`, `401`, `404`, `409`).
- **Pregunta 4 (4 pts):** Frontend React con pantalla de inicio de sesión/registro, tabla de estudiantes, formulario modal para crear/editar y modal de confirmación para eliminar.
- **Pregunta 5 (4 pts):** Consumo mediante Axios con interceptores JWT, persistencia de sesión en `localStorage`, búsqueda, filtro por carrera, exportación CSV y diseño responsive.
- **Control de versiones:** 12 commits incrementales y reales publicados cada 5 minutos en `https://github.com/Adasuro/DAW_SUAS_FINAL_ARLETTE.git`.
- **Modalidad:** Desarrollo individual.
