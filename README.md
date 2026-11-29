# Ruta Ecológica para Transporte de Productos Agrícolas

<<<<<<< HEAD
## Descripción del proyecto

Aplicación web que ayuda a **elegir la mejor ruta para transportar productos agrícolas perecederos** desde una finca hasta una planta de procesamiento o de acopio. Dado un origen y un destino, el sistema consulta varias rutas reales alternativas, las evalúa con datos de distancia, tiempo, clima, altitud y estado de la vía, y las ordena según un **puntaje ecológico** que combina emisiones de CO₂ y riesgo de deterioro del producto.

El proyecto nació enfocado en la **pulpa de café**, pero ahora es **multiproducto**: cada producto se define mediante un perfil de configuración propio (vida útil, sensibilidad a temperatura y humedad, tolerancia a golpes, pesos de deterioro y necesidad de refrigeración). Actualmente hay tres perfiles de ejemplo: **pulpa de café, banano y pitahaya**. Más adelante se podrán agregar otros productos; las frutas definitivas aún no están decididas.

=======
## Productos disponibles

La aplicación permite evaluar el transporte de tres productos: pulpa de café, banano y pitahaya. Cada uno utiliza un perfil propio de vida útil, sensibilidad ambiental, tolerancia física y pesos de deterioro. Los perfiles se encuentran en `backend/src/data/productos/`. El perfil de pitahaya se incorporó como configuración inicial de modelado, por lo que sus umbrales deben validarse y ajustarse con datos poscosecha de la variedad y las condiciones reales de transporte.
>>>>>>> origin/develop

## Problemática

Los productos agrícolas frescos, como la pulpa de café o las frutas tropicales, son **altamente perecederos**: su calidad se degrada con el tiempo de viaje, el calor, la humedad, la lluvia y los golpes del camino. Entre una finca y una planta suelen existir **varias vías posibles**, y hoy esa elección se hace de forma empírica ("por experiencia sé que esa vía es mala"), sin considerar de manera objetiva el clima, el estado real de la carretera o las emisiones generadas en el trayecto.

Esto genera tres problemas concretos:

- **Pérdida de producto**: si la ruta elegida toma demasiado tiempo o atraviesa condiciones adversas para ese producto, este se deteriora antes de llegar, perdiendo valor o volviéndose inutilizable.
- **Mayor huella ambiental**: una vía en mal estado implica más frenados, aceleraciones y consumo de combustible, y los productos que requieren cadena de frío suman además el consumo de la refrigeración, aumentando las emisiones de CO₂.
- **Decisiones no repetibles**: cada conductor o transportista decide "a ojo", sin un criterio estandarizado que pueda auditarse o mejorarse con datos.

**La aplicación resuelve esto automatizando la decisión**: calcula las rutas alternativas y las evalúa por distancia, tiempo, clima, altitud y estado de la vía, ajustando el riesgo de deterioro al perfil del producto transportado y combinando todo en un puntaje ecológico objetivo, reemplazando la intuición por un cálculo repetible y explicable.

## Funcionalidades principales

- **Planificación de rutas**: selección de finca y planta (o clic en el mapa), con varias rutas alternativas dibujadas a la vez y una recomendada.
- **Selección de producto**: el cálculo de deterioro, CO₂ y puntaje cambia según el perfil del producto de la finca.
- **Criterios individuales**: además del puntaje ecológico, se puede ver la mejor ruta por menor distancia, menor tiempo, menor CO₂ o menor riesgo.
- **Gestión de fincas y plantas**: registro, edición y consulta, con ordenamiento y búsqueda.
- **Historial de evaluaciones**: cada evaluación guarda los parámetros del producto usados en ese momento.
- **Algoritmos propios**: Dijkstra, MinHeap (Top-K), MergeSort/QuickSort y búsqueda secuencial/binaria implementados desde cero, con pruebas y benchmarks en `backend/benchmark/`.

## Tecnologías

- **Backend**: Node.js, Express y MongoDB (Mongoose).
- **Frontend**: React, Leaflet (mapas) y Tailwind CSS.
- **Servicios externos**: OSRM (rutas), Open-Elevation (altitud) y OpenWeatherMap (clima).

