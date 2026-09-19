import { Routes } from '@angular/router';
import { PersonalcolegioComponent } from './comp/personalcolegio/personalcolegio.component';
import { PpffComponent } from './comp/ppff/ppff.component';
import { PersonaexternaComponent } from './comp/personaexterna/personaexterna.component';
import { InicioComponent } from './comp/inicio/inicio.component';
import { IngresoPersonalComponent } from './comp/ingreso-personal/ingreso-personal.component';
import { IngresoPpffComponent } from './comp/ingreso-ppff/ingreso-ppff.component';
import { IngresoPersonaexternaComponent } from './comp/ingreso-personaexterna/ingreso-personaexterna.component';
import { LoginComponent } from './comp/login/login.component';
import { RegistroComponent } from './comp/registro/registro.component';
import { authGuard } from './auth.guard';
import { authenticatedGuard } from './authenticated.guard';
import { EncargoComponent } from './comp/encargo/encargo.component';
import { authUserGuard } from './auth-user.guard';
import { SalidasComponent } from './comp/salidas/salidas.component';
import { PCConsultasComponent } from './comp/pcconsultas/pcconsultas.component';
import { AlumnaComponent } from './comp/alumna/alumna.component';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent, canActivate: [authenticatedGuard] },
  { path: 'registro', component: RegistroComponent, canActivate: [authUserGuard] },
  { path: 'Trabajadores', component: PersonalcolegioComponent, canActivate: [authGuard] },
  { path: 'Alumnas', component: AlumnaComponent, canActivate: [authGuard] },
  { path: 'Padres', component: PpffComponent, canActivate: [authGuard] },
  { path: 'Externos', component: PersonaexternaComponent, canActivate: [authGuard] },
  { path: 'IngresoTrabajador', component: IngresoPersonalComponent, canActivate: [authGuard] },
  { path: 'IngresoPadre', component: IngresoPpffComponent, canActivate: [authGuard] },
  { path: 'IngresoExterno', component: IngresoPersonaexternaComponent, canActivate: [authGuard] },
  { path: 'inicio', component: InicioComponent, canActivate: [authUserGuard] },
  { path: 'Encargo', component: EncargoComponent, canActivate: [authUserGuard] },
  { path: 'Salidas', component: SalidasComponent, canActivate: [authGuard] },
  { path: 'Informes', component: PCConsultasComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '/login' }
];
