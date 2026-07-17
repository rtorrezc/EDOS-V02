# EDOS by XConecta — v0.2

Segunda versión funcional de EDOS. Esta versión convierte el prototipo local de
v0.1 en una aplicación web con usuarios, proyectos persistentes y Business GPS
con inteligencia artificial.

## Funciones incluidas

- Página pública de presentación.
- Registro e inicio de sesión por correo y contraseña.
- Proyectos guardados en Supabase.
- Creación de múltiples proyectos.
- Dashboard con una sola prioridad.
- Business GPS conectado a OpenAI.
- Actualización del problema, cliente, etapa, oportunidad y siguiente paso.
- Progreso visible.
- Row Level Security: cada usuario solo puede ver sus proyectos.
- Diseño responsivo para escritorio y celular.

## Diferencia respecto a v0.1

| Área | v0.1 | v0.2 |
|---|---|---|
| Usuarios | No | Sí |
| Guardado | Navegador | Supabase |
| Múltiples proyectos | No | Sí |
| IA | Simulada | OpenAI Responses API |
| Seguridad | Local | Sesión + RLS |
| Hosting | GitHub Pages | Vercel recomendado |

## Requisitos

- Node.js 20 o superior.
- Cuenta de Supabase.
- Clave de OpenAI API.
- Cuenta de Vercel para el despliegue recomendado.

## Configuración

### 1. Crear Supabase

1. Crea un proyecto en Supabase.
2. Abre **SQL Editor**.
3. Copia y ejecuta `supabase/schema.sql`.
4. Ve a **Project Settings > API**.
5. Copia:
   - Project URL.
   - Anon/public key.
6. En **Authentication > URL Configuration** configura:
   - Site URL local: `http://localhost:3000`
   - Luego añade la URL de producción de Vercel.

### 2. Configurar variables

Copia `.env.example` como `.env.local`:

```bash
cp .env.example .env.local
```

Completa:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
OPENAI_API_KEY=...
OPENAI_MODEL=gpt-5-mini
```

Nunca subas `.env.local` a GitHub.

### 3. Ejecutar localmente

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`.

### 4. Desplegar en Vercel

1. Sube la carpeta a un repositorio de GitHub.
2. Importa el repositorio en Vercel.
3. Añade las cuatro variables de entorno.
4. Despliega.
5. Copia la URL de Vercel en la configuración de Auth de Supabase.
6. Cuando esté validada, conecta `xconecta.net`.

## Importante sobre GitHub Pages

La v0.2 incluye una ruta de servidor segura para OpenAI y autenticación dinámica.
Por ello no puede funcionar completamente en GitHub Pages, que sirve archivos
estáticos. Mantén la v0.1 como demo estática y despliega la v0.2 en Vercel.

## Seguridad

- La clave de OpenAI se utiliza únicamente en `/api/gps`.
- Nunca se envía al navegador.
- Supabase RLS limita las consultas al propietario de cada proyecto.
- La anon key de Supabase puede estar en el cliente; la protección real depende
  de las políticas RLS incluidas en `schema.sql`.

## Próxima versión sugerida: v0.3

- Historial de sesiones y decisiones.
- Misiones guiadas.
- Edición de proyectos.
- Recuperación de contraseña.
- Login con Google.
- Límites de uso y medición de costos de IA.
- Panel administrativo de XConecta.
- Sistema de feedback después de cada Momento Mágico.