## 📸 Capturas de pantalla
  
<img width="1361" height="639" alt="image" src="https://github.com/user-attachments/assets/d8b91ab4-44cc-4336-87ec-0b9dfea013c8" />


### 1. Planificar ruta: selección de origen y destino


<img width="1358" height="640" alt="image" src="https://github.com/user-attachments/assets/b87cf30f-e5b9-419c-9d48-956b2aa5de95" />


Pantalla principal de la aplicación. A la izquierda está el menú lateral con las secciones **Planificar ruta**, **Fincas**, **Plantas** e **Historial**, y abajo el indicador de conexión con el servidor (*Activa*).

En el centro está el panel de **Parámetros del viaje**, que empieza en estado *Sin calcular*. Ahí el usuario elige:

- **Carga agrícola a transportar:** pulpa de café, banano o pitahaya. Debajo se muestra la descripción del producto elegido.
- **Motor de cálculo de la ruta:**
  - **Dijkstra:** grafo propio de la red vial con costo ecológico por tramo.
  - **OSRM:** alternativas que propone OSRM, puntuadas y ordenadas.
- **Cómo fijar el trayecto:**
  - **En el mapa:** clic para marcar la finca de origen y la planta de destino.
  - **Registradas:** elegir entre las fincas y plantas ya guardadas.
  - También se pueden escribir las coordenadas (latitud y longitud).

El **mapa interactivo** ocupa el resto de la pantalla. Tiene tres capas (**Mapa**, **Topográfico** y **Satélite**), controles de zoom y ubicación, y una **simbología** que indica:

- Finca (origen) y planta (destino).
- Ruta recomendada y rutas alternativas.
- Estado de la vía: buena, regular o crítica.
- Color de cada producto de la finca (banano, pitahaya y pulpa de café).


### 2. Resultado de la evaluación y ruta recomendada

<img width="1359" height="631" alt="image" src="https://github.com/user-attachments/assets/65a677ce-f155-42bd-944c-695e8f0e7d90" />



Una vez fijados el origen y el destino, la aplicación calcula la ruta y el panel cambia a modo resultado. Arriba se indica cuántas rutas se evaluaron y el tiempo que tardó el motor de cálculo (en este ejemplo, **Dijkstra en 2.25 ms**). Debajo se muestran las **coordenadas de origen (finca) y destino (planta)** del trayecto.

La tarjeta de la **ruta elegida** (*Ruta 1, vía Vía Quilanga*) indica con qué motor se eligió y muestra su **Eco-Score**. Sus indicadores principales son:

- **Distancia:** 35.4 km.
- **Tiempo:** 46 min, con una etiqueta del estado del tránsito (*Tránsito regular / lastrada*).
- **Huella de CO₂:** 38.2 kg estimados para el trayecto.
- **Riesgo de deterioro:** 33/100, con una barra de color que indica el nivel de riesgo para el producto transportado.

En el mapa, la ruta recomendada se dibuja con una línea gruesa de color, entre los marcadores de finca y planta. El botón **Planificar una ruta nueva** permite reiniciar el cálculo.

### 3. Comparación de rutas

<img width="1364" height="633" alt="image" src="https://github.com/user-attachments/assets/6d74b948-46be-46dc-a691-59ee674572c0" />


Al bajar en el panel de resultados aparece la ruta evaluada como una tarjeta resumida con la etiqueta **RECOMENDADA**. Muestra en una sola línea sus indicadores principales:

- Distancia (35.4 km) y tiempo de viaje (46 min).
- Emisiones estimadas de CO₂ (38.2 kg).
- Riesgo de deterioro (32.5/100).
- Estado de la vía (*Vía regular*).

Debajo está la sección **Motor de cálculo: Dijkstra**, que explica cómo se obtuvo el resultado y sirve para auditarlo:

- **Grafo construido:** cantidad de nodos y aristas de la red vial (1.190 nodos · 1.189 aristas).
- **Nodos visitados:** nodos que recorrió el algoritmo (1.190).
- **Relaciones de aristas:** aristas evaluadas durante la búsqueda (1.189).
- **Tiempo del algoritmo:** 2.25 ms.
- **Cola de prioridad:** Min-heap, con complejidad O((V+E) log V).

