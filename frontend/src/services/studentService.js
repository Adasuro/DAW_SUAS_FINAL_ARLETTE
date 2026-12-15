import api from './api';

export async function listStudents() {
  const { data } = await api.get('/students');
  return data;
}

export async function getStudentById(id) {
  const { data } = await api.get(`/students/${id}`);
  return data;
}

export async function createStudent(payload) {
  const { data } = await api.post('/students', payload);
  return data;
}

export async function updateStudent(id, payload) {
  const { data } = await api.put(`/students/${id}`, payload);
  return data;
}

export async function deleteStudent(id) {
  await api.delete(`/students/${id}`);
}
