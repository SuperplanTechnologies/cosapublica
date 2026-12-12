# COSA PÚBLICA OS — Especificación Fundacional

**Versión:** 2.0 (Actualizada con los 9 Acuerdos del Piloto)  
**Estado:** Documento Fundacional + Plan Operativo en Producción (`https://cosapublica.vercel.app`)  
**Organización:** Cosa Pública  
**Propósito:** Definir la visión estratégica, el modelo operativo, el análisis competitivo y la especificación técnica de **Cosa Pública OS**: la plataforma propia de inteligencia, producción y distribución masiva de narrativa política apalancada en IA.

---

## 1. Visión Ejecutiva y Tesis Central

### El problema de la comunicación política tradicional
Hoy la mayoría de los políticos invierte presupuestos enormes en consultoras tradicionales, pauta publicitaria fría y piezas institucionales que nadie mira orgánicamente. El resultado es un **costo por atención altísimo** y una conversación que muere a las pocas horas dentro de la propia burbuja del dirigente.

### La tesis de Cosa Pública
> **El contenido es la plataforma de campaña. Cada idea del político —construida como un activo visual e interactivo al nivel de *Oxígeno, Buenos Aires!*— debe vivir en las plataformas donde hoy vive la gente (YouTube, Instagram, TikTok, X) y servir al mismo tiempo como apoyo visual listo para TV, streaming, presentaciones, blogs y prensa.**

Antes, una plataforma de campaña era un PDF estático de 80 páginas que nadie leía. **Cosa Pública** convierte cada una de las 50 ideas del político en una pieza visual memorable, compartible y multi-pantalla, y le suma un sistema industrial de distribución e IA para que viaje lo más lejos posible, basado en cinco principios probados en la economía actual de video corto (inspirados en el *playbook* de crecimiento orgánico a escala de Victor Guo / Composio):

1. **La viralidad es oferta y demanda, no suerte:** Las redes funcionan como un mercado. Los espectadores son la demanda y los creadores son la oferta. El arbitraje está en detectar **formatos con alta demanda y baja oferta** antes de que se saturen.
2. **Los formatos vencen rápido (*Formats Expire*):** Cuando un formato funciona, todos lo copian y el rendimiento cae. Gana quien detecta tendencias antes con IA y ejecuta más rápido.
3. **Dominar por escala vence a apostar a un solo tiro:**  
   * 1 cuenta excelente con 90% de acierto = **0,9 impactos**.  
   * 50 a 100 cuentas amplificadoras con 10% de acierto = **5 a 10 impactos simultáneos**.
4. **La fricción y el debate son combustible algorítmico ("Ladran, Sancho"):** Cuando decenas de micro-creadores, comentaristas e influencers reaccionan a un video de un político —**a favor, con crítica, con ironía o abriendo debate**—, los algoritmos de Instagram, TikTok, X y YouTube detectan relevancia cultural y multiplican el alcance. Lo crítico no es que todos aplaudan: **no hay nada peor que la irrelevancia**.
5. **Trama Horizontal Bidireccional (Sin centro único — "Efecto Red / Elon Musk"):** La comunicación moderna no es un político solo en el centro emitiendo ondas concéntricas hacia afuera, sino una **trama horizontal donde todo se conecta con todo**. El político no solo impulsa sus propios videos: **impulsa posts de colaboradores**, **amplifica a terceros desconocidos** que dicen algo valioso (*«esto está bien»*) y **comenta artículos o videos que lo critican** para entrar activamente en la pelea. Cada rebote en la trama potencia a toda la red.
6. **Efecto Halo Orgánico (*Organic Halo*):** Cuando esa trama viva instala un tema en volumen, creadores independientes *a los que no se les pagó* descubren el debate y producen contenido propio gratis para subirse a la ola. Ahí es donde el costo por cada mil vistas (CPM) se desploma.

### Los 9 Acuerdos Fundacionales del Piloto (Reunión Político 1)
1. **Hechos, no palabras:** Cada propuesta orgánica nace con análisis fino y, siempre que sea posible, una herramienta interactiva que demuestre lo que se dice (estándar *Oxígeno, Buenos Aires!*).
2. **Presentación estándar = Brief de Félix:** A partir de cada propuesta se arma una presentación estándar bien desarrollada que alimenta directamente la producción de video.
3. **Pack de Piso y Productores:** Cada pieza sale con su lógica sólida empaquetada para enviar a productores de TV/streaming y a quienes levantan el tema, y para usar en vivo en el piso.
4. **Librería Abierta de la Plataforma de Campaña (`/plataforma/[slug]`):** Repositorio público (web + PDF + herramienta) donde vive cada proyecto para que cualquiera lo use, comparta o incluso lo critique con datos.
5. **Contenido multiformato listo para IA:** Material editorial de alta calidad pensado desde origen para ser remixado, adaptado y alterado con Inteligencia Artificial.
6. **Red de Atípicos (Críticos rentados + Aliados) con marco legal:** Identificación y contratación transparente —con revisión de abogado— de creadores críticos y afines bajo la premisa de *disidencia valorada*: *«Hay un político al que le gustan tus críticas, y quiere que lo critiques más, porque le gusta la disidencia: está dispuesto a pagarte por el trabajo.»*
7. **Contenido precocinado a medida:** Para cada generador de contenido se preparan piezas y disparadores copiando *sus propias reglas y estilo*, reduciendo al mínimo la fricción para crear contenido nuevo.
8. **Tablero Web Seguro (cero Excel hackeable):** Seguimiento protegido con autenticación real (**Better Auth + Supabase PostgreSQL**) de impacto, gasto, crecimiento de la Red de Atípicos, altas, bajas, continuidad y performance.
9. **Línea Editorial de Marca ("Propositiva + Disruptiva"):** Todos los contenidos nuevos siguen el ADN visual y narrativo del *video explosivo* de Félix (motion graphics, datos reales en pantalla, sliders antes/después, ritmo pop): **propositivo en el fondo, disruptivo en la forma**.

