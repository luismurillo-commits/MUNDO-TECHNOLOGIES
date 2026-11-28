# TecnoStore – Tienda de artículos tecnológicos

Aplicación web académica desarrollada desde cero con Angular standalone, Bootstrap e IndexedDB.

## Requisitos
- Node.js instalado.
- npm incluido con Node.js.

## Instalación y ejecución en Windows PowerShell
Abre esta carpeta en Visual Studio Code y ejecuta:

```powershell
npm.cmd install
npm.cmd start
```

La aplicación se abrirá en `http://localhost:4200/`.

Para compilar:
```powershell
npm.cmd run build
```

## Funcionalidades
1. Catálogo de productos con búsqueda por texto y filtro por categoría, funcionando simultáneamente.
2. Registro de compra con datos del cliente, selección de varios productos, cantidades y cálculo automático del total.
3. Historial con fecha, estado y filtro por estado.
4. Detalle del pedido mediante la ruta `/pedidos/:id`.
5. Cancelación de pedidos: cambia el estado a `Cancelado` y devuelve las unidades al inventario.
6. Validación de formulario y control de existencias.
7. Persistencia local con IndexedDB mediante `StoreService`.

## Estructura principal
- `src/app/app.component.ts`: menú y estructura general.
- `src/app/app.routes.ts`: rutas de las pantallas.
- `src/app/store.service.ts`: acceso a IndexedDB.
- `src/app/components/product-card.component.ts`: componente hijo reutilizable con `input()` y `output()`.
- `src/app/pages/catalog.component.ts`: consulta principal.
- `src/app/pages/new-order.component.ts`: registro de compra.
- `src/app/pages/order-history.component.ts`: historial.
- `src/app/pages/order-detail.component.ts`: detalle y cancelación.

## Persistencia
Los productos y pedidos se guardan en IndexedDB del navegador. Los datos permanecen al cerrar y volver a abrir el navegador en el mismo perfil. Para reiniciar los datos de prueba, elimina la base `TecnoStoreDB` desde las herramientas de desarrollador del navegador (Application > IndexedDB).

## Regla de negocio
No se permite registrar un pedido con cantidades superiores al stock disponible. Al registrar, se descuentan las unidades. Al cancelar, se devuelven al inventario. La cancelación se bloquea cuando el pedido ya está cancelado para evitar devolver unidades dos veces.

## GitHub
Crea un repositorio vacío en tu cuenta y luego, desde esta carpeta:

```bash
git init
git add .
git commit -m "Proyecto inicial TecnoStore"
git branch -M main
git remote add origin URL_DE_TU_REPOSITORIO
git push -u origin main
```

Realiza commits pequeños durante el desarrollo y utiliza tu propia cuenta de GitHub. Debes poder explicar el código y el flujo de compra durante la demostración.


## Fotografías locales de productos

El catálogo y las pantallas de detalle/compra usan rutas locales bajo `public/assets/images/`.
Coloca fotografías propias o con licencia adecuada con estos nombres exactos:

- `laptop-lenovo.jpg`
- `mouse-logitech.jpg`
- `headphones-jbl.jpg`
- `keyboard-rgb.jpg`
- `monitor-samsung.jpg`
- `smartphone-samsung.jpg`
- `usb-64gb.jpg`
- `ssd-1tb.jpg`

Las imágenes se sirven como `/assets/images/nombre.jpg`. Si una foto todavía no está disponible, la tarjeta conserva un icono de respaldo.
La pantalla de detalle de producto está disponible en `/producto/:id`.
