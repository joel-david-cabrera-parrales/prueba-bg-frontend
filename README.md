# Ecommerce — Frontend

Portal de compras en Angular 21. Consume la API REST del proyecto `../prueba-bg-backend`, usa JWT para proteger las rutas de tienda y Tailwind CSS 4 para la interfaz.

## Stack

- Angular 21 con componentes standalone y signals
- TypeScript 5.9
- Tailwind CSS 4 vía PostCSS
- RxJS 7.8
- Angular Router con lazy loading, guards e interceptores
- Reactive Forms para el login
- Vitest para pruebas unitarias
- Docker Compose y `Dockerfile.dev` para desarrollo

## Arquitectura y decisiones

- **Estructura por features:** `features/auth`, `features/products`, `features/cart` y `features/orders` separan páginas, componentes, servicios, modelos y mappers. `shared` reúne piezas reutilizadas como la barra de tienda, el resumen de orden y los toasts; `core` contiene guards e interceptores.
- **Componentes standalone y rutas lazy:** `app.routes.ts` protege las rutas internas con `authGuard` y restringe el acceso al login de usuarios ya autenticados con `guestGuard`; cada feature carga sus rutas cuando se visita.
- **Estado de UI:** los componentes usan signals y `computed` para estado local y valores derivados. El login conserva Reactive Forms para validación y envío.
- **Consumo del API:** `AuthService`, `ProductsService`, `CartService` y `OrdersService` encapsulan HTTP; los mappers transforman DTOs del backend a modelos del frontend. El interceptor de token agrega JWT y el interceptor de errores normaliza las respuestas.
- **Fuente de verdad:** el backend confirma stock, totales, descuentos y órdenes. El frontend calcula una estimación para mostrar el resumen, pero presenta los importes devueltos por la API al confirmar.
- **Pago demostrativo:** el selector de método de pago es visual. No se solicitan ni transmiten datos bancarios; confirmar sí crea una orden real y actualiza stock.
- **Envío:** no se solicitan direcciones porque el alcance y los endpoints actuales no incluyen su persistencia.
- **Estilo y feedback:** Tailwind CSS 4 mantiene los estilos en templates; un servicio compartido entrega toasts globales y las transiciones se limitan a navegación/feedback, respetando `prefers-reduced-motion`.

## Estructura del proyecto

```text
prueba-bg-frontend/
├── src/
│   ├── app/
│   │   ├── core/                          # Guards de sesión y interceptores HTTP
│   │   │   ├── guards/
│   │   │   └── interceptors/
│   │   ├── features/                      # Organización por feature/caso de uso
│   │   │   ├── auth/                      # Login y sesión
│   │   │   ├── products/                  # Catálogo y búsqueda
│   │   │   ├── cart/                      # Carrito y actualización de cantidades
│   │   │   └── orders/                    # Checkout, historial y detalle
│   │   ├── shared/                        # Componentes, modelos, servicios y utilidades
│   │   ├── app.config.ts                  # Providers globales (router, HTTP, interceptores)
│   │   ├── app.routes.ts                  # Rutas raíz con guards y lazy loading
│   │   └── app.ts                         # Componente raíz
│   ├── environments/
│   │   ├── environment.ts                 # Configuración de producción
│   │   └── environment.development.ts     # Configuración de desarrollo
│   ├── styles.css                         # Punto de entrada de Tailwind CSS
│   └── main.ts                            # Bootstrap de Angular
├── public/                                # Recursos estáticos
├── Dockerfile.dev                         # Imagen de desarrollo (ng serve)
├── docker-compose.yml                     # Frontend en Docker para desarrollo
├── angular.json                           # Configuración de build y serve
├── package.json
└── README.md
```

Cada feature en `src/app/features/` sigue la separación `pages`, `components`, `services`, `models` y `mappers`.

## Requisitos por modo

| Modo | Requisitos |
| --- | --- |
| Desarrollo con todo en Docker | Docker Desktop con Docker Compose; el backend y PostgreSQL se levantan desde `../prueba-bg-backend`. |
| Desarrollo local sin Docker | Node.js `^20.19.0`, `^22.12.0` o `>=24.0.0`, npm y un backend accesible en `http://localhost:5000`. |
| Ejecución Release | Node.js/npm para compilar; servidor web estático con fallback SPA; backend publicado y PostgreSQL accesible. |

## 1. Desarrollo con Docker Compose

1. Desde `../prueba-bg-backend/`, levanta PostgreSQL y la API:

   ```bash
   cd ../prueba-bg-backend
   docker compose up -d --build
   docker compose ps
   ```

   La API queda en `http://localhost:5000`; Swagger, en `http://localhost:5000/`.

2. Si es una base nueva, ejecuta desde Swagger o la colección Postman estos seeds:

   ```http
   POST /api/seed/usuarios
   POST /api/seed/productos
   ```

   La semilla de productos es idempotente: las repeticiones omiten SKU/códigos existentes.

3. Desde `prueba-bg-frontend/`, construye y levanta el frontend:

   ```bash
   docker compose up -d --build
   docker compose logs -f frontend
   ```

4. Abre `http://localhost:4201/` e inicia sesión con una de las cuentas de prueba de este README.

URLs locales:

| Servicio | URL |
| --- | --- |
| Frontend en Docker | `http://localhost:4201/` |
| API y Swagger | `http://localhost:5000/` |

Este Compose usa `Dockerfile.dev` y `ng serve`; no es un despliegue Release. Publica el puerto interno `4200` en `4201`, y el backend permite ese origen local por CORS.

## 2. Desarrollo local sin Docker