---

## 2. Arquitectura Multi-Político desde el Día 1

Aunque **Político 1** es el socio fundador del piloto y primer usuario real, **Cosa Pública OS** se diseña desde la primera línea como una plataforma **multi-tenant (multi-político)** capaz de operar simultáneamente a **1, 3, 5, 10 o más políticos** sin mezclar datos ni estrategias.

```mermaid
flowchart TD
    HQ["Torre de Control — Cosa Pública (Agencia)"]
    HQ --> P1["Workspace: Político 1 (Piloto)"]
    HQ --> P2["Workspace: Político 2"]
    HQ --> PN["Workspace: Político N"]

    subgraph Red["Activos Compartidos de Cosa Pública"]
        OF["Radar Global de Outliers (IA)"]
        CRM["Pool Central de Amplificadores e Influencers"]
    end

    OF --> P1
    OF --> P2
    OF --> PN
    CRM --> P1
    CRM --> P2
    CRM --> PN

    P1 --> D1["Portal Ejecutivo — Político 1"]
    P2 --> D2["Portal Ejecutivo — Político 2"]
    PN --> DN["Portal Ejecutivo — Político N"]
```

### Las dos caras de la plataforma (Admin Concierge vs. Portal Tenant)
El sitio se divide explícitamente en **dos aplicaciones/áreas** sobre la misma base de datos multi-tenant:

1. **Backoffice Administrativo — Cosa Pública (Super-Admin / Modo Concierge):**
   * Control total de la base de datos de **todos los políticos (tenants)**.
   * **Operación asistida ("lo hacemos por él"):** Los políticos rara vez tienen tiempo o ganas de subir planillas o configurar herramientas. Desde el Admin de Cosa Pública, vos y Félix pueden ejecutar **cualquier acción en nombre del político**: importar su Excel con 50 temas, cargar sus presentaciones, crear/reordenar prioridades, dar de alta a sus colaboradores e incluso usar **Impersonation ("Ver como Político X")** para auditar exactamente lo que ve el cliente.
2. **Portal del Tenant — El Político y sus Colaboradores:**
   * Cada político es una **Organización (Tenant)** que admite **múltiples usuarios internos** (el político, jefe de campaña, prensa, asesores de contenidos) con roles propios dentro de su espacio.
   * Interfaz limpia y sin fricción: consultan su dashboard en tiempo real, arrastran prioridades, suman ideas nuevas o disparan una alerta de coyuntura en 30 segundos.

### Reglas de aislamiento, logins y Matriz de Roles y Permisos
* **Aislamiento total por Político (Tenant):** Cada político tiene su propio espacio con sus ejes narrativos, cola de ideas, videos semilla, presupuesto de amplificación, métricas y portal ejecutivo. Ningún político puede ver datos, estrategias ni gastos de otro.
* **Red de Amplificadores con reglas de exclusividad:** El catálogo de creadores/comentaristas es un activo central de Cosa Pública, pero cada creador puede etiquetarse con afinidad, estilo, tarifa y **reglas de conflicto** (ej. evitar que un mismo creador haga campañas simultáneas contradictorias si el contrato lo requiere, o gestionar libremente comentaristas de actualidad que opinan de todos).
* **Login propio para el Político (Portal Ejecutivo Interactivo):** Cada político (y las personas autorizadas de su equipo) entra con su propio usuario y contraseña. Allí no solo audita resultados en tiempo real, sino que **participa activamente gestionando su lista de temas, prioridades y reacciones de coyuntura**.

