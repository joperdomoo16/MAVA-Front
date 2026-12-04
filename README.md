# Plataforma Web MAVA · Constructora Ospina y Asociados

Repositorio frontend oficial alojable directamente en **Colhost 4 (Colombia Hosting · LiteSpeed + cPanel)**.

## Estructura de carpetas

- **Raíz del proyecto** (`/`): Archivos web listos para alojar o subir directamente al `public_html` de Colombia Hosting (~8 MB en total, 100 % optimizados en WebP y MP4 ligero).
  - `index.html`: Vitrina comercial general MAVA + respaldo de Constructora Ospina y Asociados.
  - `.htaccess`: Reglas de redirección y caché para Apache / LiteSpeed.
  - `assets/` y `favicon.ico`: Íconos e identidad visual global.
  - `proyectos/playa-salguero/`: Micrositio interactivo completo de **MAVA Playa Salguero** (selector de 23 pisos en fachada unificada, plantas por torre con nomenclatura `Suite N · Piso X` y numeración progresiva por piso (piso 6 → suites 1–24, piso 7 → 25–48, …, piso 22 → 385–408; Torre 2 en actualización) —, explorador de tipologías `A` a `G`, 3 niveles de zonas comunes, ubicación con video aéreo y formulario Ley 1581 + WhatsApp contextual).
  - `proyectos/playa-salguero/datos/proyecto.json`: Inventario estructurado de pisos, áreas, tipologías y estados (listo para reemplazar con el Excel oficial de la constructora y conectar a PHP + MySQL en las Fases 3 y 4).
- `public/documentacion/`: Archivo maestro original entregado por la constructora (no subir al `public_html` ya que contiene másters pesados de cámara e imprenta).

## Cómo probarlo localmente

Desde una terminal ubicada en `Constructora ospina-Mava front`:

```powershell
python -m http.server 8090
```

Y abrir en el navegador:
- Proyecto Playa Salguero: `http://localhost:8090/proyectos/playa-salguero/`
- Vitrina general MAVA: `http://localhost:8090/`