1. Levanta PostgreSQL y la API siguiendo `../prueba-bg-backend/README.md` (con Docker Compose o `dotnet run`). La configuración por defecto del frontend espera la API en `http://localhost:5000`.

2. Si es una base nueva, ejecuta los seeds:

   ```http
   POST /api/seed/usuarios
   POST /api/seed/productos
   ```

3. Desde `prueba-bg-frontend/`, instala dependencias y levanta Angular:

   ```bash
   npm ci
   npm start
   ```

4. Abre `http://localhost:4200/` e inicia sesión con una de las cuentas de prueba.

El origen `http://localhost:4200` está permitido por CORS. Si usas otro puerto, actualiza la allowlist en `../prueba-bg-backend/api/Program.cs`.

## 3. Ejecución sin servidores de desarrollo (Release)

Este modo sirve Angular como archivos estáticos; no ejecuta `ng serve` ni requiere Node.js en el servidor web. El backend también se publica en Release siguiendo `../prueba-bg-backend/README.md`. Antes de compilar el frontend:

1. Cambia `apiUrl` en `src/environments/environment.ts` por la URL alcanzable del backend (incluido `/api/`).
2. Configura CORS en `../prueba-bg-backend/api/Program.cs` para permitir el origen real del sitio. La allowlist actual solo permite localhost `4200` y `4201`.
3. Desde `prueba-bg-frontend/`, instala y compila:

   ```bash
   npm ci
   npm run build -- --configuration production
   ```

4. Publica `dist/frontend-user-portal/browser/` en un servidor estático con HTTPS y fallback de rutas SPA a `index.html`, para que rutas como `/orders/1` funcionen al recargar.

El proyecto no incluye Dockerfile/Compose de producción para frontend o backend. Configura TLS en el hosting/reverse proxy y restringe CORS en la API al origen público del frontend antes de ponerlo en servicio.

## Inicializar datos de prueba

Con la API levantada, ejecuta estas peticiones desde Swagger o Postman:

```http
POST /api/seed/usuarios
POST /api/seed/productos
```

`POST /api/seed/productos` es idempotente para la semilla estándar: crea los códigos/SKU `PROD-0001` a `PROD-0020` que falten y omite los ya existentes. Una repetición no agrega duplicados.

Usuarios de desarrollo:

| Correo | Contraseña |
| --- | --- |
| `admin@carrito.com` | `Admin123!` |
| `juan@carrito.com` | `User123!` |
| `maria@carrito.com` | `User123!` |

Los endpoints de seed son públicos para facilitar el ejercicio local.

## Flujo y rutas

| Ruta | Función |
| --- | --- |
| `/auth/login` | Inicio de sesión; guarda la sesión JWT por medio de `AuthService`. |
| `/products` | Catálogo, búsqueda por nombre/código/SKU/categoría, filtro de disponibilidad y alta al carrito. |
| `/cart` | Consulta, actualización y eliminación de artículos; subtotal y descuento estimado. |
| `/orders/checkout` | Resumen y confirmación; crea una orden real desde el carrito. |
| `/orders` | Historial de órdenes del usuario. |
| `/orders/:serialId` | Detalle de una orden, incluidos sus artículos. |

Las rutas internas están protegidas por `authGuard`, y `guestGuard` evita que un usuario autenticado vuelva al login. El interceptor de token adjunta el JWT a las llamadas protegidas. Los servicios `ProductsService`, `CartService` y `OrdersService` consumen respectivamente `/api/products`, `/api/cart` y `/api/orders`.

## Compra y pago

El checkout **no procesa pagos** ni envía datos bancarios. Las opciones de pago son visuales. Al confirmar, `POST /api/orders` crea una orden real desde el carrito; el backend valida stock, aplica el 10% de descuento si el subtotal supera `$100`, descuenta inventario y vacía el carrito dentro de la transacción.

## Notas adicionales

- **API y entornos:** los servicios importan `src/environments/environment.ts`. Angular reemplaza ese archivo con `src/environments/environment.development.ts` al ejecutar `npm start`/`ng serve` o compilar con la configuración `development`; los builds de producción usan `environment.ts`.
- **Puerto alterno del backend:** el perfil de `dotnet run` directo usa `http://localhost:5206`. Si ejecutas el backend así, cambia `apiUrl` en `src/environments/environment.development.ts` a `http://localhost:5206/api/` o configura la API para escuchar en el puerto `5000`.
- **CORS:** la API permite por defecto `http://localhost:4200` (Angular local) y `http://localhost:4201` (frontend en Docker). Si usas otro origen, actualiza la política en `../prueba-bg-backend/api/Program.cs` antes de desplegar.
- **Docker/entorno local:** el `Dockerfile.dev` y el Compose incluidos son para desarrollo (`ng serve`), no son imágenes de Release.

## Postman

Importa `../prueba-bg-backend/postman/CarritoCompras.postman_collection.json` y `../prueba-bg-backend/postman/CarritoCompras.local.postman_environment.json`. Usa el orden de flujo: seed usuarios y productos, login, listar productos, agregar al carrito, crear orden y consultar su detalle. La colección guarda el token, el primer `productId` y el `orderSerialId` de la orden creada, y sirve para validar el backend que consume este frontend.

## Build y pruebas

Desde `prueba-bg-frontend/`:

```bash
npm run build
npm test
```

`npm run build` usa la configuración `production` por defecto según `angular.json`. `npm test` ejecuta las pruebas unitarias con Vitest.

No hay framework e2e configurado en este proyecto. Para validar el flujo integrado, usa la colección Postman del backend o la UI junto con Swagger.
