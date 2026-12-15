import { useEffect, useState } from 'react';
import { extractApiError } from '../services/api';
import { AlertIcon, CloseIcon } from './Icons';

const CAREER_SUGGESTIONS = [
  'Ingeniería de Sistemas',
  'Ingeniería Industrial',
  'Ingeniería Eléctrica',
  'Ingeniería Mecánica',
  'Ingeniería Civil',
  'Ingeniería Química',
  'Ingeniería de Minas',
  'Ingeniería Metalúrgica y de Materiales',
  'Arquitectura',
  'Administración de Empresas',
  'Contabilidad',
  'Economía',
];

const EMPTY_FORM = {
  codigo: '',
  dni: '',
  nombres: '',
  apellidos: '',
  correoElectronico: '',
  carreraProfesional: 'Ingeniería de Sistemas',
};

export default function StudentFormModal({ open, student, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(student);

  useEffect(() => {
    if (!open) return;
    if (student) {
      setForm({
        codigo: student.codigo || '',
        dni: student.dni || '',
        nombres: student.nombres || '',
        apellidos: student.apellidos || '',
        correoElectronico: student.correoElectronico || '',
        carreraProfesional: student.carreraProfesional || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setFieldErrors({});
    setErrorMessage('');
  }, [open, student]);

  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(event) {
      if (event.key === 'Escape' && !submitting) onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  function handleChange(event) {
    const { name, value } = event.target;
    const nextValue = name === 'dni' ? value.replace(/\D/g, '').slice(0, 8) : value;
    setForm((prev) => ({ ...prev, [name]: nextValue }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (errorMessage) setErrorMessage('');
  }

  function validate() {
    const errors = {};
    if (form.codigo.trim().length < 4 || form.codigo.trim().length > 20) {
      errors.codigo = 'El código debe tener entre 4 y 20 caracteres.';
    }
    if (!/^\d{8}$/.test(form.dni.trim())) {
      errors.dni = 'El DNI debe contener exactamente 8 dígitos numéricos.';
    }
    if (form.nombres.trim().length < 2) {
      errors.nombres = 'Ingrese los nombres del estudiante.';
    }
    if (form.apellidos.trim().length < 2) {
      errors.apellidos = 'Ingrese los apellidos del estudiante.';
    }
    const email = form.correoElectronico.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.correoElectronico = 'Ingrese un correo electrónico válido.';
    }
    if (form.carreraProfesional.trim().length < 3) {
      errors.carreraProfesional = 'Indique la carrera profesional.';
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
      await onSave({
        codigo: form.codigo.trim().toUpperCase(),
        dni: form.dni.trim(),
        nombres: form.nombres.trim(),
        apellidos: form.apellidos.trim(),
        correoElectronico: form.correoElectronico.trim().toLowerCase(),
        carreraProfesional: form.carreraProfesional.trim(),
      });
    } catch (err) {
      const serverFields = err.response?.data?.fieldErrors;
      if (serverFields) setFieldErrors(serverFields);
      setErrorMessage(extractApiError(err, 'No se pudo guardar el estudiante.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={() => !submitting && onClose()} role="presentation">
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h3 id="student-modal-title">
              {isEditing ? 'Editar estudiante' : 'Registrar nuevo estudiante'}
            </h3>
            <p>
              {isEditing
                ? `Actualizando datos del código ${student.codigo}`
                : 'Complete todos los campos requeridos por el padrón académico.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Cerrar formulario"
          >
            <CloseIcon className="icon-sm" />
          </button>
        </div>

        {errorMessage && (
          <div className="alert alert-error" role="alert">
            <AlertIcon className="icon-sm" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="st-codigo">Código</label>
              <input
                id="st-codigo"
                name="codigo"
                type="text"
                maxLength={20}
                placeholder="Ej. 2022200427L"
                value={form.codigo}
                onChange={handleChange}
                className={`mono-input ${fieldErrors.codigo ? 'input-error' : ''}`}
              />
              {fieldErrors.codigo && <span className="field-error">{fieldErrors.codigo}</span>}
            </div>

            <div className="field">
              <label htmlFor="st-dni">DNI</label>
              <input
                id="st-dni"
                name="dni"
                type="text"
                inputMode="numeric"
                maxLength={8}
                placeholder="8 dígitos"
                value={form.dni}
                onChange={handleChange}
                className={`mono-input ${fieldErrors.dni ? 'input-error' : ''}`}
              />
              {fieldErrors.dni && <span className="field-error">{fieldErrors.dni}</span>}
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="st-nombres">Nombres</label>
              <input
                id="st-nombres"
                name="nombres"
                type="text"
                maxLength={100}
                placeholder="Ej. Arlette"
                value={form.nombres}
                onChange={handleChange}
                className={fieldErrors.nombres ? 'input-error' : ''}
              />
              {fieldErrors.nombres && <span className="field-error">{fieldErrors.nombres}</span>}
            </div>

            <div className="field">
              <label htmlFor="st-apellidos">Apellidos</label>
              <input
                id="st-apellidos"
                name="apellidos"
                type="text"
                maxLength={100}
                placeholder="Ej. Suárez Román"
                value={form.apellidos}
                onChange={handleChange}
                className={fieldErrors.apellidos ? 'input-error' : ''}
              />
              {fieldErrors.apellidos && <span className="field-error">{fieldErrors.apellidos}</span>}
            </div>
          </div>

          <div className="field">
            <label htmlFor="st-correo">Correo electrónico</label>
            <input
              id="st-correo"
              name="correoElectronico"
              type="email"
              maxLength={150}
              placeholder="e_codigo@uncp.edu.pe"
              value={form.correoElectronico}
              onChange={handleChange}
              className={fieldErrors.correoElectronico ? 'input-error' : ''}
            />
            {fieldErrors.correoElectronico && (
              <span className="field-error">{fieldErrors.correoElectronico}</span>
            )}
          </div>

          <div className="field">
            <label htmlFor="st-carrera">Carrera profesional</label>
            <input
              id="st-carrera"
              name="carreraProfesional"
              type="text"
              list="uncp-carreras"
              maxLength={120}
              placeholder="Seleccione o escriba la carrera"
              value={form.carreraProfesional}
              onChange={handleChange}
              className={fieldErrors.carreraProfesional ? 'input-error' : ''}
            />
            <datalist id="uncp-carreras">
              {CAREER_SUGGESTIONS.map((career) => (
                <option key={career} value={career} />
              ))}
            </datalist>
            {fieldErrors.carreraProfesional && (
              <span className="field-error">{fieldErrors.carreraProfesional}</span>
            )}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? 'Guardando...'
                : isEditing
                  ? 'Guardar cambios'
                  : 'Registrar estudiante'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
