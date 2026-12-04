# Taller de Desarrollo Frontend & Backend for Frontend (BFF)

Aplicación desacoplada compuesta por un cliente web en **React 19 + Material UI (MUI) + Bootstrap Grid** y una capa intermedia **Backend for Frontend (BFF) en NestJS + Axios**, que consume y adapta los **Indicadores Económicos de Chile** desde la API pública [`mindicador.cl`](https://mindicador.cl/api).

## Arquitectura General

```text
[ Cliente Web / React 19 + MUI + Bootstrap Grid ]
               │               ▲
       (JSON)  │               │  DTOs Adaptados (*ClientDto)
               ▼               │
       [ Capa BFF / NestJS + @nestjs/axios ]
               │               ▲
       (JSON)  │               │  DTOs Externos Originales (*ApiDto)
               ▼               │
    [ API REST Pública Externa: mindicador.cl ]
```

### Decisiones de Diseño

- **Desacoplamiento estricto:** El frontend (`frontend-client/src/services/bffClient.js`) consulta **exclusivamente** al BFF (`http://localhost:3001/api/indicators`). Nunca invoca directamente `mindicador.cl`.
- **Patrón DTO y Mapper en el BFF:**
  - `indicators-api.dto.ts`: Modela la respuesta cruda y anidada de `mindicador.cl`.
  - `indicators-client.dto.ts`: Modela la respuesta plana y limpia consumida por la UI.
  - `indicators.mapper.ts`: Transforma las propiedades anidadas (`uf`, `dolar`, `euro`, etc.) en un arreglo plano `IndicatorClientDto[]`, formatea valores monetarios/porcentajes, categoriza cada indicador y formatea fechas con `dayjs`.
- **Resiliencia y Fallback:** Si la API externa falla, devuelve `5xx` o excede el timeout (`5000 ms`), `IndicatorsService` captura la excepción sin colapsar el servidor y responde con datos estructurados degradados (`isFallback: true`). También se expone `?simulateError=true` para demostrar el fallback desde la interfaz.
- **Patrones Frontend:**
  - **Container / Presentational:** Contenedores (`src/containers/`) para lógica/estado y componentes puros (`src/components/`) para renderizado UI.
  - **Provider (Context API):** `src/context/DataContext.jsx` gestiona el estado global, recarga y detalle de indicadores mediante `createContext` y `useContext`.
  - **Material UI + Bootstrap Grid & Utilities:** Tarjetas (`Card`, `CardHeader`, `Avatar`), tabla ordenable por nombre, categoría, valor y fecha (`TableContainer`, `Table`, `TableSortLabel`), etiquetas e indicadores (`Chip`, `Badge`), modal de detalle histórico (`Dialog`), esqueletos de carga (`Skeleton`), indicador de recarga (`CircularProgress`), tiempo relativo con `dayjs` y notificaciones (`Alert`, `Snackbar`).

## Estructura del Proyecto

```text
.
├── bff-service/
│   └── src/
│       ├── modules/indicators/
│       │   ├── dto/
│       │   │   ├── indicators-api.dto.ts
│       │   │   └── indicators-client.dto.ts
│       │   ├── mapper/
│       │   │   └── indicators.mapper.ts
│       │   ├── indicators.controller.ts
│       │   ├── indicators.service.ts
│       │   ├── indicators.service.spec.ts
│       │   └── indicators.module.ts
│       ├── app.module.ts
│       └── main.ts
└── frontend-client/
    └── src/
        ├── components/
        │   ├── DataCard.jsx
        │   ├── DataTable.jsx
        │   ├── IndicatorDetailDialog.jsx
        │   ├── LoadingSkeletons.jsx
        │   ├── MemberCard.jsx
        │   └── NavigationBar.jsx
        ├── constants/
        │   └── categories.js
        ├── containers/
        │   ├── HomeContainer.jsx
        │   └── ImplementationContainer.jsx
        ├── context/
        │   └── DataContext.jsx
        ├── services/
        │   └── bffClient.js
        ├── App.jsx
        └── main.jsx
```

## Instrucciones de Ejecución

### Requisitos Previos
- Node.js 20+ y npm.

### 1. Ejecutar el BFF (NestJS)

```bash
cd bff-service
npm install
npm run start:dev
```

El BFF quedará disponible en `http://localhost:3001/api/indicators` (con CORS habilitado por defecto para `http://localhost:5173`, `http://127.0.0.1:5173`, `http://localhost:4173` y `http://127.0.0.1:4173`, personalizable mediante `FRONTEND_ORIGIN`).

- Endpoints disponibles:
  - `GET /api/indicators` — Listado adaptado de indicadores económicos.
  - `GET /api/indicators?simulateError=true` — Simula falla externa y entrega respuesta fallback.
  - `GET /api/indicators/:code` — Serie histórica reciente de un indicador (ej. `/api/indicators/uf`).

Para ejecutar las pruebas unitarias y verificar la compilación del BFF:

```bash
cd bff-service
npm test
npm run build
```

### 2. Ejecutar el Frontend (React 19 + Vite)

En una segunda terminal:

```bash
cd frontend-client
npm install
npm run dev
```

La aplicación abrirá en `http://localhost:5173` con las rutas:
- `/` — Vista Home con contexto del proyecto, arquitectura e integrantes.
- `/implementacion` — Panel interactivo de indicadores económicos con recarga, filtros, tarjetas, tabla ordenable, modal histórico y simulación de fallback.
