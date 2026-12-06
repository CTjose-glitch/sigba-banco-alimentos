# Alimenta y Comparte

Sistema web para controlar donaciones de alimentos y registrar su entrega a familias necesitadas.
**React (Vite, funciones flecha) · Express · PostgreSQL**

## Estructura

```
alimenta-y-comparte/
├── database/                 → PostgreSQL
│   ├── schema.sql            tablas y reglas (CHECK, FK, índices)
│   └── seed.sql              datos de ejemplo + cuentas de prueba
├── backend/                  → API Express
│   ├── .env.example          copiar a .env
│   └── src/
│       ├── server.js         arranque (conecta a la BD y escucha)
│       ├── app.js            middlewares globales y rutas
│       ├── config/           env.js (variables) · db.js (pool y transacciones)
│       ├── middleware/       auth.js (JWT y roles) · errores.js
│       ├── utils/            validar.js · mailer.js · errores.js · asyncHandler.js
│       ├── routes/           una ruta por recurso (solo URL + permisos)
│       └── controllers/      la lógica de cada recurso y las reglas de negocio
└── frontend/                 → React
    ├── public/hero.png       ← TU IMAGEN DE BIENVENIDA (PNG con fondo transparente es lo ideal)
    └── src/
        ├── main.jsx · App.jsx    arranque y mapa de rutas
        ├── api/cliente.js        todas las llamadas al backend
        ├── context/              AuthContext (sesión, rol, perfil)
        ├── hooks/                useFormulario
        ├── utils/                formato.js · rutas.js
        ├── styles/               base.css · componentes.css · paginas.css
        ├── components/           Header, Footer, PerfilMini, HeroImagen, tablas, campos…
        └── pages/
            ├── Home.jsx                         bienvenida + apoyo solidario
            ├── auth/                            Login, Registro, OlvideContrasena
            ├── donador/                         Donar, Postular
            ├── voluntario/                      Inicio, Entregas, Donaciones
            └── admin/                           Inicio, Peticiones, Reportes, Inventario, Historial
```

## Cómo ejecutarlo

**1) Base de datos** (la base `alimenta_comparte` ya debe existir)

- Opción A, automática: configura `backend/.env` y ejecuta `cd backend && npm run db:init`.
- Opción B, en pgAdmin: clic derecho en `alimenta_comparte` → *Query Tool* → abre `database/schema.sql` → ejecutar (F5); luego lo mismo con `database/seed.sql`.

**2) Backend** (http://localhost:4000)
```bash
cd backend
cp .env.example .env      # pon tu contraseña de PostgreSQL en DATABASE_URL
npm install
npm run dev               # debe decir: API lista en http://localhost:4000/api
```

**3) Frontend** (http://localhost:5173), en otra terminal
```bash
cd frontend
npm install
npm run dev
```

> Si Vite muestra `ECONNREFUSED` en `/api/...`, el backend no está corriendo o no pudo conectarse a PostgreSQL.

## Cuentas de prueba

| Rol | Usuario | Contraseña |
|---|---|---|
| Administrador | `admin` | `Admin123!` |
| Voluntario | `voluntario1` | `123456` |
| Donador | `donador1` | `123456` |

## Roles y flujo

1. **Donador** registra una donación → queda *pendiente* y ve las sedes donde entregarla.
2. **Voluntario** confirma la recepción (entra al inventario) o registra una donación en mano.
3. El donador puede postular a apoyo (*Postular aquí*). El **administrador** aprueba o rechaza
   (al rechazar, la respuesta se envía al correo del postulante).
4. Lo aprobado llega a **Entregas** del voluntario, quien registra la entrega.
5. El administrador ve las entregas de las últimas 2 semanas en su bienvenida y el historial completo en `/admin/historial`.

"Ser voluntario" cambia el rol del donador a voluntario; "Donador" en su encabezado lo devuelve.

## Reglas de negocio (backend/src/controllers/entregas.controller.js)

- No se entregan productos **vencidos**.
- No se entrega **más de lo disponible** (se descuenta del inventario en una transacción).
- No se repite la entrega a una misma familia dentro de `DIAS_ENTRE_ENTREGAS` (15 por defecto).
- Alerta de **próximo a vencer** a `DIAS_ALERTA_VENCIMIENTO` días (7 por defecto).

## Correos

Sin SMTP en `.env`, los correos (recuperar contraseña, aprobación, rechazo) se imprimen en la consola del backend.
