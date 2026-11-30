import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from '@core/models/config';
import { Project, ProjectPayload } from '@shared/models/project.model';
import { Observable } from 'rxjs';

// Todas las peticiones del módulo de proyectos.
// El token lo agrega el JwtInterceptor de la plantilla.
@Injectable({
  providedIn: 'root'
})
export class ProjectsService {

  private readonly apiProjects = `${URL_SERVICIOS}/api/v1/projects`;

  constructor(private readonly http: HttpClient) { }

  // Administrador: proyectos que él administra
  getAdminProjects(): Observable<{ message: string; projects: Project[] }> {
    return this.http.get<{ message: string; projects: Project[] }>(this.apiProjects);
  }

  // Usuario: proyectos donde está asignado
  getMyProjects(): Observable<{ message: string; projects: Project[] }> {
    return this.http.get<{ message: string; projects: Project[] }>(`${this.apiProjects}/mine`);
  }

  // Detalle con administrador y usuarios asignados
  getProject(id: number): Observable<{ message: string; project: Project }> {
    return this.http.get<{ message: string; project: Project }>(`${this.apiProjects}/${id}`);
  }

  createProject(data: ProjectPayload): Observable<{ message: string; project: Project }> {
    return this.http.post<{ message: string; project: Project }>(`${this.apiProjects}/create`, data);
  }

  updateProject(id: number, data: ProjectPayload): Observable<{ message: string; project: Project }> {
    return this.http.put<{ message: string; project: Project }>(`${this.apiProjects}/update/${id}`, data);
  }

  deleteProject(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiProjects}/delete/${id}`);
  }

  assignUsers(proyectoId: number, usuariosIds: number[]): Observable<{ message: string; asignados: number[]; yaEstaban: number[] }> {
    return this.http.post<{ message: string; asignados: number[]; yaEstaban: number[] }>(
      `${this.apiProjects}/associate`,
      { proyecto_id: proyectoId, usuarios_ids: usuariosIds }
    );
  }

  // DELETE con cuerpo: el backend recibe proyecto_id y usuario_id en el body
  removeUser(proyectoId: number, usuarioId: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiProjects}/disassociate`, {
      body: { proyecto_id: proyectoId, usuario_id: usuarioId }
    });
  }
}
