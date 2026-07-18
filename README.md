# EDOS by XConecta — v0.3

Esta versión añade memoria estratégica, misiones, edición de proyectos, recuperación de contraseña y control del uso de IA.

## Nuevas funciones
- Historial de decisiones manuales y generadas por Business GPS.
- Misiones por proyecto con estado pendiente/completada.
- Creación automática de una decisión y una misión al guardar el análisis de EDOS.
- Edición del nombre, idea, etapa y meta del proyecto.
- Recuperación y cambio de contraseña.
- Registro de tokens consumidos por cada análisis.
- Panel de uso de IA.

## Actualización desde v0.2
1. Haz una copia del repositorio actual.
2. Ejecuta `supabase/migration_v0.3.sql` en Supabase SQL Editor.
3. Sustituye el código del repositorio por esta versión.
4. Conserva las mismas variables de entorno de Vercel.
5. Sube los cambios a GitHub y espera el despliegue automático.
6. Añade `https://TU-DOMINIO/reset-password` a Redirect URLs de Supabase Auth.

## Prueba mínima
1. Inicia sesión.
2. Edita un proyecto.
3. Ejecuta Business GPS y guarda la dirección.
4. Verifica que aparezcan una decisión y una misión.
5. Completa la misión.
6. Revisa Uso de IA.

El panel muestra tokens, no el costo monetario exacto. Configura límites de gasto en la plataforma de OpenAI.