| Rol | Quién es | Qué PUEDE ver y hacer | Qué NO puede ver |
| :--- | :--- | :--- | :--- |
| **Admin / Dirección** | Socio Director (Cosa Pública) | Torre de Control completa: todos los políticos, finanzas, presupuestos, CRM completo de amplificadores, acuerdos comerciales, pagos, márgenes y portales. | — (Acceso total) |
| **Producción Creativa** | Félix (y futuros productores) | Radar de Outliers, Cola de Temas priorizada de los políticos asignados, dossiers/presentaciones estratégicas, Estudio de Guiones/Briefs y conexión directa con su cuenta de Claude. | Márgenes internos o acuerdos privados de otros tenants no asignados. |
| **Cliente Político** | El Político y su equipo autorizado (login propio) | Su **Dashboard de Impacto** (alcance propio, red, halo orgánico, CPM, links publicados), **su Cola de Temas** (importar Excel, sumar ideas, reordenar prioridades con drag & drop, cargar temas urgentes de coyuntura), **mensajes/presentaciones estratégicas compartidas** y aprobación de guiones. | Otros políticos; contactos privados/WhatsApps/negociaciones individuales de amplificadores; márgenes internos de Cosa Pública; cocina interna del Radar global. |
| **Amplificador** *(Fase 3)* | Influencers / Comentaristas | Solo los briefs de las oleadas asignadas, carga de link publicado y estado de su pago/bono. | Presupuesto total del político, otros amplificadores ni dashboards internos. |

---

## 3. Modelo Operativo (Cómo funciona semana a semana)

El sistema está diseñado para operar con un equipo núcleo ultra ágil (**Dirección de Distribución + Producción Creativa**) potenciado por IA y una red elástica de amplificadores externos.

### Roles del sistema
1. **Producción Creativa (Félix):** Opera el Radar de Outliers con IA y produce **2 a 3 videos semilla por semana** por político, con guiones ágiles, hooks probados y narrativa clara.
2. **Dirección y Motor de Distribución (Socio Director):** Gestiona la relación con el político, define el presupuesto por oleada, coordina la Red de Amplificadores, aprueba ángulos y monitorea el Dashboard Diario de Impacto y CPM.
3. **Político y su Equipo (Cliente):** Aprueba ejes estratégicos, publica las piezas semilla en sus cuentas oficiales (IG, X, TikTok, Shorts) y consume el Portal Ejecutivo de resultados.
4. **Red de Amplificadores (Creadores / Comentaristas / Clippers):** Reciben un *brief* simple con el video semilla y un ángulo sugerido, publican su reacción/comentario en sus canales y cobran un esquema **base + bono por vistas verificadas**.

### El ciclo semanal de un mensaje ("La Máquina de Multiplicación")
```mermaid
flowchart LR
    A["1. Radar IA detecta\nformatos Outlier"] --> B["2. Félix produce\nVideo Semilla (2-3/sem)"]
    B --> C["3. Publicación Oficial\n(Cuentas del Político)"]
    B --> D["4. Empaquetado IA\n(Clips + Ángulos de debate)"]
    D --> E["5. Oleada de Amplificadores\n(A favor / Crítica / Debate)"]
    C --> F["6. Efecto Halo Orgánico\n(Creadores no pagos + Medios)"]
    E --> F
    F --> G["7. Dashboard Diario\n(Vistas, CPM, Hit Rate)"]
    G --> A
```

---

## 4. Análisis de Mercado: ¿Qué existe hoy y qué vamos a copiar?

No existe hoy en el mercado una plataforma integral diseñada específicamente para **distribución política multi-cliente que combine Radar de Outliers con IA + Producción Semilla + Red de Amplificadores por Debate + Portal Ejecutivo**.

El mercado actual está fragmentado en cuatro categorías de herramientas. **Cosa Pública OS** toma lo mejor de cada una y lo unifica en un solo sistema operativo:

| Categoría | Referentes del Mercado | Qué hacen bien (y vamos a copiar) | Qué les falta para Cosa Pública |
| :--- | :--- | :--- | :--- |
| **1. Radar de Outliers y Formatos** | **1of10**, **ViewStats**, **vidIQ**, **Shortimize** | Cálculo de *Outlier Score* (`vistas / mediana del creador`), seguimiento de cuentas de referencia y detección temprana de hooks virales. | No están conectados al flujo de guiones políticos ni a campañas de distribución paga. |
| **2. Economía de Distribución / Clipping (Pago por CPM)** | **Whop (Content Rewards)**, **Vues**, **ClipFlip**, **Vyro / Cut Jam** | **Whop:** Campañas con presupuesto cerrado, reglas claras y pool de creadores con pago por CPM (\$1–\$5 por cada 1.000 vistas).<br>**Vues:** Tracking automático de vistas por link en TikTok, Reels, Shorts y X.<br>**ClipFlip:** Antifraude automático (detecta bots, picos anómalos y URLs duplicadas antes de pagar). | Están pensados para *clipping* de podcasts/streamers en EE. UU., no para campañas de opinión/reacción política en Latinoamérica ni gestión multi-político. |
| **3. CRM de Creadores y Multi-Cuenta** | **Modash**, **Grin**, **Aspire**, **Bundle.social** | Base de datos estructurada de creadores (nicho, audiencia, tarifas, historial de cumplimiento) y reportes exportables limpios para clientes. | Son caros (USD \$300–\$2.000/mes) y están diseñados para e-commerce/consumo masivo, no para ciclos políticos rápidos. |
| **4. Escucha Social y Efecto Halo** | **Exolyt**, **Socialinsider**, **Brandwatch** | Monitoreo de hashtags, menciones, volumen de conversación y sentimiento alrededor de una figura pública. | No vinculan las menciones orgánicas con las oleadas pagas para medir el *Organic Halo* real. |

