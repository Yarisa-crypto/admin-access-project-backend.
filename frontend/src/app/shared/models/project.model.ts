// Forma de los datos que devuelve el backend en /api/v1/projects

export interface ProjectMember {
  id: number;
  nombre?: string;
  email?: string;
  rol_id?: number;
}

export interface Project {
  id: number;
  nombre: string;
  descripcion: string;
  fecha_creacion: string;
  administrador_id: number;
  administrador?: ProjectMember;
  usuarios?: ProjectMember[];
}

export interface ProjectPayload {
  nombre: string;
  descripcion: string;
}
