# Ecommerce — Frontend

Portal de compras en Angular 21. Consume la API REST del proyecto `../backend`, usa JWT para proteger las rutas de tienda y Tailwind CSS 4 para la interfaz.

## Arquitectura y decisiones

- **Estructura por features:** `features/auth`, `features/products`, `features/cart` y `features/orders` separan páginas, componentes, servicios, modelos y mappers. `shared` reúne piezas reutilizadas como la barra de tienda, el resumen de orden y los toasts.
- **Componentes standalone y rutas lazy:** `app.routes.ts` protege las rutas internas con `authGuard`; cada feature carga sus rutas cuando se visita.
- **Estado de UI:** los componentes usan signals y `computed` para estado local y valores derivados. El login conserva Reactive Forms para validación y envío.
- **Consumo del API:** `AuthService`, `ProductsService`, `CartService` y `OrdersService` encapsulan HTTP; los mappers transforman DTOs del backend a modelos del frontend. El interceptor agrega JWT y el interceptor de errores normaliza respuestas.
- **Fuente de verdad:** el backend confirma stock, totales, descuentos y órdenes. El frontend calcula una estimación para mostrar el resumen, pero presenta los importes devueltos por la API al confirmar.
- **Pago demostrativo:** el selector de método de pago es visual. No se solicitan ni transmiten datos bancarios; confirmar sí crea una orden real y actualiza stock.
- **Envío:** no se solicitan direcciones porque el alcance y los endpoints actuales no incluyen su persistencia.
- **Estilo y feedback:** Tailwind CSS 4 mantiene los estilos en templates; un servicio compartido entrega toasts globales y las transiciones se limitan a navegación/feedback, respetando `prefers-reduced-motion`.

## Requisitos

| Modo | Requisitos |
| --- | --- |
| Desarrollo local | Node.js `^20.19.0`, `^22.12.0` o `>=24.0.0`, npm y Docker Desktop/Compose para backend y PostgreSQL. |
| Desarrollo con todo en Docker | Docker Desktop y Docker Compose. |
| Release | Node.js/npm para compilar; servidor web estático con fallback SPA; backend publicado y PostgreSQL accesible. |

## 1. Desarrollo local

1. Desde `backend/`, levanta PostgreSQL y la API:

   ```bash
   cd ../backend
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

3. Vuelve a `frontend-user-portal/`, instala dependencias y levanta Angular:

   ```bash
   cd ../frontend-user-portal
   npm ci
   npm start
   ```

   Abre `http://localhost:4200/` e inicia sesión con una de las cuentas de prueba de este README.

El origen `http://localhost:4200` está permitido por CORS. Si usas otro puerto, actualiza la allowlist en `backend/api/Program.cs`.

### Desarrollo con todo en Docker

Los Compose están separados por repositorio. Primero levanta el backend con los pasos anteriores y después, desde `frontend-user-portal/`, ejecuta:

```bash
docker compose up -d --build
docker compose logs -f frontend
```

Abre `http://localhost:4201/`. Este Compose usa `Dockerfile.dev` y `ng serve`; no es un despliegue Release. El backend permite este origen local por CORS.

## API y configuración

Los servicios importan `src/environments/environment.ts`. Angular reemplaza ese archivo con `src/environments/environment.development.ts` al ejecutar `npm start`/`ng serve` o compilar con la configuración `development`. Los builds de producción usan `environment.ts`.

```ts
apiUrl: 'http://localhost:5000/api/'
```

El perfil de `dotnet run` directo usa `http://localhost:5206`; si ejecutas el backend así, cambia `apiUrl` en `src/environments/environment.development.ts` a `http://localhost:5206/api/` o configura la API para escuchar en el puerto `5000`.

## 2. Ejecutar sin servidores de desarrollo (Release)

Este modo sirve Angular como archivos estáticos; no ejecuta `ng serve` ni requiere Node.js en el servidor web. El backend también se publica en Release siguiendo `backend/README.md`. Antes de compilar el frontend:

1. Cambia `apiUrl` en `src/environments/environment.ts` por la URL alcanzable del backend (incluido `/api/`).
2. Configura CORS en `backend/api/Program.cs` para permitir el origen real del sitio. La allowlist actual solo permite localhost `4200` y `4201`.
3. Desde `frontend-user-portal/`, instala y compila:

   ```bash
   npm ci
   npm run build -- --configuration production
   ```

4. Publica `dist/frontend-user-portal/browser/` en un servidor estático con HTTPS y fallback de rutas SPA a `index.html`, para que rutas como `/orders/1` funcionen al recargar.

El proyecto no incluye Dockerfile/Compose de producción para frontend o backend. Configura TLS en el hosting/reverse proxy y restringe CORS en la API al origen público del frontend antes de ponerlo en servicio.

## Flujo y rutas

| Ruta | Función |
| --- | --- |
| `/auth/login` | Inicio de sesión; guarda la sesión JWT por medio de `AuthService`. |
| `/products` | Catálogo, búsqueda por nombre/código/SKU/categoría, filtro de disponibilidad y alta al carrito. |
| `/cart` | Consulta, actualización y eliminación de artículos; subtotal y descuento estimado. |
| `/orders/checkout` | Resumen y confirmación; crea una orden real desde el carrito. |
| `/orders` | Historial de órdenes del usuario. |
| `/orders/:serialId` | Detalle de una orden, incluidos sus artículos. |

Las rutas internas están protegidas por `authGuard`. El interceptor adjunta el token a las llamadas protegidas. Los servicios `ProductsService`, `CartService` y `OrdersService` consumen respectivamente `/api/products`, `/api/cart` y `/api/orders`.

## Compra y pago

El checkout **no procesa pagos** ni envía datos bancarios. Las opciones de pago son visuales. Al confirmar, `POST /api/orders` crea una orden real desde el carrito; el backend valida stock, aplica el 10% de descuento si el subtotal supera `$100`, descuenta inventario y vacía el carrito dentro de la transacción.

## Usuarios de desarrollo

Ejecuta primero `POST /api/seed/usuarios` en Swagger/Postman. Credenciales:

| Correo | Contraseña |
| --- | --- |
| `admin@carrito.com` | `Admin123!` |
| `juan@carrito.com` | `User123!` |
| `maria@carrito.com` | `User123!` |

## Build y pruebas

```bash
npm run build
npm test
```

No hay framework e2e configurado en este proyecto. Para validar el flujo integrado, usa la colección `../backend/postman/CarritoCompras.postman_collection.json` o la UI y Swagger del backend.