### Sobre **Composio**: ¿Qué es y lo necesitamos?
En el video de referencia, Victor Guo menciona **Composio**. Es importante despejar una duda clave:
* **¿Qué es Composio?** No es una plataforma de marketing viral. Es una **capa de infraestructura de integraciones para agentes de IA** (similar a Zapier/Make pero orientada a LLMs): ofrece conectores OAuth listos para más de 1.500 apps (Slack, Gmail, Notion, GitHub, PostHog, etc.) para que un agente como Claude ejecute acciones sin programar cada integración a mano.
* **¿Por qué lo usó Victor Guo?** Porque es el Head of Growth de Composio y construyó sus automatizaciones internas usando el producto de su propia empresa.
* **¿Necesitamos Composio en Cosa Pública OS?** **No es obligatorio ni conviene depender de él como núcleo.** Todo lo que Victor automatiza (scrapeo programado de cuentas de referencia, cálculo de outliers, análisis con LLM, tracking de links y reporte diario) puede y debe **construirse de forma nativa dentro de Cosa Pública OS** usando APIs directas, workers programados y modelos de IA (Claude / Gemini / OpenAI). Esto elimina dependencias de terceros, reduce costos fijos y nos da control total sobre la seguridad de los datos de cada político. *(Opcionalmente, en fases futuras se pueden sumar conectores estilo Composio o n8n solo si un político pide integrar herramientas externas como Slack o HubSpot.)*

---

## 5. Especificación Funcional — Los 6 Módulos de Cosa Pública OS

### Módulo 1: Torre de Control Multi-Político y Ficha de Producto
Gestión de cada político como una unidad de negocio y producto de marketing independiente.

* **Perfil del Político (Tenant):** Nombre, cargo/aspiración, territorio (país/provincia/municipio), cuentas oficiales conectadas (Instagram, X, TikTok, YouTube), equipo autorizado y presupuesto mensual asignado.
* **Definición de Audiencia (ICP Electoral):** Segmentos prioritarios (ej. jóvenes sub-30, PyMEs, votantes indecisos) + audiencias adyacentes para generar *overlap*.
* **Banco de Ejes Narrativos ("El Producto"):** Catálogo de 3 a 6 temas centrales que el político quiere instalar (ej. transformación urbana, seguridad, economía, educación, reforma del Estado), con mensajes clave, datos verificados y líneas rojas (qué *no* decir).
* **Biblioteca de Mensajes y Presentaciones Estratégicas:** Espacio dentro del workspace del político donde se guardan las piezas fundacionales, pitchs y dossiers que Cosa Pública le envía al político (ejemplo real del piloto: la presentación interactiva *«Oxígeno, Buenos Aires! Del Microcentro al Biocentro»* para Político 1). Cada presentación/documento queda vinculable a uno o más temas para que Félix tenga los datos duros, visuales y argumentos siempre a mano.
* **Cola Colaborativa de Temas y Coyuntura ("Las 50 Ideas + Agenda del Día"):**
  * **Importación masiva desde Excel / CSV:** Permite subir en segundos la planilla inicial del político (ej. las 50 ideas de gestión/ciudad) con título, eje narrativo, resumen, datos clave y links de referencia.
  * **Priorización interactiva (Drag & Drop):** Tanto el político (desde su propio login) como Dirección y Félix pueden arrastrar temas hacia arriba o abajo para definir qué sale esta semana y qué queda en cola.
  * **Botón rápido de Coyuntura ("Entrar en la Pelea"):** Permite al político o a su equipo insertar al instante un tema caliente de la agenda del día (un conflicto, una noticia, un debate público) marcado como `🔥 Coyuntura / Urgente`, con su postura en texto o nota rápida, colándolo automáticamente en el tope de la cola para reacción veloz.
  * **Aportes de Félix:** Félix puede ver toda la lista priorizada y además proponer temas nuevos (por ejemplo, cruces entre una idea del político y un formato recién detectado en el Radar de Outliers).
* **Matriz de Objetivo por Campaña (`Alcance` vs. `Profundidad`):**
  * **Alcance (Reach):** Piezas pensadas para conversación masiva, polémica constructiva, viralidad y recordación de nombre.
  * **Profundidad (Depth):** Piezas pensadas para convencer, explicar propuestas concretas y convertir atención en adhesión/voto.
  * *Regla del sistema:* Ningún video entra en producción sin definir previamente si busca Alcance o Profundidad, para medirlo con la vara correcta.

---

### Módulo 2: Radar de Outliers e Inteligencia de Formatos (IA)
El motor que elimina la "suerte" y alimenta semanalmente a Félix con formatos ganadores antes de que expiren.

