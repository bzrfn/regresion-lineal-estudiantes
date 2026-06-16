# Regresión Lineal - Predicción Académica

Aplicación web desarrollada con React + Vite para presentar un modelo de aprendizaje supervisado mediante regresión lineal simple y una extensión con regresión lineal múltiple.

## Objetivo
Predecir la calificación final de un estudiante con base en sus horas de estudio y analizar cómo cambia el modelo al agregar nuevas variables académicas.

## Dataset base
| Horas de estudio | Calificación |
|---:|---:|
| 1 | 50 |
| 2 | 55 |
| 3 | 60 |
| 4 | 65 |
| 5 | 70 |
| 6 | 75 |
| 7 | 80 |
| 8 | 85 |
| 9 | 90 |
| 10 | 95 |

## Instalación local
```bash
npm install
npm run dev
```

## Compilar para producción
```bash
npm run build
npm run preview
```

## Despliegue en Vercel
1. Subir la carpeta a GitHub.
2. Crear un proyecto nuevo en Vercel.
3. Seleccionar el repositorio.
4. Vercel detectará Vite automáticamente.
5. Build command: `npm run build`.
6. Output directory: `dist`.

## Respuesta técnica
- Con una sola variable independiente, horas de estudio, el modelo es regresión lineal simple.
- Al agregar asistencia, participación, tareas entregadas y exámenes parciales, el modelo se convierte en regresión lineal múltiple.
