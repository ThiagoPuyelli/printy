# Printy

Prueba de concepto frontend basada en la presentación y los flujos del PDF. La interfaz sigue el formato mobile de las pantallas de referencia y se adapta a escritorio manteniendo el marco de aplicación.

## Desarrollo local

```bash
npm install
npm run dev
```

La pantalla Perfil permite registrarse o iniciar sesión y, con una cuenta, crear negocios, gestionar sucursales y vincular encargados existentes. Las peticiones usan `/api/v1`; Vite las redirige al backend. Para levantar toda la aplicación junto con FastAPI y PostgreSQL, ejecutá `docker compose up --build` desde la raíz del repositorio.

## Arquitectura

El código está organizado por funcionalidades para que cada flujo pueda evolucionar de manera independiente:

```text
src/
├── app/                 # Estado de navegación, rutas y composición de pantallas
├── features/
│   ├── assistant/       # Impresión guiada por PrintyBot
│   ├── auth/            # Registro, login y sesión JWT
│   ├── businesses/      # Negocios, sucursales y encargados
│   ├── catalog/         # Listado, detalle, modelo y repositorio de imprentas
│   ├── checkout/        # Pago simulado y confirmación
│   ├── formats/         # Selección de formato
│   ├── home/            # Inicio y accesos principales
│   ├── orders/          # Modelo, precios, configuración y selección de proveedor
│   └── profile/         # Formatos guardados e historial/repetición
└── shared/
    ├── data/            # Ubicación y formatos compartidos
    ├── lib/             # Utilidades compartidas
    └── ui/              # Controles, iconos y navegación comunes
```

Tailwind CSS v4 está integrado como plugin de Vite; la paleta de Printy se define en `src/index.css`.

Las pantallas consumen un modelo tipado de pedido y un cálculo de precios compartido. La funcionalidad de catálogo depende de `PrinterRepository`; ahora usa una implementación en memoria, que se puede sustituir por una implementación conectada al backend sin acoplar la UI a los datos de demostración.

## Recorridos incluidos

1. **Repetir pedido:** Perfil → Historial → Repetir → cargar archivo → pago → confirmación.
2. **Promoción de Imprimer:** Inicio → Imprentas → Imprimer → promoción A3/A4 → carga múltiple → cantidad y entrega → pago → confirmación.
3. **A4 anillado:** Inicio → Formatos → A4 → carga y especificaciones → elegir imprenta → pago → confirmación.
4. **PrintyBot:** elegir impresión → A3 → papel y color → cargar archivo → elegir una imprenta recomendada → revisar y pagar.

La selección de pago, los datos de catálogo, la promoción, los tiempos y la confirmación son locales para la demo. Los archivos se conservan solo en memoria durante el recorrido. No hay autenticación, procesamiento de pagos, almacenamiento de archivos ni seguimiento posterior, porque el PDF no define esos detalles de producto/backend.