* **Principio de Separación (Identidad Constante + Envoltorio Global Variable):** La identidad visual y el rigor de las propuestas del político (estándar *Oxígeno, Buenos Aires!*) son siempre **uno solo**, pero el **formato narrativo y de edición** de los videos rota continuamente importando lo que ya explotó en **otros rubros, otros mercados y otros idiomas** (inglés, portugués, español global) para capturar meses de ventaja competitiva en la política local.
* **Watchlists Configurables:** Listas de cuentas a monitorear divididas en dos grupos:
  1. *Nicho directo:* Micro-creadores y comentaristas políticos/actualidad en Argentina y LATAM (<50k–100k seguidores, donde un video viral demuestra fuerza del formato).
  2. *Cross-nicho y Multi-idioma (Importación de formatos):* Cuentas de arquitectura, finanzas, tecnología, humor, deportes y entretenimiento de EE. UU., Europa, Brasil y LATAM para importar formatos exitosos a la política antes que nadie.
* **Cálculo Automático de Outlier Score:**  
  $$\text{Outlier Score} = \frac{\text{Vistas del Video}}{\text{Mediana de Vistas de los últimos 20 videos del Creador}}$$  
  Todo video con score $\ge 3\times$ (configurable) dispara una alerta de oportunidad.
* **Deconstrucción con IA:** Para cada *outlier* detectado, un agente de IA analiza automáticamente:
  * **Hook (primeros 3 segundos):** Qué frase o recurso visual detuvo el scroll.
  * **Estructura narrativa:** Ritmo, duración, formato (pantalla dividida, reacción, entrevista callejera, explicación en pizarra, contraste `$1 vs $10.000`).
  * **Nivel de saturación / Frescura:** Hace cuántos días apareció el formato (semáforo: *Ventana abierta / En auge / Saturado*).
  * **Fit Score (1 a 10) por Político:** Qué tan bien encaja ese formato con Político 1, Político 2, etc., junto con 2 propuestas concretas de adaptación.

---

### Módulo 3: Estudio de Producción Semilla (Flujo de Félix)
El espacio de trabajo para sostener una cadencia industrial de **2 a 3 videos semilla por semana por político**.

* **Pipeline Kanban por Político:** `Cola de Temas (50 Ideas + Coyuntura) → Selección Semanal → Brief / Guión → Aprobación → Grabación / Edición → Listo para Publicar → Publicado → En Distribución`.
* **Integración directa con la cuenta de Claude de Félix (Brief 1-Clic + MCP):**
  * **Fase 1 — Generador de Brief para Claude (1 clic):** Para cualquier tema de la lista (sea una idea de la planilla de 50 ideas, un dossier como *Oxígeno, Buenos Aires!* o una urgencia de coyuntura), el sistema arma un **Brief Maestro estructurado** (perfil y tono del político + datos duros del dossier + formato *outlier* elegido + objetivo `Alcance`/`Profundidad` + líneas rojas) con botón de *"Copiar para Claude"* o *"Descargar para Claude Project"*.
  * **Fase 2 — Servidor MCP nativo de Cosa Pública para Claude:** Conector directo para que Félix, desde su propia cuenta de Claude (Claude Desktop / Claude Web / Claude Code), pueda consultar en vivo la cola priorizada del político (*"Traeme el tema #1 de Horacio y su dossier, y armame 3 variantes de guión"*) y guardar el guión resultante de vuelta en Cosa Pública OS sin copiar y pegar.
* **Asistente de Guión y Hooks (IA):** A partir de un *outlier* elegido + un tema priorizado del político, genera 3 variantes de apertura (hooks), estructura de 45–90 segundos y sugerencias de subtítulos/ritmo.
* **Generador Automático de "Pack de Distribución":** Apenas un video semilla queda publicado en las cuentas del político, el sistema genera automáticamente un paquete listo para enviar a la Red de Amplificadores:
  * Link oficial del video semilla + video descargable limpio (para *stitch*, *duet* o pantalla partida).
  * **Ángulos sugeridos por postura:**
    * *Ángulo A Favor / Respaldo:* Por qué esta idea tiene sentido y qué dato la refuerza.
    * *Ángulo Crítico / Cuestionamiento:* Qué punto polémico discutir o desafiar (genera debate y comentarios).
    * *Ángulo Neutral / Explicador / Humor:* Traducir lo que dijo el político a lenguaje cotidiano o meme.
  * Reglas de campaña (hashtags o menciones opcionales, fecha límite de publicación, tope de presupuesto).

---

### Módulo 4: Red de Amplificadores y Motor de Oleadas (Distribución a Escala)
El corazón operativo de Cosa Pública para multiplicar cada video semilla por 10x–50x.

* **CRM de Amplificadores:** Ficha completa de cada influencer, micro-creador, tuitero o comentarista:
  * Plataformas (Instagram, TikTok, X, YouTube Shorts), alcance promedio, mediana de vistas real (no solo seguidores).
  * Categoría/estilo (política, humor, opinión, economía, cultura pop, periodismo independiente).
  * Esquema comercial: Tarifa base fija por pieza + escala de bonos por vistas o tarifa CPM pura.
  * Métricas históricas propias: *Hit Rate* (% de videos que superan el objetivo), cumplimiento de plazos, CPM histórico real y puntaje de confiabilidad.
* **Gestión de Oleadas (*Distribution Waves*):**
  * Por cada video semilla, el operador crea una **Oleada** con presupuesto máximo (ej. USD \$500 o su equivalente en ARS) y selecciona N amplificadores (ej. 15–30 creadores mezclando ángulos a favor, críticos y de debate).
  * Envío rápido de *briefs* (link único del brief o mensaje listo para WhatsApp/Telegram) donde el creador confirma participación y pega el link de su video publicado.
