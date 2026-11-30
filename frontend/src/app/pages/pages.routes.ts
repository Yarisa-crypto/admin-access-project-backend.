import { Route } from "@angular/router";
import { UsersComponent } from "./users/users.component";
import { AdminGuard } from "@core/guard/admin.guard";
import { ProjectListComponent } from "./projects/project-list/project-list.component";
import { ProjectFormComponent } from "./projects/project-form/project-form.component";
import { ProjectDetailComponent } from "./projects/project-detail/project-detail.component";

export const PAGES_ROUTE: Route[] = [
  {
    path: "users",
    component: UsersComponent,
    canActivate: [AdminGuard]
  },
  // Proyectos: la lista y el detalle sirven a los dos roles;
  // crear y editar son solo del administrador. "new" va antes de ":id".
  {
    path: "projects",
    component: ProjectListComponent
  },
  {
    path: "projects/new",
    component: ProjectFormComponent,
    canActivate: [AdminGuard]
  },
  {
    path: "projects/:id/edit",
    component: ProjectFormComponent,
    canActivate: [AdminGuard]
  },
  {
    path: "projects/:id",
    component: ProjectDetailComponent
  },
]
