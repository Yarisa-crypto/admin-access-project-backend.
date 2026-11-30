import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '@core/service/auth.service';
import { ProjectsService } from 'app/services/projects/projects.service';

// Inicio: muestra quién inició sesión, su rol (leído del token) y cuántos proyectos tiene.
@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule],
})
export class MainComponent implements OnInit {

  nombre = '';
  email = '';
  rol = '';
  esAdmin = false;
  totalProyectos: number | null = null;

  constructor(
    private readonly authService: AuthService,
    private readonly projectsService: ProjectsService,
    private readonly cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    const datos = this.authService.getAuthFromSessionStorage();
    const rolInfo = this.authService.getRoleInfoByToken();

    this.nombre = datos?.nombre ?? '';
    this.email = datos?.email ?? '';
    this.rol = rolInfo?.roleName ?? 'Sin rol';
    this.esAdmin = rolInfo?.roleId === 1;

    const peticion = this.esAdmin
      ? this.projectsService.getAdminProjects()
      : this.projectsService.getMyProjects();

    peticion.subscribe({
      next: (res) => {
        this.totalProyectos = res.projects.length;
        this.cdr.markForCheck();
      },
      error: () => {
        this.totalProyectos = 0;
        this.cdr.markForCheck();
      }
    });
  }
}