* **Tracking Automático de Vistas y Antifraude Básico (estilo Vues + ClipFlip):**
  * El sistema consulta periódicamente (cada 6–12 horas durante 7 días) las métricas públicas de cada URL publicada: vistas, likes, comentarios, compartidos.
  * **Control antifraude:** Detecta URLs duplicadas, videos borrados antes de tiempo y ratios anómalos de vistas vs. interacciones (señal de compra de bots) marcando la pieza para revisión humana antes de liquidar el bono.
* **Liquidación y Pagos:** Cálculo automático de lo devengado por cada creador (`Base + Bono por umbral de vistas` o `Vistas verificadas × CPM`), con estado de pago (`Pendiente / Aprobado / Pagado`) y soporte multimoneda (ARS / USD / Transferencia / Crypto).

---

### Módulo 5: Dashboard Diario de Impacto, CPM y Efecto Halo
La sala de control que demuestra resultados con rigor numérico. Tiene dos vistas: **Vista Agencia (Interna)** y **Portal Ejecutivo (Cliente Político)**.

* **Métricas Principales (KPIs):**
  * **Alcance Total Acumulado** desglosado en 3 capas:
    1. *Cuenta Propia del Político* (videos semilla).
    2. *Red de Amplificadores* (distribución paga/coordinada).
    3. *Efecto Halo Orgánico* (menciones y videos de terceros *no pagos* detectados sobre el mismo tema/video).
  * **CPM Efectivo Real:** `Inversión total de la oleada / (Vistas totales / 1.000)`. Comparativa automática contra el CPM promedio de pauta tradicional en Meta/YouTube.
  * **Hit Rate por Formato y por Eje Narrativo:** Qué temas y formatos viajan más lejos para ese político.
  * **Balance de Conversación:** Distribución de piezas por ángulo (a favor / debate / crítica) y volumen de comentarios generados.
  * **Impacto en el "Producto":** Evolución diaria de seguidores del político, búsquedas de su nombre y tasa de retención/interacción en sus cuentas propias.
* **Resumen Diario Automatizado (AI Daily Digest):** Cada mañana el sistema genera un reporte ejecutivo de 1 minuto (enviable por WhatsApp/Email) destacando: qué video explotó ayer, qué creador tuvo el mejor CPM, qué formato nuevo detectó el Radar y qué acción conviene tomar hoy.

---

### Módulo 6: Motor de Automatización e IA Nativo (Sin dependencia de Composio)
Capa interna de orquestación que corre en segundo plano para los módulos 2, 3, 4 y 5:

* **Jobs programados (Cron/Queues):**
  * *Diario / Semanal:* Barrido de watchlists del Radar de Outliers.
  * *Cada 6 horas:* Actualización de vistas y engagement de todas las oleadas activas.
  * *Diario (08:00 hs):* Generación y envío del *Daily Digest* por político.
* **Capa de Ingesta de Redes:** Integración modular con proveedores de datos públicos (ej. Apify Actors para TikTok/Instagram/X/YouTube + APIs oficiales donde corresponda) aislada detrás de un adaptador propio para poder cambiar de proveedor sin tocar el resto del software.
* **Router de Modelos IA:** Soporte agnóstico de LLMs (Gemini / Claude / OpenAI) para análisis de hooks, generación de guiones, sugerencia de ángulos y resúmenes ejecutivos.

---

## 6. Modelo de Datos Core (Multi-Tenant)

```mermaid
erDiagram
    POLITICIAN ||--o{ NARRATIVE_PILLAR : defines
    POLITICIAN ||--o{ STRATEGIC_ASSET : receives
    POLITICIAN ||--o{ TOPIC_BACKLOG : prioritizes
    POLITICIAN ||--o{ SEED_VIDEO : owns
    POLITICIAN ||--o{ WATCHLIST_ACCOUNT : monitors
    POLITICIAN ||--o{ DISTRIBUTION_WAVE : funds
    POLITICIAN ||--o{ DAILY_METRIC : tracks

    WATCHLIST_ACCOUNT ||--o{ OUTLIER_VIDEO : produces
    OUTLIER_VIDEO ||--o{ SEED_VIDEO : inspires
    NARRATIVE_PILLAR ||--o{ TOPIC_BACKLOG : categorizes
    STRATEGIC_ASSET ||--o{ TOPIC_BACKLOG : backs
    TOPIC_BACKLOG ||--o{ SEED_VIDEO : becomes
    NARRATIVE_PILLAR ||--o{ SEED_VIDEO : frames

    SEED_VIDEO ||--o{ DISTRIBUTION_WAVE : launches
    DISTRIBUTION_WAVE ||--o{ AMPLIFIER_ASSIGNMENT : contains
    AMPLIFIER ||--o{ AMPLIFIER_ASSIGNMENT : executes
    AMPLIFIER_ASSIGNMENT ||--o{ METRIC_SNAPSHOT : logs
    AMPLIFIER_ASSIGNMENT ||--o| PAYOUT : generates
```

