# El último vuelo, versión conectada

Un ordenador dirige la partida y cada jugador usa su móvil. Las fichas siguen siendo físicas.

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Lo que abre cada jugador en su móvil |
| `mesa.html` | La pantalla del ordenador |
| `demo.html` | Mesa y móviles en una sola pantalla, sin Firebase |
| `sinconexion.html` | La versión anterior, sin servidor |
| `config.js` | Conexión con tu Firebase. **Ya está configurado: no lo toques** |
| `reglas-firebase.json` | Reglas de seguridad que se pegan en Firebase |

**Este paquete ya está conectado al proyecto `el-ultimo-vuelo`.** Para actualizar la web, sube todo el contenido a tu repositorio (paso 5). Los pasos 1 a 4 solo hacen falta si empiezas con otro proyecto.

Fichas, 12 de cada: combustible rojo, tabaco naranja, medicinas blanco, comida verde, dinero azul y joyas amarillo.

Los nombres de los menús de Firebase pueden cambiar un poco.

## 1. Crear el proyecto
Entra en https://console.firebase.google.com y crea un proyecto. Puedes rechazar Google Analytics.

## 2. Activar la entrada anónima
Authentication > Comenzar > Método de acceso > **Anónimo** > Habilitar. Así los jugadores no necesitan cuenta.

## 3. Crear la base de datos
1. Realtime Database > Crear base de datos. **No** elijas Firestore: es otro producto.
2. Ubicación: Bélgica (`europe-west1`).
3. Empieza en **modo bloqueado**.
4. En la pestaña **Reglas**, borra lo que haya, pega todo el contenido de `reglas-firebase.json` y pulsa Publicar.

No uses el modo de prueba: cualquiera podría leer los bandos.

## 4. Copiar la configuración
1. Configuración del proyecto (la rueda dentada) > Tus apps > icono web `</>`. Ponle un nombre y regístrala.
2. Copia los valores de `firebaseConfig` en `config.js`, entre las comillas.
3. Comprueba que `databaseURL` no está vacío. Si no aparece, cópialo de la página de Realtime Database.

Estos datos no son una contraseña y pueden ser públicos. Lo que protege la partida son las reglas del paso 3.

## 5. Subirla a GitHub Pages
1. Crea un repositorio y sube **todo el contenido** de esta carpeta, con `img` y `lib`.
2. Settings > Pages > Deploy from a branch > `main` y `/ (root)`.
3. En un par de minutos tendrás una dirección como `https://tuusuario.github.io/ultimo-vuelo/`.

## 6. Jugar
1. En el ordenador, abre `mesa.html` o pulsa «Dirigir la mesa desde este ordenador».
2. Los jugadores escanean el código y escriben su nombre.
3. Ordena la lista como estáis sentados y empieza.

**No cierres la pestaña de la mesa.** Si se recarga, la partida continúa donde estaba. Para probarlo tú solo, usa una ventana de incógnito o un navegador distinto por jugador.

## Si algo falla
- **«Falta conectar Firebase»:** `config.js` está vacío o falta `databaseURL`.
- **«No se ha podido abrir la mesa»:** revisa el acceso anónimo y las reglas (pasos 2 y 3).
- **Un jugador pierde su móvil:** entra con otro usando el mismo código. La mesa te preguntará qué sitio recupera.
- **Alguien se queda sin conexión:** espera a que vuelva o pulsa «Saltar turno».
