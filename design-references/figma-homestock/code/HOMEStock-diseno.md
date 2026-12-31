# HomeStock · Guía del prototipo

## Identidad y componentes

El verde bosque identifica la marca; los tonos crema, durazno y arena distinguen categorías y estados sin depender exclusivamente del color. Manrope se usa en títulos y DM Sans en controles y lectura. La escala utiliza texto de interfaz de 14–16 px, títulos de sección de 18–20 px y títulos de pantalla de 30–43 px. Los chips compactos usan 12 px. El ritmo parte de 4 px, con objetivos táctiles de al menos 44 px. Las superficies usan radios de 12–24 px, bordes discretos y una sombra ligera.

Los tokens semánticos `paper`, `panel`, `ink`, `muted`, `line`, `leaf`, `mist` y `danger` cambian juntos con el tema. La colección incluye botones, campos, selectores, búsqueda, casillas, barras de progreso, tarjetas, diálogos y hojas inferiores, notificaciones y estados vacíos. Los controles muestran el foco; los botones tienen estados de reposo, desplazamiento del puntero, pulsación y deshabilitado. La cantidad inválida conserva la indicación de error al recibir el foco. La galería está en **Configuración de la cuenta → Sistema de diseño**.

## Recorridos de prueba

- **Inicio:** la demostración abre en Familia Rivera. Los accesos rápidos llevan al catálogo y a las listas; la actividad refleja nuevos cambios de la sesión.
- **Cuenta y hogar:** abre el perfil y elige **Cerrar sesión**. Puedes simular el registro, el ingreso o la recuperación, o regresar al hogar de ejemplo. `error@ejemplo.com` permite ver el error simulado de ingreso. Crear una cuenta no crea un hogar. Desde la bienvenida puedes crear uno vacío, usar `CASA24` para probar la unión o quedarte sin hogar y abrir la configuración de tu cuenta.
- **Catálogo:** busca o filtra, agrega un producto, abre el detalle y edita o archiva. Las categorías se crean desde la configuración del hogar. El catálogo no tiene papelera ni vista de archivados.
- **Compras:** crea una lista, agrega productos del catálogo y prueba `1.5` en una cantidad. Marca los productos para completar la compra. No puedes archivar una compra en curso; puedes pausarla o completarla.
- **Temas y estados:** activa el tema oscuro en la cuenta. Crear un hogar nuevo muestra estados vacíos; la galería incluye una muestra de carga, error y confirmación.

## Adaptación a Android

La implementación es un prototipo web responsivo en React y Vite, no una compilación nativa. En pantallas compactas hay navegación inferior y hojas que abren desde abajo; en web amplia se usan una barra lateral y diálogos centrados. En una futura implementación Expo Router, la bienvenida, la cuenta y la incorporación al hogar deben quedar fuera del grupo de pestañas. Solo las rutas Inicio, Catálogo y Listas pertenecen a ese grupo; los detalles y formularios se abren sobre sus rutas de origen.

La cuenta, las invitaciones y la recuperación son simuladas. No hay autenticación real, envío de correo, sincronización entre integrantes ni almacenamiento persistente.
