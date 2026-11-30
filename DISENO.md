# Diseño de NetInfra Solutions

La web lleva a la navegación y a las páginas de la empresa el estilo de la exposición de digitalización. Usa fondos carbón, tipografía grande, verde menta y fotografías de equipos. Las secciones claras facilitan la comparación de productos y la lectura del formulario.

## Recorridos

- **Hardware:** el catálogo permite buscar también por especificaciones, ordenar por precio y abrir una ficha técnica. El carrito guarda las cantidades en el navegador y muestra un resumen de la compra simulada.
- **Servicios:** cada servicio abre un formulario con la categoría ya seleccionada y un ejemplo práctico del dato que conviene indicar. La solicitud se puede revisar y editar antes de terminar la demostración.
- **Empresa y proyectos:** información sobre NetInfra y ejemplos ficticios para la presentación de 1.º de ASIR.

## Estructura e implementación

- Las seis páginas conservan sus rutas para que sigan funcionando los enlaces anteriores.
- HTML semántico con navegación móvil mediante Popover API, `<dialog>` para el carrito, validación de formularios y preguntas frecuentes con `<details>`.
- CSS con capas de cascada, propiedades lógicas, cuadrículas flexibles, unidades de contenedor y respeto por la preferencia de movimiento reducido.
- Módulos de JavaScript sin dependencias para búsqueda, carrito y el formulario. El carrito solo conserva identificadores de producto y cantidades. Los datos escritos en el formulario existen en la página mientras se usa.
- Los WebP del rediseño son ilustraciones generadas para el proyecto: la portada, el switch y el sensor proceden del material visual de la presentación. La escena de instalación se creó para la web.

El desarrollo se realizó con asistencia de IA como parte de la actividad. Las fichas y los precios del catálogo son datos de ejemplo.

El sitio funciona con un servidor estático. Los pasos para probar los dos recorridos se encuentran en el [README](README.md#11-página-web-del-proyecto-académico).

Las páginas comparten el mismo valor de `?v=` en los enlaces a CSS y JavaScript. Cambia ese valor en las seis páginas al publicar una versión que modifique los estilos, los módulos o las imágenes del catálogo. El módulo del catálogo usa la misma versión para sus ilustraciones. Así, una página actualizada no depende de los recursos que el navegador guardó en una visita anterior.