### 4. Fincas

<img width="1343" height="637" alt="image" src="https://github.com/user-attachments/assets/3ef64c7b-625c-4020-938a-17e51315488a" />


Sección para administrar los puntos de origen de la carga. Arriba hay cuatro indicadores:

- **Fincas:** total de fincas registradas.
- **Producción estimada:** suma de la producción diaria (kg/día).
- **Sin producto asignado:** fincas que aún no tienen un producto definido.
- **Mostrando:** cantidad de fincas visibles según la búsqueda aplicada.

A la izquierda está el **listado de fincas**, con un buscador por nombre, propietario, sector o producto. Cada tarjeta muestra:

- El nombre de la finca y el producto asignado (o la etiqueta *Sin producto asignado*).
- El sector y la altitud (msnm).
- El propietario, la producción (kg/día) y el contacto.
- Las coordenadas y el botón **Usar como origen**, que lleva la finca a la pantalla de Planificar ruta.
- Un ícono para eliminar la finca.

A la derecha está el **mapa** con la ubicación de todas las fincas. Al hacer clic en él se toman las coordenadas de una finca nueva, y el botón **Registrar finca** abre el formulario para guardarla.


*(Describe aquí el listado y la ficha de finca, incluyendo el producto asignado.)*

### 5. Plantas de procesamiento

<img width="1344" height="632" alt="image" src="https://github.com/user-attachments/assets/45ab081a-7b31-4905-a802-0746dd9549ba" />


Sección para administrar los destinos donde se recibe y transforma la carga. Arriba hay cuatro indicadores:

- **Plantas:** total de plantas registradas.
- **Capacidad de recepción:** suma de la capacidad diaria (kg/día).
- **Con altitud registrada:** plantas que tienen la altitud guardada.
- **Mostrando:** cantidad de plantas visibles según la búsqueda aplicada.

A la izquierda está el **listado de plantas**, con un buscador por nombre, sector o contacto. Cada tarjeta muestra:

- El nombre y la ubicación de la planta (por ejemplo, *Centro de Acopio APECAEL* y *Planta FAPECAFES*, en Loja).
- La capacidad de recepción y el contacto.
- Las coordenadas y el botón **Usar como destino**, que lleva la planta a la pantalla de Planificar ruta.
- Un ícono para eliminar la planta.

A la derecha está el **mapa** con la ubicación de las plantas, marcadas con cuadrados de color rojizo según la simbología. El botón **Agregar planta** abre el formulario para registrar una nueva, y al hacer clic en el mapa se toman sus coordenadas.

### 6. Historial de evaluaciones

<img width="1341" height="645" alt="image" src="https://github.com/user-attachments/assets/fccf86a9-64d7-4623-8a46-772be76e7ef0" />


Registro de todas las rutas evaluadas y guardadas. Arriba hay cuatro indicadores con los promedios del historial:

- **Rutas registradas:** total de evaluaciones guardadas.
- **CO₂ promedio:** emisiones promedio, en kg.
- **Riesgo promedio:** riesgo de deterioro sobre 100, con su nivel (por ejemplo, *Riesgo moderado*).
- **Eco-Score promedio:** puntaje ecológico promedio.

Debajo hay los controles para consultar el historial:

- **Filtros:** por finca de origen, por planta de destino y una búsqueda rápida por nombre de vía, finca o planta.
- **Ordenar por:** criterio de orden de la tabla (por ejemplo, *Más reciente*).
- **Algoritmo de ordenamiento:** *MergeSort* (estable), *QuickSort* (in-place) o *Comparar ambos*. Con esta última opción se muestran el tiempo y el número de comparaciones de cada uno (en el ejemplo, MergeSort: 0.32 ms y 216 comparaciones; QuickSort: 0.49 ms y 548 comparaciones, con n = 55).

La **tabla** lista cada evaluación con su fecha, origen y destino, ruta evaluada y sus indicadores. Al seleccionar una fila, el panel de la derecha muestra el **detalle de esa evaluación**: la ruta elegida, el motor que la eligió, la distancia, la duración y el resto de sus métricas.