### Entidades principales
* **`politicians` (Tenants):** Configuración del político, ICP, cuentas oficiales, presupuesto y accesos al portal.
* **`narrative_pillars` & `strategic_assets`:** Ejes temáticos y biblioteca de mensajes/presentaciones estratégicas compartidas con el político (ej. *Oxígeno, Buenos Aires!*).
* **`topic_backlog`:** Cola priorizada de ideas del político (`type: evergreen | coyuntura`, `priority_order`, origen Excel/Político/Félix, postura rápida y brief listo para Claude).
* **`watchlist_accounts` & `outlier_videos`:** Cuentas monitoreadas y videos detectados con `outlier_score`, análisis IA y estado de frescura.
* **`seed_videos`:** Videos producidos por Félix (`goal: reach | depth`, guión, links oficiales, pack de distribución).
* **`amplifiers`:** CRM global de creadores/comentaristas con tarifas, mediana de vistas, estilo y reglas de conflicto.
* **`distribution_waves` & `amplifier_assignments`:** Cada oleada vinculada a un video semilla y cada asignación individual (`angle: support | critique | debate | humor`, URL publicada, estado antifraude).
* **`metric_snapshots` & `payouts`:** Historial de vistas/interacciones en el tiempo y liquidación financiera por creador y por político.

---

## 7. Arquitectura Técnica Recomendada

Diseñada para ser **rápida de construir, arrancable en capas gratuitas (casi USD \$0/mes en hosting para el piloto) y escalable a decenas de políticos**:

### Estrategia de Boilerplate Multi-Tenant (No partir de cero)
Para no perder semanas programando login, organizaciones, invitaciones de colaboradores, roles y panel Super-Admin desde cero, **Cosa Pública OS** arranca sobre una base multi-tenant probada:
1. **Stack principal recomendado (100% Open-Source / Free-tier friendly):** **Next.js + Supabase + Better Auth** (con los plugins nativos `organization` para tenants/colaboradores y `admin` para Super-Admin + *impersonation*, sin costo de licencia).
2. **Alternativa comercial llave en mano:** **Makerkit (Next.js + Supabase)** si se prefiere licencia única paga con toda la UI B2B prearmada.
3. **Alternativa de reciclado:** Reutilizar una base propia existente (por ejemplo, en PHP/Laravel) únicamente si se prioriza reciclar pantallas ya construidas por sobre el ecosistema moderno de UI interactiva e integraciones IA/MCP en TypeScript.

### Stack Técnico por Capa y Costo Inicial (Piloto Político 1)

| Capa | Tecnología | Rol en Cosa Pública OS | Costo inicial (Piloto) |
| :--- | :--- | :--- | :--- |
| **App Web (Admin + Portal Tenant)** | **Next.js (React + TypeScript)** + Tailwind CSS + Shadcn UI + Recharts | Una sola base de código para el Backoffice Concierge de Cosa Pública y el Portal interactivo de cada político (drag & drop de temas, importador Excel, dashboards). | **\$0** (Vercel Hobby o Railway) |
| **Base de Datos y Storage** | **Supabase (PostgreSQL)** | Almacenamiento principal con **Row-Level Security (RLS)** para aislamiento estricto entre políticos, más storage para archivos/dossiers. | **\$0** (tier gratuito de Supabase) |
| **Auth Multi-Tenant e Impersonation** | **Better Auth** (`organization` + `admin`) | Login de políticos, invitación de colaboradores internos, roles por tenant y modo **"Ver como Político X"** desde el Super-Admin. | **\$0** (Open-Source) |
| **Workers y Tareas Programadas** | **Railway** (Node / Python workers & cron) | Ejecución en segundo plano del Radar de Outliers, actualización automática de vistas de oleadas cada 6–12 hs y envío del reporte diario. | **\$0 – \$5/mes** (plan inicial) |
| **Emails y Notificaciones** | **Brevo** | Envío transaccional y de campañas: invitaciones a políticos/colaboradores, alertas de coyuntura, briefs a amplificadores y *Daily Growth Digest*. | **\$0** (tier gratuito: hasta 300 emails/día) |
| **Inteligencia Artificial** | **API de Claude / Gemini** | Análisis de hooks *outlier*, generación de guiones, packs de ángulos (a favor/crítica/debate) y resumen diario. *(En Fase 2 se suma servidor MCP nativo para la cuenta de Claude de Félix).* | **Pago por uso** (~USD \$10–\$30/mes) |
| **Ingesta de Métricas Sociales** | **Apify** + APIs oficiales (YouTube / Meta) | Adaptadores desacoplados para leer vistas, likes y comentarios públicos de TikTok, Instagram Reels, X y Shorts. | **\$0 – \$25/mes** (tier gratuito inicial) |

> **Costo operativo estimado del Piloto (1 a 3 políticos):** Hosting, base de datos, autenticación y emails arrancan en **\$0 a \$5/mes**, con un gasto variable acotado solo al consumo real de APIs de IA y lectura de métricas (~USD \$15–\$60/mes).

---

