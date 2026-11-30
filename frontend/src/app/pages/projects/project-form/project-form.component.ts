import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { ProjectsService } from 'app/services/projects/projects.service';

// Página de formulario: /page/projects/new crea y /page/projects/:id/edit edita.
@Component({
  selector: 'app-project-form',
  imports: [
    BreadcrumbComponent,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './project-form.component.html'
})
export class ProjectFormComponent implements OnInit {

  formulario!: FormGroup;
  proyectoId: number | null = null;
  guardando = false;
  cargando = false;
  breadscrums = [{ title: 'Nuevo proyecto', items: ['Proyectos'], active: 'Crear' }];

  constructor(
    private readonly fb: FormBuilder,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly projectsService: ProjectsService,
    private readonly snackBar: MatSnackBar,
    private readonly cdr: ChangeDetectorRef
  ) { }

  get esEdicion(): boolean {
    return this.proyectoId !== null;
  }

  ngOnInit(): void {
    this.formulario = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      descripcion: ['', [Validators.required, Validators.maxLength(255)]]
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.proyectoId = Number(id);
      this.breadscrums = [{ title: 'Editar proyecto', items: ['Proyectos'], active: 'Editar' }];
      this.cargarProyecto();
    }
  }

  private cargarProyecto(): void {
    this.cargando = true;
    this.projectsService.getProject(this.proyectoId!).subscribe({
      next: (res) => {
        this.formulario.patchValue({
          nombre: res.project.nombre,
          descripcion: res.project.descripcion
        });
        this.cargando = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.snackBar.open(err.error?.message || 'No se encontró el proyecto', 'Cerrar', { duration: 4000 });
        this.router.navigate(['/page/projects']);
      }
    });
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const datos = {
      nombre: this.formulario.value.nombre.trim(),
      descripcion: this.formulario.value.descripcion.trim()
    };
    this.guardando = true;

    const peticion = this.esEdicion
      ? this.projectsService.updateProject(this.proyectoId!, datos)
      : this.projectsService.createProject(datos);

    peticion.subscribe({
      next: (res) => {
        this.snackBar.open(res.message, 'Cerrar', { duration: 4000 });
        // Después de crear se va al detalle para poder asignar usuarios de una vez
        this.router.navigate(['/page/projects', res.project.id]);
      },
      error: (err) => {
        this.guardando = false;
        this.snackBar.open(err.error?.message || 'No se pudo guardar el proyecto', 'Cerrar', { duration: 4000 });
        this.cdr.markForCheck();
      }
    });
  }

  cancelar(): void {
    if (this.esEdicion) {
      this.router.navigate(['/page/projects', this.proyectoId]);
    } else {
      this.router.navigate(['/page/projects']);
    }
  }
}
