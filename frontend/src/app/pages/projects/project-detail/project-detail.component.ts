import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { AuthService } from '@core/service/auth.service';
import { ProjectsService } from 'app/services/projects/projects.service';
import { UsersService } from 'app/services/users/users.service';
import { Project, ProjectMember } from '@shared/models/project.model';
import Swal from 'sweetalert2';

// Detalle del proyecto: datos, usuarios asignados y, para el administrador,
// un panel para asignar varios usuarios a la vez y un botón para retirar cada uno.
@Component({
  selector: 'app-project-detail',
  imports: [
    BreadcrumbComponent,
    DatePipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatSnackBarModule,
    MatTableModule,
    MatTooltipModule
  ],
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.scss'
})
export class ProjectDetailComponent implements OnInit {

  proyecto: Project | null = null;
  esAdmin = false;
  cargando = true;
  asignando = false;
  breadscrums = [{ title: 'Detalle del proyecto', items: ['Proyectos'], active: 'Detalle' }];

  // Usuarios del administrador que todavía no están en el proyecto
  disponibles: ProjectMember[] = [];
  private todosMisUsuarios: ProjectMember[] = [];
  seleccion = new FormControl<number[]>([], { nonNullable: true });

  columnasAsignados: string[] = [];

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly projectsService: ProjectsService,
    private readonly usersService: UsersService,
    private readonly authService: AuthService,
    private readonly snackBar: MatSnackBar,
    private readonly cdr: ChangeDetectorRef
  ) { }

  get asignados(): ProjectMember[] {
    return this.proyecto?.usuarios ?? [];
  }

  ngOnInit(): void {
    this.esAdmin = this.authService.getRoleInfoByToken()?.roleId === 1;
    this.columnasAsignados = this.esAdmin ? ['nombre', 'email', 'quitar'] : ['nombre', 'email'];

    this.cargarProyecto();
    if (this.esAdmin) {
      this.cargarMisUsuarios();
    }
  }

  private get id(): number {
    return Number(this.route.snapshot.paramMap.get('id'));
  }

  cargarProyecto(): void {
    this.projectsService.getProject(this.id).subscribe({
      next: (res) => {
        this.proyecto = res.project;
        this.cargando = false;
        this.calcularDisponibles();
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.avisar(err.error?.message || 'No se pudo abrir el proyecto');
        this.router.navigate(['/page/projects']);
      }
    });
  }

  private cargarMisUsuarios(): void {
    this.usersService.getAllUserByAdministrator().subscribe({
      next: (res) => {
        this.todosMisUsuarios = res.users ?? [];
        this.calcularDisponibles();
        this.cdr.markForCheck();
      },
      error: () => this.avisar('No se pudo cargar la lista de usuarios')
    });
  }

  private calcularDisponibles(): void {
    const yaAsignados = new Set(this.asignados.map(u => u.id));
    this.disponibles = this.todosMisUsuarios.filter(u => !yaAsignados.has(u.id));
  }

  asignar(): void {
    const ids = this.seleccion.value;
    if (!this.proyecto || ids.length === 0) {
      return;
    }
    this.asignando = true;
    this.projectsService.assignUsers(this.proyecto.id, ids).subscribe({
      next: (res) => {
        const n = res.asignados.length;
        this.avisar(n === 1 ? 'Se asignó 1 usuario' : `Se asignaron ${n} usuarios`);
        this.seleccion.setValue([]);
        this.asignando = false;
        this.cargarProyecto();
      },
      error: (err) => {
        this.asignando = false;
        this.avisar(err.error?.message || 'No se pudo asignar');
        this.cdr.markForCheck();
      }
    });
  }

  quitar(usuario: ProjectMember): void {
    if (!this.proyecto) {
      return;
    }
    const proyectoId = this.proyecto.id;
    Swal.fire({
      title: '¿Retirar usuario?',
      html: `<b>${usuario.nombre}</b> dejará de participar en este proyecto.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, retirar',
      cancelButtonText: 'Cancelar'
    }).then((r) => {
      if (!r.isConfirmed) {
        return;
      }
      this.projectsService.removeUser(proyectoId, usuario.id).subscribe({
        next: (res) => {
          this.avisar(res.message);
          this.cargarProyecto();
        },
        error: (err) => this.avisar(err.error?.message || 'No se pudo retirar el usuario')
      });
    });
  }

  editar(): void {
    this.router.navigate(['/page/projects', this.id, 'edit']);
  }

  volver(): void {
    this.router.navigate(['/page/projects']);
  }

  private avisar(mensaje: string): void {
    this.snackBar.open(mensaje, 'Cerrar', { duration: 4000 });
  }
}