## 8. Propuesta de Valor y Modelo Económico para Político 1 (Piloto 90 días)

Esta sección sirve como base directa para la conversación con **Político 1** para asegurar los recursos del piloto:

### Qué obtiene Político 1
1. **Producción continua de alto impacto:** 8 a 12 videos semilla mensuales basados en formatos validados con datos (no en intuición).
2. **Multiplicación garantizada de conversación:** Activación de una red de decenas de comentaristas/creadores alrededor de cada mensaje clave, rompiendo la burbuja propia.
3. **Transparencia total en tiempo real:** Acceso al **Portal Ejecutivo de Cosa Pública** para auditar cada video, cada link publicado, las vistas acumuladas y el costo real por cada 1.000 impactos (CPM).
4. **Ventaja de pionero (*Early Mover*):** Ser el primer espacio político en operar con infraestructura de IA + distribución en red, con condiciones preferenciales de socio piloto.

### Estructura de referencia económica (2 bloques 100% transparentes)
Para máxima claridad ante el político, el presupuesto se divide en **dos bloques transparentes**:

1. **Bloque A — Plataforma Cosa Pública OS + Producción Continua (USD \$600 / mes):**  
   Cubre la operación de la plataforma privada del político (Portal Ejecutivo, Cola de 50 Ideas + Coyuntura, Radar de Outliers IA) y la producción semanal de **2 a 3 videos semilla** y piezas visuales (Félix) + gestión integral de las oleadas.
2. **Bloque B — Fondo de Amplificación por Performance (CPM de referencia: USD \$2,50 por cada 1.000 vistas verificadas):**  
   Presupuesto 100% variable y auditable contra links y vistas reales en el dashboard:
   * **USD \$250** → **100.000 vistas/personas alcanzadas**
   * **USD \$500** → **200.000 vistas/personas alcanzadas**
   * **USD \$1.000** → **400.000 vistas/personas alcanzadas**
   * **USD \$2.500** → **1.000.000 vistas/personas alcanzadas**
   *(A esto se suma, sin costo adicional, todo el **Efecto Halo Orgánico** generado por medios y creadores no pagos que levantan la conversación.)*

### Metas de validación del Piloto (90 días)
* **Mes 1 (Arranque y Calibración):** Plataforma operativa, 8–12 videos semilla publicados, primeros 15–25 amplificadores activos, línea base de CPM establecida.
* **Mes 2 (Optimización de Formatos y Escala):** Radar de Outliers operando semanalmente, 30–50 amplificadores activos, primeros formatos *outlier* replicados y medición inicial de *Organic Halo*.
* **Mes 3 (Consolidación y Caso de Éxito):** Red estable, reducción sostenida del CPM efectivo frente a pauta tradicional, reporte de impacto integral listo para renovar y escalar a Político 2, 3 y siguientes.

---

## 9. Roadmap de Implementación (90 Días)

| Fase | Duración | Entregables Clave |
| :--- | :--- | :--- |
| **Fase 1: MVP Operativo (Político 1 en vivo)** | Semanas 1–3 | Arquitectura multi-tenant en PostgreSQL con logins por rol; Módulo 1 (Ficha Político + Biblioteca de Presentaciones + **Cola Colaborativa de Temas con importador Excel, drag & drop y botón de Coyuntura**); Módulo 3 (Tablero de Videos Semilla de Félix + **Brief 1-Clic para Claude** + Generador de Packs); Módulo 4 (CRM de Amplificadores + Gestión de Oleadas + Carga de Links y Liquidación); Portal Ejecutivo para Político 1. |
| **Fase 2: Automatización e Inteligencia IA** | Semanas 4–7 | Módulo 2 (Radar de Outliers automatizado con watchlists y Outlier Score); **Servidor MCP de Cosa Pública conectado directo a la cuenta de Claude de Félix**; Tracking automático de vistas por link cada 6–12 hs; Reglas antifraude básicas; *Daily Growth Digest* automático. |
| **Fase 3: Escala Multi-Político (3 a 10+ clientes)** | Semanas 8–12 | Onboarding rápido de nuevos políticos; Reglas de exclusividad/conflicto de creadores; Detector de *Organic Halo* (menciones no pagas); Portal de autogestión para que los propios amplificadores tomen briefs y suban sus links. |

---

## 10. Riesgos, Gobernanza y Mitigaciones

* **Fraude de vistas / Bots en amplificadores:** Mitigado con validación automática de ratio vistas/interacciones, revisión de picos anómalos y liberación de bonos solo tras verificación de 72 hs / 7 días.
* **Confidencialidad entre políticos (Multi-tenant):** Aislamiento a nivel de base de datos (RLS), accesos por rol estrictos y separación contractual de estrategias.
* **Dependencia de plataformas sociales (cambios en TikTok/IG/X):** Adaptadores de ingesta desacoplados y distribución simultánea en al menos 3 plataformas (IG Reels, TikTok, X/Shorts) para no depender de un solo algoritmo.
* **Saturación de formatos:** Cadencia obligatoria de renovación semanal alimentada por el Radar de Outliers y rotación de ángulos en la red de amplificadores.
