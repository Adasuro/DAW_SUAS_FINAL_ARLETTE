import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { extractApiError } from '../services/api';
import { AlertIcon, CapIcon, EyeIcon, EyeOffIcon, KeyIcon, ShieldIcon } from './Icons';

export default function AuthView({ onNotify }) {
  const { login, register, sessionExpiredNotice, dismissExpiredNotice } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    nombreCompleto: '',
    email: '',
    password: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';

  function switchMode(nextMode) {
    setMode(nextMode);
    setFieldErrors({});
    setErrorMessage('');
    dismissExpiredNotice();
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (errorMessage) setErrorMessage('');
  }

  function validate() {
    const errors = {};
    if (isRegister && form.nombreCompleto.trim().length < 3) {
      errors.nombreCompleto = 'Ingrese su nombre completo (mínimo 3 caracteres).';
    }
    const emailValue = form.email.trim();
    if (!emailValue || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      errors.email = 'Ingrese un correo electrónico válido.';
    }
    if (isRegister) {
      if (form.password.length < 6) {
        errors.password = 'La contraseña debe tener al menos 6 caracteres.';
      }
    } else if (!form.password) {
      errors.password = 'Ingrese su contraseña.';
    }
    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    setErrorMessage('');
    try {
      if (isRegister) {
        await register({
          nombreCompleto: form.nombreCompleto.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
        });
        onNotify?.('Cuenta creada correctamente. Sesión JWT iniciada.', 'success');
      } else {
        await login({
          email: form.email.trim().toLowerCase(),
          password: form.password,
        });
        onNotify?.('Bienvenido al panel de gestión de estudiantes.', 'success');
      }
    } catch (err) {
      const serverFields = err.response?.data?.fieldErrors;
      if (serverFields) {
        setFieldErrors(serverFields);
      }
      setErrorMessage(extractApiError(err, 'No se pudo completar la autenticación.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <aside className="auth-brand-panel">
        <div className="auth-brand-top">
          <div className="brand-mark">
            <CapIcon className="icon-md" />
          </div>
          <div>
            <p className="brand-eyebrow">UNCP · Facultad de Ingeniería de Sistemas</p>
            <h1 className="brand-title">SIGE Académico</h1>
          </div>
        </div>

        <div className="auth-brand-copy">
          <h2>Gestión segura y centralizada de estudiantes</h2>
          <p>
            Plataforma académica desarrollada con Spring Boot, Spring Data JPA, MySQL,
            autenticación stateless JWT y React con Axios.
          </p>
        </div>

        <ul className="auth-feature-list">
          <li>
            <span className="feature-icon"><ShieldIcon className="icon-sm" /></span>
            <div>
              <strong>Seguridad JWT</strong>
              <span>Protección de endpoints REST con tokens Bearer y BCrypt.</span>
            </div>
          </li>
          <li>
            <span className="feature-icon"><KeyIcon className="icon-sm" /></span>
            <div>
              <strong>Persistencia MySQL</strong>
              <span>Control íntegro de códigos, DNI y correos únicos en JPA.</span>
            </div>
          </li>
        </ul>

        <div className="auth-brand-footer">
          <span>Desarrollo de Aplicaciones Web · Semestre IX</span>
          <span>Huancayo, Perú</span>
        </div>
      </aside>

      <main className="auth-form-panel">
        <div className="auth-card">
          <div className="mobile-brand">
            <span className="brand-mark brand-mark-dark">
              <CapIcon className="icon-sm" />
            </span>
            <div>
              <strong>SIGE UNCP</strong>
              <span>Ingeniería de Sistemas</span>
            </div>
          </div>

          <div className="auth-card-header">
            <h2>{isRegister ? 'Crear cuenta' : 'Iniciar sesión'}</h2>
            <p>
              {isRegister
                ? 'Regístrese para obtener un token JWT y administrar estudiantes.'
                : 'Ingrese sus credenciales para acceder al padrón estudiantil.'}
            </p>
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Modo de autenticación">
            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              className={`auth-tab ${!isRegister ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Ingresar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              className={`auth-tab ${isRegister ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Registrarse
            </button>
          </div>

          {sessionExpiredNotice && (
            <div className="alert alert-warning" role="alert">
              <AlertIcon className="icon-sm" />
              <span>Su sesión JWT expiró o no es válida. Vuelva a iniciar sesión.</span>
            </div>
          )}

          {errorMessage && (
            <div className="alert alert-error" role="alert">
              <AlertIcon className="icon-sm" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {isRegister && (
              <div className="field">
                <label htmlFor="nombreCompleto">Nombre completo</label>
                <input
                  id="nombreCompleto"
                  name="nombreCompleto"
                  type="text"
                  autoComplete="name"
                  placeholder="Ej. Arlette Suárez Román"
                  value={form.nombreCompleto}
                  onChange={handleChange}
                  className={fieldErrors.nombreCompleto ? 'input-error' : ''}
                />
                {fieldErrors.nombreCompleto && (
                  <span className="field-error">{fieldErrors.nombreCompleto}</span>
                )}
              </div>
            )}

            <div className="field">
              <label htmlFor="email">Correo electrónico</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="usuario@uncp.edu.pe"
                value={form.email}
                onChange={handleChange}
                className={fieldErrors.email ? 'input-error' : ''}
              />
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
            </div>

            <div className="field">
              <label htmlFor="password">Contraseña</label>
              <div className="password-wrap">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  placeholder={isRegister ? 'Mínimo 6 caracteres' : 'Ingrese su contraseña'}
                  value={form.password}
                  onChange={handleChange}
                  className={fieldErrors.password ? 'input-error' : ''}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <EyeOffIcon className="icon-sm" /> : <EyeIcon className="icon-sm" />}
                </button>
              </div>
              {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting
                ? isRegister
                  ? 'Registrando cuenta...'
                  : 'Verificando credenciales...'
                : isRegister
                  ? 'Registrar e iniciar sesión'
                  : 'Ingresar al sistema'}
            </button>
          </form>

          <p className="auth-switch-hint">
            {isRegister ? '¿Ya tienes una cuenta?' : '¿Aún no tienes una cuenta?'}{' '}
            <button
              type="button"
              className="link-btn"
              onClick={() => switchMode(isRegister ? 'login' : 'register')}
            >
              {isRegister ? 'Inicia sesión aquí' : 'Regístrate ahora'}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
