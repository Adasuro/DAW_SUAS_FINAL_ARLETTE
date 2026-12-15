import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { extractApiError } from '../services/api';
import { formatTokenPreview } from '../services/storage';
import { createStudent, deleteStudent, listStudents, updateStudent } from '../services/studentService';
import DeleteConfirmModal from './DeleteConfirmModal';
import {
  AlertIcon,
  BuildingIcon,
  CapIcon,
  DownloadIcon,
  EditIcon,
  KeyIcon,
  LogoutIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  UsersIcon,
} from './Icons';
import StudentFormModal from './StudentFormModal';

function buildCsvContent(rows) {
  const header = ['ID', 'Código', 'DNI', 'Nombres', 'Apellidos', 'Correo electrónico', 'Carrera profesional'];
  const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const lines = [
    header.map(escape).join(','),
    ...rows.map((s) =>
      [s.id, s.codigo, s.dni, s.nombres, s.apellidos, s.correoElectronico, s.carreraProfesional]
        .map(escape)
        .join(',')
    ),
  ];
  return '\uFEFF' + lines.join('\r\n');
}

export default function StudentsDashboard({ onNotify }) {
  const { user, token, logout } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCareer, setSelectedCareer] = useState('ALL');

  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingTarget, setDeletingTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await listStudents();
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.response?.status !== 401) {
        setLoadError(extractApiError(err, 'No se pudo cargar la lista de estudiantes.'));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const careers = useMemo(() => {
    const set = new Set(students.map((s) => s.carreraProfesional).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      const matchesCareer = selectedCareer === 'ALL' || s.carreraProfesional === selectedCareer;
      if (!matchesCareer) return false;
      if (!q) return true;
      return [s.codigo, s.dni, s.nombres, s.apellidos, s.correoElectronico, s.carreraProfesional]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(q));
    });
  }, [students, searchQuery, selectedCareer]);

  const userInitials = useMemo(() => {
    const base = user?.nombreCompleto || user?.email || 'U';
    return base
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');
  }, [user]);

  function openCreateModal() {
    setEditingStudent(null);
    setFormOpen(true);
  }

  function openEditModal(student) {
    setEditingStudent(student);
    setFormOpen(true);
  }

  async function handleSaveStudent(payload) {
    if (editingStudent) {
      const updated = await updateStudent(editingStudent.id, payload);
      setStudents((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      onNotify?.(`Estudiante ${updated.codigo} actualizado correctamente.`, 'success');
    } else {
      const created = await createStudent(payload);
      setStudents((prev) => [...prev, created]);
      onNotify?.(`Estudiante ${created.codigo} registrado correctamente.`, 'success');
    }
    setFormOpen(false);
    setEditingStudent(null);
  }

  async function handleConfirmDelete() {
    if (!deletingTarget) return;
    setDeleting(true);
    try {
      await deleteStudent(deletingTarget.id);
      setStudents((prev) => prev.filter((item) => item.id !== deletingTarget.id));
      onNotify?.(`Estudiante ${deletingTarget.codigo} eliminado del padrón.`, 'success');
      setDeletingTarget(null);
    } catch (err) {
      if (err.response?.status !== 401) {
        onNotify?.(extractApiError(err, 'No se pudo eliminar el estudiante.'), 'error');
      }
    } finally {
      setDeleting(false);
    }
  }

  function handleExportCsv() {
    if (filteredStudents.length === 0) return;
    const blob = new Blob([buildCsvContent(filteredStudents)], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'estudiantes_uncp.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify?.(`Exportados ${filteredStudents.length} estudiantes a CSV.`, 'success');
  }

  return (
    <div className="dashboard-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-brand">
            <span className="brand-mark brand-mark-dark">
              <CapIcon className="icon-sm" />
            </span>
            <div>
              <span className="topbar-title">SIGE UNCP</span>
              <span className="topbar-subtitle">Facultad de Ingeniería de Sistemas</span>
            </div>
          </div>

          <div className="topbar-right">
            <div className="user-chip" title={user?.email || ''}>
              <span className="user-avatar">{userInitials}</span>
              <div className="user-meta">
                <strong>{user?.nombreCompleto || 'Usuario'}</strong>
                <span>{user?.email || ''}</span>
              </div>
            </div>
            <button type="button" className="btn btn-ghost-sm" onClick={logout}>
              <LogoutIcon className="icon-xs" />
              <span>Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="page-header">
          <div>
            <p className="page-eyebrow">Desarrollo de Aplicaciones Web · API REST + JWT</p>
            <h1>Padrón de Estudiantes</h1>
            <p className="page-subtitle">
              Administre registros académicos en tiempo real con autenticación protegida mediante LocalStorage y Axios.
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <PlusIcon className="icon-sm" />
            <span>Nuevo estudiante</span>
          </button>
        </section>

        <section className="stats-grid" aria-label="Resumen del padrón">
          <article className="stat-card">
            <div className="stat-icon stat-icon-green">
              <UsersIcon className="icon-sm" />
            </div>
            <div>
              <span className="stat-label">Total de estudiantes</span>
              <strong className="stat-value">{students.length}</strong>
            </div>
          </article>

          <article className="stat-card">
            <div className="stat-icon stat-icon-gold">
              <BuildingIcon className="icon-sm" />
            </div>
            <div>
              <span className="stat-label">Carreras profesionales</span>
              <strong className="stat-value">{careers.length}</strong>
            </div>
          </article>

          <article className="stat-card">
            <div className="stat-icon stat-icon-slate">
              <KeyIcon className="icon-sm" />
            </div>
            <div className="stat-token-wrap">
              <span className="stat-label">Sesión JWT (LocalStorage)</span>
              <strong className="stat-token" title={token || ''}>
                {formatTokenPreview(token)}
              </strong>
            </div>
          </article>
        </section>

        <section className="panel">
          <div className="toolbar">
            <div className="search-box">
              <SearchIcon className="icon-sm search-icon" />
              <input
                type="search"
                placeholder="Buscar por código, DNI, nombre, correo o carrera..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Buscar estudiantes"
              />
            </div>

            <div className="toolbar-controls">
              <select
                value={selectedCareer}
                onChange={(e) => setSelectedCareer(e.target.value)}
                aria-label="Filtrar por carrera profesional"
                className="select-input"
              >
                <option value="ALL">Todas las carreras</option>
                {careers.map((career) => (
                  <option key={career} value={career}>
                    {career}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleExportCsv}
                disabled={filteredStudents.length === 0}
              >
                <DownloadIcon className="icon-xs" />
                <span>Exportar CSV</span>
              </button>
            </div>
          </div>

          {loadError && (
            <div className="panel-alert">
              <div className="alert alert-error">
                <AlertIcon className="icon-sm" />
                <span>{loadError}</span>
              </div>
              <button type="button" className="btn btn-secondary" onClick={fetchStudents}>
                Reintentar
              </button>
            </div>
          )}

          {loading ? (
            <div className="state-box">
              <div className="spinner" aria-hidden="true" />
              <p>Cargando estudiantes desde la API REST...</p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="state-box">
              <div className="empty-icon">
                <UsersIcon className="icon-md" />
              </div>
              <h3>
                {students.length === 0
                  ? 'Aún no hay estudiantes registrados'
                  : 'Sin coincidencias para la búsqueda'}
              </h3>
              <p>
                {students.length === 0
                  ? 'Registre el primer estudiante para comenzar a gestionar el padrón académico.'
                  : 'Pruebe con otro término de búsqueda o limpie el filtro de carrera profesional.'}
              </p>
              {students.length === 0 ? (
                <button type="button" className="btn btn-primary" onClick={openCreateModal}>
                  <PlusIcon className="icon-sm" />
                  <span>Registrar estudiante</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCareer('ALL');
                  }}
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="table-wrap">
                <table className="students-table">
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>DNI</th>
                      <th>Nombres y Apellidos</th>
                      <th>Correo electrónico</th>
                      <th>Carrera profesional</th>
                      <th className="th-actions">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((student) => (
                      <tr key={student.id}>
                        <td data-label="Código">
                          <span className="code-pill">{student.codigo}</span>
                        </td>
                        <td data-label="DNI" className="mono">
                          {student.dni}
                        </td>
                        <td data-label="Estudiante">
                          <div className="student-name-cell">
                            <strong>{student.apellidos},</strong> {student.nombres}
                          </div>
                        </td>
                        <td data-label="Correo">
                          <span className="email-text">{student.correoElectronico}</span>
                        </td>
                        <td data-label="Carrera">
                          <span className="career-pill">{student.carreraProfesional}</span>
                        </td>
                        <td data-label="Acciones" className="td-actions">
                          <div className="row-actions">
                            <button
                              type="button"
                              className="action-btn action-edit"
                              onClick={() => openEditModal(student)}
                              title="Editar estudiante"
                              aria-label={`Editar a ${student.nombres} ${student.apellidos}`}
                            >
                              <EditIcon className="icon-xs" />
                              <span>Editar</span>
                            </button>
                            <button
                              type="button"
                              className="action-btn action-delete"
                              onClick={() => setDeletingTarget(student)}
                              title="Eliminar estudiante"
                              aria-label={`Eliminar a ${student.nombres} ${student.apellidos}`}
                            >
                              <TrashIcon className="icon-xs" />
                              <span>Eliminar</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="panel-footer">
                <span>
                  Mostrando <strong>{filteredStudents.length}</strong> de{' '}
                  <strong>{students.length}</strong> estudiantes registrados
                </span>
                <span className="footer-tag">Spring Boot · MySQL · JWT Bearer</span>
              </div>
            </>
          )}
        </section>
      </main>

      <StudentFormModal
        open={formOpen}
        student={editingStudent}
        onClose={() => {
          setFormOpen(false);
          setEditingStudent(null);
        }}
        onSave={handleSaveStudent}
      />

      <DeleteConfirmModal
        student={deletingTarget}
        deleting={deleting}
        onCancel={() => setDeletingTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
