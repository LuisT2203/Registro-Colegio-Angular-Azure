# Registro Colegio — Frontend (Angular)

Aplicación web (SPA) para el registro de personal, alumnas, padres/visitantes e ingresos de un colegio. Consume la API REST del [backend](https://github.com/LuisT2203/Registro-Colegio) y funciona como panel de portería y administración.

## Stack

| Tecnología | Versión |
|---|---|
| Angular | 17 |
| TypeScript | 5.4 |
| RxJS | 7.8 |
| Bootstrap | 5.3 |
| ng-select | 12 |
| ApexCharts / ng-apexcharts | para el dashboard de informes |
| ngx-toastr | notificaciones |

## Funcionalidades

- Login con JWT (guarda access + refresh token y **renueva el access token automáticamente** antes de que expire).
- CRUD de trabajadores, alumnas, padres (con vinculación de alumnas) y personas externas.
- Registro de ingresos por tipo (trabajador / padre / externo) con filtros por fecha.
- Registro de salidas de alumnas y encargos.
- Dashboard de informes con horas trabajadas por persona y exportación a PDF/Excel.
- Interfaz responsive: tablas en escritorio y tarjetas en móvil (< 768px).

## Arquitectura

- **`comp/`** — componentes (vistas).
- **`service/`** — servicios con `HttpClient`; los unificados son `persona.service`, `ingreso.service` y `padre-alumna.service`.
- **`model/`** — clases e interfaces TypeScript.
- **`auth.interceptor.ts`** — agrega el header `Authorization: Bearer` a cada request (salvo login y refresh).
- **Guards** — `authGuard` (solo admin), `authUserGuard` y `authenticatedGuard`.

## Rutas principales

| Ruta | Componente | Guard |
|---|---|---|
| `/login` | LoginComponent | authenticatedGuard |
| `/inicio` | InicioComponent (dashboard) | authUserGuard |
| `/Trabajadores` | PersonalcolegioComponent | authGuard |
| `/Alumnas` | AlumnaComponent | authGuard |
| `/Padres` | PpffComponent | authGuard |
| `/Externos` | PersonaexternaComponent | authGuard |
| `/IngresoTrabajador` · `/IngresoPadre` · `/IngresoExterno` | componentes de ingreso | authGuard |
| `/Salidas` | SalidasComponent | authGuard |
| `/Informes` | PCConsultasComponent | authGuard |
| `/Encargo` | EncargoComponent | authUserGuard |

## Cómo correrlo

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Configurar la URL del backend en `src/environments/environment.development.ts`:
   ```ts
   export const environment = { API_URL: 'http://localhost:8080' };
   ```
   (Usar `localhost`, no la IP de la máquina, si se va a correr en otra PC.)
3. Levantar el servidor de desarrollo:
   ```bash
   npm start
   ```
4. Abrir `http://localhost:4200` e ingresar con un usuario del backend (por ejemplo `admin` / `admin123`).

> El backend debe estar corriendo para que el login funcione.

## Build de producción

```bash
npm run build
```

## Autor

**Luis Terán** — Desarrollador Backend Java · Spring Boot + Angular
[GitHub](https://github.com/LuisT2203) · [LinkedIn](https://www.linkedin.com/in/luis-teran-dev/)
