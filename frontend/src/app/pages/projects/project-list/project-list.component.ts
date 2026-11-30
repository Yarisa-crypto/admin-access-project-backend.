import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { AuthService } from '@core/service/auth.service';
import { ProjectsService } from 'app/services/projects/projects.service';
import { Project } from '@shared/models/project.model';
import Swal from 'sweetalert2';

// Una sola pantalla para los dos roles:
// el administrador gestiona sus proyectos y el usuario solo ve en los que participa.
@Component({
  selector: 'app-project-list',
  imports: [
    BreadcrumbComponent,
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTableModule,
    MatTooltipModule
  ],
  templateUrl: './project-list.component.html',
  styleUrl: './project-list.component.scss'
})
export class ProjectListComponent implements OnInit {

  esAdmin = false;
  cargando = false;
  columnas: string[] = [];
  breadscrums = [{ title: '', items: [] as string[], active: '' }];

  dataSource = new MatTableDataSource<Project>([]);
  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

  constructor(
    private readonly projectsService: ProjectsService,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly snackBar: MatSnackBar,
    private readonly cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.esAdmin = this.authService.getRoleInfoByToken()?.roleId === 1;

    this.breadscrums = [{
      title: this.esAdmin ? 'Gestión de proyectos' : 'Mis proyectos',
      items: [],
      active: this.esAdmin ? 'Proyectos que administro' : 'Proyectos donde participo'
    }];

    this.columnas = this.esAdmin
      ? ['nombre', 'descripcion', 'fecha', 'asignados', 'acciones']
      : ['nombre', 'descripcion', 'fecha', 'administrador', 'acciones'];

    // El buscador compara solo nombre y descripción
    this.dataSource.filterPredicate = (p, texto) =>
      `${p.nombre} ${p.descripcion}`.toLowerCase().includes(texto);
    this.dataSource.paginator = this.paginator;

    this.cargarProyectos();
  }

  cargarProyectos(): void {
    this.cargando = true;
    const peticion = this.esAdmin
      ? this.projectsService.getAdminProjects()
      : this.projectsService.getMyProjects();

    peticion.subscribe({
      next: (res) => {
        this.dataSource.data = res.projects;
        this.cargando = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.cargando = false;
        this.avisar(err.error?.message || 'No se pudieron cargar los proyectos');
        this.cdr.markForCheck();
      }
    });
  }

  buscar(evento: Event): void {
    const texto = (evento.target as HTMLInputElement).value;
    this.dataSource.filter = texto.trim().toLowerCase();
    this.paginator.firstPage();
  }

  verDetalle(proyecto: Project): void {
    this.router.navigate(['/page/projects', proyecto.id]);
  }

  editar(proyecto: Project): void {
    this.router.navigate(['/page/projects', proyecto.id, 'edit']);
  }

  eliminar(proyecto: Project): void {
    Swal.fire({
      title: '¿Eliminar proyecto?',
      html: `Se eliminará <b>${proyecto.nombre}</b> y se retirarán sus usuarios asignados.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#d33'
    }).then((resultado) => {
      if (!resultado.isConfirmed) {
        return;
      }
      this.projectsService.deleteProject(proyecto.id).subscribe({
        next: (res) => {
          this.avisar(res.message);
          this.cargarProyectos();
        },
        error: (err) => this.avisar(err.error?.message || 'No se pudo eliminar el proyecto')
      });
    });
  }

  private avisar(mensaje: string): void {
    this.snackBar.open(mensaje, 'Cerrar', { duration: 4000 });
  }
}
