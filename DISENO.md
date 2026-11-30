# Diseño de NetInfra Solutions

La web lleva a la navegación y a las páginas de la empresa el estilo de la exposición de digitalización. Usa fondos carbón, tipografía grande, verde menta y fotografías de equipos. Las secciones claras facilitan la comparación de productos y la lectura del formulario.

## Recorridos

- **Hardware:** catálogo con categorías y búsqueda, carrito persistente en el navegador y resumen de compra simulada. Los precios son orientativos y no se procesan pagos.
- **Servicios:** instalación, Wi-Fi, mantenimiento y configuración. Cada servicio abre una solicitud con su categoría ya seleccionada. El navegador muestra una vista previa editable, sin guardar ni enviar los datos.
- **Empresa y proyectos:** información sobre NetInfra y ejemplos ficticios para la presentación de 1.º de ASIR.

## Estructura e implementación

- Las seis páginas conservan sus rutas para que sigan funcionando los enlaces anteriores.
- HTML semántico con navegación móvil mediante Popover API, `<dialog>` para el carrito, validación de formularios y preguntas frecuentes con `<details>`.
- CSS con capas de cascada, propiedades lógicas, cuadrículas flexibles, unidades de contenedor y respeto por la preferencia de movimiento reducido.
- Módulos de JavaScript sin dependencias para búsqueda, carrito y el formulario. El carrito solo conserva identificadores de producto y cantidades. Los datos escritos en el formulario existen en la página mientras se usa.
- Los WebP del rediseño son ilustraciones generadas para el proyecto: la portada, el switch y el sensor proceden del material visual de la presentación. La escena de instalación se creó para la web.

El sitio funciona con un servidor estático. Los pasos para probar los dos recorridos se encuentran en el [README](README.md#11-página-web-del-proyecto-académico).
