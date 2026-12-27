import type { ArticuloSemilla } from "./articulos";

/**
 * Guías de Andalucía por especie (diciembre de 2026).
 *
 * Responden a búsquedas de toda la comunidad —«dónde pescar black bass en
 * Andalucía», «lucio Andalucía»— que ninguna página de provincia cubre.
 *
 * Todo lo legal sale literal de la Resolución de 19 de diciembre de 2019
 * (BOJA nº 7 de 2020) y de la Orden de 13 de enero de 2023 (BOJA nº 15),
 * comprobado contra los PDF oficiales. Si cambia alguna, se cambia aquí, en
 * prisma/andalucia.ts y en las notas legales de prisma/seed.ts a la vez.
 */
export const ARTICULOS_GUIAS_2026: ArticuloSemilla[] = [
  {
    slug: "donde-pescar-black-bass-en-andalucia",
    titulo: "Dónde pescar black bass en Andalucía 2026: embalses por provincia",
    entradilla:
      "Todos los embalses donde el BOJA permite pescar y devolver el black bass, provincia por provincia, con épocas, señuelos y qué hacer fuera de zona.",
    provincia: null,
    especie: "black-bass",
    diasAtras: 0,
    contenido: `El black bass (Micropterus salmoides) es el pez que más gente saca a los embalses andaluces y también el que más dudas legales trae: **es una especie exótica invasora y solo se puede pescar, y devolver al agua, en las aguas que delimita la Junta**. Fuera de ellas, si pica uno, hay que sacrificarlo.

Aquí tienes todas esas aguas en un solo sitio, provincia por provincia, tal y como las publica el BOJA, con enlace a la ficha de cada embalse que tenemos (especies, accesos y cuánta agua lleva hoy).

## Lo esencial en 30 segundos

- **Dónde se puede**: solo en las masas de agua de la Resolución de 19 de diciembre de 2019. Hay listado en siete provincias.
- **Dónde no**: en **Almería no hay ninguna**. Tampoco en los embalses que no salen en la lista, aunque estén al lado de uno que sí.
- **Cuándo**: todo el año. Las especies exóticas no tienen veda (artículo 8.1 de la orden de 2023), dentro del horario hábil: de una hora antes de la salida del sol a una hora después de la puesta.
- **Talla mínima**: no tiene.
- **Si pica fuera de zona**: sacarlo del agua, sacrificarlo en el momento y transportarlo solo muerto (artículo 8.6).

## Embalses delimitados para black bass, provincia por provincia

Los que van con enlace tienen ficha en esta web. Los demás también están en la lista oficial, pero todavía no tienen ficha propia.

### Sevilla

- **Embalses**: [El Pintado](/sevilla/el-pintado), [José Torán](/sevilla/jose-toran), [Huesna](/sevilla/huesna), [Cala](/sevilla/cala), [Cazalla de la Sierra](/sevilla/cazalla-de-la-sierra), [Los Molinos](/sevilla/los-molinos) (Castilblanco de los Arroyos), [La Minilla](/sevilla/la-minilla), [Gergal](/sevilla/gergal), [Puebla de Cazalla](/sevilla/puebla-de-cazalla), [Torre del Águila](/sevilla/torre-del-aguila) y el embalse y contraembalse del [Agrio](/sevilla/agrio).
- **Con condiciones**: [Retortillo](/sevilla/retortillo), fuera de su zona de refugio de pesca.
- **Tramos de río**: el [Viar desde la presa de Melonares hasta Cantillana](/sevilla/viar-melonares-cantillana), el [Guadalquivir entre las presas de Cantillana y Alcalá del Río](/sevilla/guadalquivir-cantillana-alcala-del-rio) y el canal de Alfonso XIII con su brazo ciego.
- **Fuera**: el [Guadaíra](/sevilla/guadaira-oromana). Un bass ahí se sacrifica.

### Cádiz

- **Los diez de la provincia**: [Zahara-El Gastor](/cadiz/zahara-el-gastor), [Almodóvar](/cadiz/almodovar), [Arcos](/cadiz/arcos-de-la-frontera), [Barbate](/cadiz/barbate), [Bornos](/cadiz/bornos), [Celemín](/cadiz/celemin), [Charco Redondo](/cadiz/charco-redondo), [Guadalcacín](/cadiz/guadalcacin), [Guadarranque](/cadiz/guadarranque) y [Los Hurones](/cadiz/los-hurones).

### Córdoba

- **Embalses**: [Yeguas](/cordoba/yeguas), Martín Gonzalo, [Guadalmellato](/cordoba/guadalmellato), [Sierra Boyera](/cordoba/sierra-boyera), [Puente Nuevo](/cordoba/puente-nuevo), [La Breña II](/cordoba/la-brena-ii), [Vadomojón](/cordoba/vadomojon) y Arenoso.
- **Con condiciones**: San Rafael de Navallana y [Bembézar](/cordoba/bembezar), fuera de su zona de refugio de pesca; [Iznájar](/cordoba/iznajar), con las medidas excepcionales que fija la orden (por el siluro y el mejillón cebra, solo se pesca en sus tramos habilitados).
- **Fuera**: [La Colada](/cordoba/la-colada).

### Granada

- **Embalses**: [Colomera](/granada/colomera), [Cubillas](/granada/cubillas), [Béznar](/granada/beznar) y [Negratín](/granada/negratin).
- **Con condiciones**: [Bermejales](/granada/bermejales), con los condicionantes y medidas excepcionales que se establezcan.
- **Fuera**: [Canales](/granada/canales), [Quéntar](/granada/quentar), [Rules](/granada/rules) y [El Portillo](/granada/el-portillo).

### Huelva

- **Con ficha**: [Aracena](/huelva/aracena), [Zufre](/huelva/zufre), [Chanza](/huelva/chanza), [Andévalo](/huelva/andevalo), [Piedras](/huelva/piedras), [Jarrama](/huelva/jarrama) y [Corumbel](/huelva/corumbel).
- **El resto de la lista**: Candoncillo, Silillos I y II, Nerva (Charca la Isla), Zumajo, Beas, Odiel-Perejil, Campofrío, Asturiano-Olivarga, Sierra León (Puerto León), Cerro del Andévalo, Calabazar, San Miguel, San Bartolomé, La Joya, La Cueva de la Mora, Las Umbrías, Cabezas Rubias (Aguas Miel), Campanario, Los Machos, Tamujoso, Mina de Soloviejo, Campillo, Francisco Zorrero (Zalamea), Riscoso y los pantanos viejo y nuevo de Castillo de las Guardas.

### Jaén

- **Embalses**: [Tranco de Beas](/jaen/tranco-de-beas), [Guadalén](/jaen/guadalen), El Dañador, [Giribaile](/jaen/giribaile), [Guadalmena](/jaen/guadalmena), La Fernandina (Panzacola), [Rumblar](/jaen/rumblar), Zocueca, Encinarejo, [Jándula](/jaen/jandula) y Víboras.
- **Fuera**: [Quiebrajano](/jaen/quiebrajano) y [La Bolera](/jaen/la-bolera). La Bolera es coto de trucha arcoíris, pero no área de black bass.

### Málaga

- **Embalses**: Conde de Guadalhorce, [Guadalhorce-Guadalteba](/malaga/guadalhorce-guadalteba), [Tajo de la Encantada](/malaga/tajo-de-la-encantada), [La Viñuela](/malaga/la-vinuela), [La Concepción](/malaga/la-concepcion), [Casasola](/malaga/casasola) y [El Limonero](/malaga/el-limonero)-Agujero.
- **Ojo**: en el complejo del Guadalhorce y en La Viñuela hay mejillón cebra. Solo se pesca desde la orilla, en los tramos autorizados.

### Almería

- **Ninguna.** Ni [Benínar](/almeria/beninar) ni [Cuevas de Almanzora](/almeria/cuevas-de-almanzora), que además [está cerrado salvo un tramo de unos 1.970 m](/blog/cuevas-de-almanzora-mejillon-cebra-2026). Un black bass en Almería se sacrifica siempre.

## Dónde merece más la pena

La lista legal te dice dónde puedes. Esto es dónde suele haber más y mejor pez, según lo que recogemos en cada ficha:

- **El de referencia en Sevilla**: [José Torán](/sevilla/jose-toran). Piedra, troncos y ramas sumergidas. Hay mucha competición, así que mira el calendario federativo.
- **Agua clara y peces grandes**: [La Breña II](/cordoba/la-brena-ii), el [Tranco de Beas](/jaen/tranco-de-beas) y el [Guadalhorce-Guadalteba](/malaga/guadalhorce-guadalteba). Hilo fino y colores naturales.
- **Con embarcación**: [Guadalcacín](/cadiz/guadalcacin) e [Iznájar](/cordoba/iznajar), siempre con la autorización de navegación en regla.
- **Mucha orilla para moverse**: [Andévalo](/huelva/andevalo), [Guadalmena](/jaen/guadalmena) y [Giribaile](/jaen/giribaile).
- **Madera en el agua**: [Barbate](/cadiz/barbate) y [Puente Nuevo](/cordoba/puente-nuevo).

Si buscas lo más cercano a casa, en [pescar cerca de tu ciudad](/cerca-de) tienes cada embalse ordenado por distancia y con su situación legal.

## Cuándo pescarlo

No hay veda, pero el pez no come igual todo el año:

- **Marzo a mayo**: la mejor época. El agua se templa, el bass sube a las orillas someras para frezar y está activo todo el día. Si ves un nido vigilado, déjalo en paz: el pez no come, solo defiende.
- **Junio a septiembre**: madrugadas y últimas horas de luz. Con el sol alto se va a la sombra y al fondo. Recuerda que el horario hábil acaba una hora después de la puesta del sol.
- **Octubre y noviembre**: segunda temporada buena. Persigue al alevín en las colas y en las puntas.
- **Diciembre a febrero**: lento y profundo. Vinilo despacio pegado al fondo y paciencia.

El detalle mes a mes, para Sevilla, está en [cuándo pescar en Sevilla](/blog/cuando-pescar-sevilla), y la nota del día en el [calendario solunar](/calendario).

## Qué llevar en la caja

- **Para empezar**: un [vinilo shad verde sandía](/aparejos/vinilo-shad-verde-sandia) en [cabeza plomada](/aparejos/cabeza-plomada). El comodín.
- **Peces apáticos o con frío**: [senko negro](/aparejos/vinilo-senko-negro) o [senko sandía con purpurina](/aparejos/vinilo-senko-sandia-purpurina) en [texas rig](/aparejos/texas-rig), para meterlo entre ramas sin enganchar.
- **Amanecer y atardecer de verano**: [popper](/aparejos/popper-superficie) o [paseante](/aparejos/paseante-superficie).
- **Vegetación y ramas**: [spinnerbait blanco](/aparejos/spinnerbait-blanco).
- **Para localizar peces rápido**: [crankbait pequeño](/aparejos/crankbait-pequeno).
- **Agua turbia**: [shad chartreuse](/aparejos/vinilo-shad-chartreuse) o [shad blanco](/aparejos/vinilo-shad-blanco).

Más detalle por especie y por estación en [mejores señuelos y cebos para los embalses de Andalucía](/blog/mejores-senuelos-y-cebos-embalses-andalucia). La ficha completa de la especie, en [black bass](/especies/black-bass).

## Si pica fuera de zona delimitada

Pasa más de lo que parece: un bass entra en un embalse que no está en la lista, o en un río que baja de uno que sí. Lo que dice la orden (artículo 8.6):

1. No se devuelve al agua.
2. Se sacrifica en el momento.
3. Se retira del medio natural: puedes llevártelo para consumo propio o tirarlo a un contenedor de orgánico.
4. Solo se transporta muerto. Llevar un bass vivo de un agua a otra es justo lo que la ley quiere evitar.

Lo explicamos con más calma en [black bass en Andalucía: ¿lo devuelves o no?](/blog/especies-invasoras-que-hacer).

## Antes de salir

- **Licencia** de pesca continental andaluza en vigor: [cómo sacarla y cuánto cuesta](/blog/licencia-de-pesca-andalucia).
- **Dos cañas como máximo** fuera de aguas trucheras, separadas un máximo de 10 metros (artículo 9.1).
- **Sin sonda ni buscador de peces** en la embarcación o el pato: la orden los prohíbe (artículo 10.5). Patos, kayaks y barcas necesitan su inscripción y su autorización de navegación.
- **Desinfecta el equipo** al cambiar de embalse: agua caliente a más de 60 ºC o 3-4 gotas de lejía por litro (artículo 11). Es lo que frena al mejillón cebra.

> Según la Resolución de 19 de diciembre de 2019 ([BOJA nº 7 de 2020](https://www.juntadeandalucia.es/boja/2020/7/BOJA20-007-00006-101-01_00167639.pdf)) y la Orden de 13 de enero de 2023 ([BOJA nº 15](https://www.juntadeandalucia.es/boja/2023/15/BOJA23-015-00027-1274-01_00276351.pdf)). Comprobado en diciembre de 2026. Las normas pueden cambiar: mira el portal oficial antes de cada salida.`,
  },
  {
    slug: "donde-pescar-carpa-en-andalucia",
    titulo: "Dónde pescar carpa en Andalucía: mejores embalses y normativa",
    entradilla:
      "Los mejores embalses andaluces para carpa común y royal, qué dice la orden de 2023 (sin cebar el agua ni pesca nocturna), cebos que funcionan y épocas.",
    provincia: null,
    especie: "carpa-comun",
    diasAtras: 0,
    contenido: `La carpa es el pez más repartido de Andalucía y el que menos complica la ley: **puede pescarse en casi cualquier embalse o río donde viva**, a diferencia del black bass o el lucio, que dependen de una lista cerrada de aguas. Aun así tiene sus reglas, y un par de ellas (cebar el agua y pescar de noche) chocan con lo que se ve en vídeos de carpfishing de otros países.

## Lo esencial

- **Dónde**: todas las aguas continentales de Andalucía donde está presente, salvo aguas trucheras, refugios de pesca y donde otra norma lo limite (Orden de 13 de enero de 2023, artículo 8.5).
- **Variedades**: la Resolución de 2019 incluye a la carpa «en todas sus variedades». La royal o de espejo es la misma especie (Cyprinus carpio) y sigue las mismas reglas que la común.
- **Cuándo**: todo el año, sin veda. Horario: de una hora antes de la salida del sol a una hora después de la puesta. **No hay pesca nocturna** fuera de las competiciones oficiales que la necesiten (artículo 4).
- **Talla mínima**: no tiene.
- **Cañas**: dos como máximo en aguas no trucheras, separadas un máximo de 10 metros (artículo 9.1).
- **Cebar el agua: prohibido** salvo en competiciones oficiales de la Federación Andaluza (artículo 9.4).
- **Transporte**: solo muerta. Nunca se suelta una carpa en otra agua.

## Zona delimitada y no delimitada: qué cambia con la carpa

Con el bass, estar o no en la lista lo decide todo. Con la carpa casi nunca, porque su área, fijada en la Resolución de 19 de diciembre de 2019 (apartado cuarto), es **toda el agua continental andaluza donde vive**, menos los cursos altos y fríos que no son aptos para ella.

Las dos excepciones que sí importan:

- **Aguas trucheras y refugios de pesca**: ahí no se pesca carpa. Hay una salvedad: en las aguas trucheras de los embalses de [Canales](/granada/canales), [Quéntar](/granada/quentar), [Bermejales](/granada/bermejales), [Béznar](/granada/beznar), [Tranco de Beas](/jaen/tranco-de-beas), Francisco Abellán, [La Bolera](/jaen/la-bolera) y San Clemente sí se puede, porque la carpa ya estaba antes de 2007.
- **Normas de cada sitio**: un embalse cerrado (como [Cuevas de Almanzora](/blog/cuevas-de-almanzora-mejillon-cebra-2026), salvo su tramo oeste), una zona de protección de abastecimiento o las orillas autorizadas de los embalses con mejillón cebra mandan por encima.

Y si en algún agua concreta la carpa no estuviera dentro de su área, la regla es la de cualquier invasora: se sacrifica y no se devuelve (artículo 8.6).

## Los mejores embalses de Andalucía para carpa

Según lo que recogemos en cada ficha, estos son los que tienen más carpa y mejor acceso desde la orilla:

### Los de carpa segura

- [Bornos](/cadiz/bornos) y [Arcos](/cadiz/arcos-de-la-frontera) (Cádiz): el Guadalete embalsado. Con maíz en el fondo no se vuelve de vacío.
- [Guadalcacín](/cadiz/guadalcacin) (Cádiz): por todo el embalse y de buen tamaño en las colas.
- [Iznájar](/cordoba/iznajar) (Córdoba): el pez de Iznájar. Ojo, solo se pesca desde los tramos habilitados por el siluro y el mejillón cebra.
- [Torre del Águila](/sevilla/torre-del-aguila) (Sevilla): embalse de campiña, carpa por todas partes.
- [El Pintado](/sevilla/el-pintado) (Sevilla): dominante junto con el barbo, en plena Sierra Norte.

### Para carpa grande

- [Negratín](/granada/negratin) (Granada): mucha orilla y ejemplares grandes.
- [Bermejales](/granada/bermejales) (Granada): muy buscado por los carpistas, lejos de las playas de baño en verano. Tiene mejillón cebra: solo orilla y en los tramos autorizados.
- [Guadalhorce-Guadalteba](/malaga/guadalhorce-guadalteba) (Málaga): grandes ejemplares en las bahías de poco fondo, también con mejillón cebra.

### Cerca de casa

- [Puebla de Cazalla](/sevilla/puebla-de-cazalla) y [Gergal](/sevilla/gergal) si sales de Sevilla.
- [Piedras](/huelva/piedras) si sales de Huelva: el de la carpa más fácil de los del oeste.
- [Guadalmellato](/cordoba/guadalmellato) si sales de Córdoba.
- [Vadomojón](/cordoba/vadomojon) y [Sierra Boyera](/cordoba/sierra-boyera), mucha lámina y carpa de sobra.

Desde cualquier otra ciudad, en [pescar cerca de tu ciudad](/cerca-de) tienes los embalses por distancia.

## Cebos: qué poner en el anzuelo

Como no se puede cebar el agua, **todo el trabajo lo hace lo que lleva el anzuelo**. Lo que mejor funciona en Andalucía:

- [Maíz dulce](/aparejos/maiz-dulce): dos o tres granos. El cebo por excelencia y el que menos falla.
- [Masilla de pan con matalahúva](/aparejos/masilla-pan-matalahuva): el clásico andaluz. El anís se nota en el agua.
- [Pan](/aparejos/pan): corteza flotante para pescarlas en superficie en verano.
- [Pellets de halibut](/aparejos/pellets-halibut): perforados y en pelo, como cebo de anzuelo. Para carpa grande.
- **Boilies**: lo mismo, montados en pelo. Duran mucho en el agua y espantan a los peces pequeños.
- [Lombriz](/aparejos/lombriz-de-tierra): funciona, aunque se la come antes cualquier otra especie.

El montaje de siempre es el [montaje de fondo corredizo](/aparejos/montaje-fondo-corredizo): la carpa se lleva el cebo sin notar el plomo. Más sobre cebos en [qué cebo usar para la carpa](/blog/que-cebo-para-carpa).

### Sobre el engodo

La orden prohíbe «arrojar o incorporar a las aguas cualquier producto para atraer» a los peces y «cebar las aguas antes o durante la pesca», con la única excepción de las competiciones oficiales (artículo 9.4). Eso incluye echar puñados de engodo, de [cáñamo](/aparejos/canamo-tostado) o de pellets al agua, y también los barcos cebadores teledirigidos, que además prohíbe expresamente el artículo 10.5. Si compites en una prueba oficial, las bases dicen qué se permite.

## Cuándo pescar carpa

- **Abril a junio**: la mejor época. El agua se templa y la carpa come mucho antes y después de frezar.
- **Verano**: primeras y últimas horas de luz y en superficie con pan. Al mediodía, sombra y fondo.
- **Septiembre a noviembre**: segunda buena época. Comen para el invierno.
- **Invierno**: lenta. Días soleados tras varios días estables y orillas que dan al sur.

## Antes de salir

- [Licencia de pesca continental andaluza](/blog/licencia-de-pesca-andalucia) en vigor.
- **Manipulación**: moqueta o colchoneta, manos mojadas y vuelta rápida al agua. Cómo hacerlo bien, en [cómo devolver un pez al agua](/blog/devolver-un-pez-al-agua).
- **Desinfección** del equipo entre embalses (artículo 11), sobre todo si vienes de uno con mejillón cebra.
- La ficha de la especie, con su semáforo legal: [carpa común](/especies/carpa-comun).

> Según la Resolución de 19 de diciembre de 2019 ([BOJA nº 7 de 2020](https://www.juntadeandalucia.es/boja/2020/7/BOJA20-007-00006-101-01_00167639.pdf)) y la Orden de 13 de enero de 2023 ([BOJA nº 15](https://www.juntadeandalucia.es/boja/2023/15/BOJA23-015-00027-1274-01_00276351.pdf)), artículos 4, 8, 9 y 10. Comprobado en diciembre de 2026. Mira el portal oficial antes de cada salida.`,
  },
  {
    slug: "donde-pescar-lucio-en-andalucia",
    titulo: "Dónde pescar lucio en Andalucía: las 15 aguas donde se puede",
    entradilla:
      "Solo 15 aguas andaluzas permiten pescar y devolver el lucio, y Sevilla, Huelva y Almería no tienen ninguna. La lista del BOJA, épocas y señuelos.",
    provincia: null,
    especie: "lucio",
    diasAtras: 0,
    contenido: `El lucio (Esox lucius) es el depredador más grande que se puede pescar en un embalse andaluz, y también la especie con la lista legal más corta: **solo hay 15 masas de agua en toda Andalucía donde se puede pescar y devolver al agua**. En el resto, un lucio capturado hay que sacrificarlo. En tres provincias enteras no hay ni una.

Esta guía recoge esa lista completa, provincia por provincia, leída directamente de la Resolución de 19 de diciembre de 2019 (apartado tercero).

## Lo esencial

- **Dónde se puede**: solo en las 15 aguas de abajo, repartidas entre Cádiz, Córdoba, Granada, Jaén y Málaga.
- **Dónde no hay ninguna**: **Sevilla, Huelva y Almería**.
- **Cuándo**: todo el año, sin veda, de una hora antes de la salida del sol a una hora después de la puesta.
- **Talla mínima**: no tiene.
- **Captura y suelta**: dentro de su área delimitada, se puede devolver. Fuera, se saca del agua, se sacrifica en el momento y solo se transporta muerto (artículo 8.6 de la orden de 2023).

## Las 15 aguas delimitadas para el lucio en Andalucía

### Cádiz (1)

- [Zahara-El Gastor](/cadiz/zahara-el-gastor). Es la única de la provincia. En los otros nueve embalses gaditanos, el lucio se sacrifica.

### Córdoba (4)

- [Puente Nuevo](/cordoba/puente-nuevo)
- [La Breña II](/cordoba/la-brena-ii)
- [Guadalmellato](/cordoba/guadalmellato)
- San Rafael de Navallana, fuera de su zona de refugio de pesca

Ni [Iznájar](/cordoba/iznajar), ni [Bembézar](/cordoba/bembezar), ni [Yeguas](/cordoba/yeguas), ni [Sierra Boyera](/cordoba/sierra-boyera) están en la lista del lucio, aunque sí en la del black bass.

### Granada (1)

- [Cubillas](/granada/cubillas). La única. En [Colomera](/granada/colomera), [Negratín](/granada/negratin), [Béznar](/granada/beznar) o [Bermejales](/granada/bermejales), un lucio se sacrifica.

### Jaén (5)

- [Guadalmena](/jaen/guadalmena)
- La Fernandina (Panzacola)
- [Giribaile](/jaen/giribaile)
- Zocueca
- [Rumblar](/jaen/rumblar)

[Guadalén](/jaen/guadalen), el [Jándula](/jaen/jandula) y el [Tranco de Beas](/jaen/tranco-de-beas) están delimitados para el black bass, pero no para el lucio.

### Málaga (4)

- Conde de Guadalhorce
- [Guadalhorce-Guadalteba](/malaga/guadalhorce-guadalteba)
- [La Viñuela](/malaga/la-vinuela)
- [La Concepción](/malaga/la-concepcion)

El [Tajo de la Encantada](/malaga/tajo-de-la-encantada), [Casasola](/malaga/casasola) y [El Limonero](/malaga/el-limonero) no están. Y en el complejo del Guadalhorce y en La Viñuela hay mejillón cebra: solo se pesca desde la orilla, en los tramos autorizados.

### Sevilla, Huelva y Almería (0)

- **Sevilla**: ninguna. Aunque casi todos sus embalses estén delimitados para el black bass, el lucio no está en ninguno. Si cae uno en [Torre del Águila](/sevilla/torre-del-aguila), por ejemplo, se sacrifica.
- **Huelva**: ninguna. Lo contamos en la [guía de Huelva](/blog/donde-pescar-en-huelva).
- **Almería**: ninguna, ni para lucio ni para black bass.

## Cuál elegir

- **Si sales de Córdoba**: [Guadalmellato](/cordoba/guadalmellato), [La Breña II](/cordoba/la-brena-ii) y [Puente Nuevo](/cordoba/puente-nuevo) están a menos de una hora. Pocas capitales tienen tanto lucio cerca.
- **Si sales de Jaén, Linares o Úbeda**: [Rumblar](/jaen/rumblar) y [Giribaile](/jaen/giribaile). [Guadalmena](/jaen/guadalmena) si no te importa conducir más.
- **Si sales de Málaga o la Costa del Sol**: [La Concepción](/malaga/la-concepcion) desde Marbella o Estepona; el [Guadalhorce-Guadalteba](/malaga/guadalhorce-guadalteba) desde Málaga y Antequera.
- **Si sales de Granada**: [Cubillas](/granada/cubillas), a veinte minutos por la autovía del norte.
- **Si sales de Sevilla**: el lucio que se puede devolver más cercano es el de [Zahara-El Gastor](/cadiz/zahara-el-gastor) o los de Córdoba.

## Cuándo pescar lucio

- **Febrero a abril**: antes y durante la freza se mueve a las colas y a las zonas someras con vegetación. Es cuando caen los más grandes.
- **Mayo y junio**: sigue activo en las colas, sobre todo con poca luz.
- **Verano**: el agua caliente le sienta mal. Primeras horas, algo más profundo y lances cortos para no agotarlo.
- **Octubre a diciembre**: segunda temporada buena, persiguiendo a los bancos de pez pequeño.

## Señuelos para lucio

- [Spinnerbait blanco](/aparejos/spinnerbait-blanco): su señuelo, entre vegetación.
- [Vinilo shad blanco](/aparejos/vinilo-shad-blanco) grande en [cabeza plomada](/aparejos/cabeza-plomada).
- [Shad chartreuse](/aparejos/vinilo-shad-chartreuse) si el agua está turbia.
- [Paseante de superficie](/aparejos/paseante-superficie) sobre praderas de vegetación sumergida.

**Bajo de acero o de fluorocarbono grueso siempre.** Sus dientes cortan el nailon normal en un segundo, y un lucio con el señuelo clavado y el hilo roto lo tiene muy mal. Usa pinzas largas para desanzuelar y no lo agarres por las agallas.

## Si lo vas a devolver

1. Sacadera de malla de goma, sin nudos.
2. Manos mojadas. Sujétalo por debajo del vientre, sin apretar.
3. Fuera del agua, lo justo para la foto.
4. Devuélvelo sujetándolo en el agua hasta que se vaya solo.

Lo explicamos con más detalle en [cómo devolver un pez al agua](/blog/devolver-un-pez-al-agua). Y si estás fuera de una de las 15 aguas, no lo devuelvas: sacrifícalo y retíralo del agua.

## Antes de salir

- [Licencia de pesca continental andaluza](/blog/licencia-de-pesca-andalucia) en vigor.
- Desinfecta el equipo entre embalses (artículo 11 de la orden): agua a más de 60 ºC o 3-4 gotas de lejía por litro.
- La ficha de la especie: [lucio](/especies/lucio).

> Según la Resolución de 19 de diciembre de 2019 ([BOJA nº 7 de 2020](https://www.juntadeandalucia.es/boja/2020/7/BOJA20-007-00006-101-01_00167639.pdf)), apartado tercero, y la Orden de 13 de enero de 2023 ([BOJA nº 15](https://www.juntadeandalucia.es/boja/2023/15/BOJA23-015-00027-1274-01_00276351.pdf)), artículos 4, 8 y 11. Comprobado en diciembre de 2026. Mira el portal oficial antes de cada salida.`,
  },
  {
    slug: "pescar-barbo-gitano-en-andalucia",
    titulo: "Pescar barbo gitano en Andalucía: veda, normativa y mejores embalses",
    entradilla:
      "Captura y suelta obligatoria y veda del 26 de febrero al 30 de junio. Los mejores embalses para barbo, técnicas de fondo, feeder y mosca.",
    provincia: null,
    especie: "barbo",
    diasAtras: 0,
    contenido: `El barbo gitano o barbo andaluz (Luciobarbus sclateri) es el pez autóctono que más se pesca en Andalucía: está en casi todos los embalses y ríos de la cuenca del Guadalquivir, del Guadalete y del sur, pelea como pocos y no necesita viajar lejos. Y es justo lo contrario que el black bass en lo legal: **no es invasor, es nuestro, y por eso siempre se devuelve al agua**.

## Lo esencial

- **Captura y suelta obligatoria**: los barbos solo se pueden pescar en esa modalidad, con devolución inmediata al agua de cada ejemplar (Orden de 13 de enero de 2023, artículo 7.2). No te lo puedes llevar.
- **Talla mínima**: no hay, porque no se puede retener ninguno, sea del tamaño que sea.
- **Periodo hábil**: del **1 de julio al 25 de febrero**, ambos incluidos, todos los días de la semana (artículo 7.2 y 7.3).
- **Veda**: del 26 de febrero al 30 de junio, que es cuando freza. En esas fechas no se pesca barbo.
- **Horario**: de una hora antes de la salida del sol a una hora después de la puesta (artículo 4).
- **Sin rejón**: si la devolución tiene que ser inmediata, no se guarda vivo en un rejón. La orden solo lo permite durante la veda en competiciones oficiales y en unas aguas concretas (Anexo V.3).

La boga de río sigue las mismas reglas de captura y suelta, con su propio periodo hábil: del 1 de mayo al 31 de enero.

## ¿Y si pica uno en veda?

Pasa a menudo en primavera, pescando carpa con maíz o black bass con vinilo. Desanzuela con cuidado y devuélvelo al agua en el momento. Lo que no se puede es pescarlo a propósito en esas fechas: montar para barbo, en su puesto y con su cebo, es pescar una especie en veda.

## Los mejores embalses de Andalucía para barbo

Según lo que recogemos en cada ficha, estos son los que más barbo tienen:

### Donde domina

- [El Pintado](/sevilla/el-pintado) (Sevilla): el embalse de barbo por excelencia de la provincia.
- [Zahara-El Gastor](/cadiz/zahara-el-gastor) (Cádiz): domina en agua limpia y con algo de corriente.
- [Bembézar](/cordoba/bembezar) (Córdoba): agua limpia de Sierra Morena y barbo por todas partes. Ojo con su zona de refugio de pesca.
- [Zufre](/huelva/zufre), [Aracena](/huelva/aracena) y [Jarrama](/huelva/jarrama) (Huelva): la sierra de Aracena, agua fresca y limpia.

### Muy buenos

- [Iznájar](/cordoba/iznajar): el Genil trae barbo en cantidad, sobre todo en las colas. Solo desde los tramos habilitados.
- [Bornos](/cadiz/bornos), [Arcos](/cadiz/arcos-de-la-frontera), [Guadalcacín](/cadiz/guadalcacin) y [Los Hurones](/cadiz/los-hurones): toda la cuenca del Guadalete.
- [Huesna](/sevilla/huesna): agua fría y buenos ejemplares.
- [Negratín](/granada/negratin): el Guadiana Menor trae barbo.
- [La Colada](/cordoba/la-colada) y el [Quiebrajano](/jaen/quiebrajano): el barbo es lo que más hay.

### Ríos

- [Guadalquivir entre Cantillana y Alcalá del Río](/sevilla/guadalquivir-cantillana-alcala-del-rio): ejemplares grandes en las tablas.
- [Viar por debajo de Melonares](/sevilla/viar-melonares-cantillana): busca las tablas por debajo de las correderas.

**Aguas trucheras**: algunos embalses de sierra son aguas trucheras, y ahí solo se pueden usar cebos artificiales sin muerte: cucharillas de un solo anzuelo sin arponcillo y hasta tres moscas en anzuelos simples sin arponcillo (artículo 9.2). Antes de montar con lombriz o maíz en un embalse de alta montaña, comprueba en su ficha si lo es.

## Técnicas

### Fondo

La de toda la vida y la que más barbo saca. [Montaje de fondo corredizo](/aparejos/montaje-fondo-corredizo): el plomo corre por el hilo y el barbo se lleva el cebo sin notar resistencia. Anzuelo pequeño y fuerte, y bajo fino.

- **Cebos**: [lombriz de tierra](/aparejos/lombriz-de-tierra), el mejor sin discusión; [maíz dulce](/aparejos/maiz-dulce), muy visible y aguanta el lance; [masilla de pan con matalahúva](/aparejos/masilla-pan-matalahuva), bien prensada para que aguante la corriente.
- **Dónde**: entradas de ríos y arroyos, colas con algo de corriente, cambios de fondo de piedra a fango.

### Feeder

La caña de feeder, con su puntera sensible, es perfecta para el barbo porque marca la picada mejor que ninguna. Pero cuidado con el cestillo: **cargarlo de engodo es incorporar producto al agua para atraer a los peces, y eso está prohibido fuera de las competiciones oficiales** (artículo 9.4). Usa la caña con un plomo normal y el cebo en el anzuelo.

### Mosca y vinilo pequeño

En ríos y colas con corriente, el barbo entra a ninfas pesadas pescadas pegadas al fondo y a vinilos pequeños tipo gusano. Es la técnica más deportiva y la que menos daña al pez, porque casi siempre se clava en la boca. En aguas trucheras el vinilo no vale: solo moscas y cucharillas sin arponcillo.

## Cuándo pescarlo

- **Julio y agosto**: abre la temporada. Primeras y últimas horas, en las colas y en los ríos con algo de corriente.
- **Septiembre a noviembre**: la mejor época del año. El agua baja de temperatura y el barbo come con ganas.
- **Diciembre a febrero**: más lento, pero los días templados tras lluvias, en las entradas de agua, son muy buenos. El 25 de febrero se cierra.

## Cómo devolverlo bien

1. Manos mojadas antes de tocarlo.
2. Nunca en tierra ni en piedra caliente: en la sacadera dentro del agua o sobre una moqueta mojada.
3. Desanzuela rápido. Con anzuelos sin arponcillo, mucho mejor.
4. Sujétalo en el agua, mirando a la corriente, hasta que se vaya solo.

Más en [cómo devolver un pez al agua](/blog/devolver-un-pez-al-agua) y en [¿se puede comer el barbo?](/blog/se-puede-comer-el-barbo). La ficha de la especie: [barbo](/especies/barbo).

> Según la Orden de 13 de enero de 2023 ([BOJA nº 15](https://www.juntadeandalucia.es/boja/2023/15/BOJA23-015-00027-1274-01_00276351.pdf)), artículos 2, 4, 7 y 9, y Anexo V.3. Comprobado en diciembre de 2026. Las fechas pueden cambiar con una nueva orden: mira el portal oficial antes de cada salida.`,
  },
  {
    slug: "mejores-senuelos-y-cebos-embalses-andalucia",
    titulo: "Mejores señuelos y cebos para embalses de Andalucía, por especie",
    entradilla:
      "Qué señuelo o cebo llevar para black bass, carpa, barbo y lucio en cada estación, con enlace a cómo se monta, y por qué la lucioperca no se busca.",
    provincia: null,
    diasAtras: 0,
    contenido: `En los embalses andaluces se pescan sobre todo cuatro especies: black bass, carpa, barbo y, en pocas aguas, lucio. Cada una come una cosa distinta y cambia de comportamiento con la estación. Esta guía te dice qué llevar para cada una según la época, con enlace a la ficha de cada señuelo y cebo, donde explicamos cómo se monta paso a paso.

Antes de nada, dos reglas de la orden de pesca que afectan a lo que llevas en la caja:

- **Anzuelos**: un solo sedal y un solo anzuelo, o un anzuelo triple para masilla, cucharilla y peces artificiales (artículo 9.1). Dos cañas como máximo fuera de aguas trucheras.
- **Prohibido cebar el agua** y echar cualquier producto para atraer a los peces, salvo en competiciones oficiales (artículo 9.4). Tampoco se puede usar como cebo, vivo o muerto, ninguna especie del catálogo de invasoras: ni cangrejo rojo, ni alburno, ni pez vivo de ningún tipo.

## Black bass

Solo se puede devolver en sus [aguas delimitadas](/blog/donde-pescar-black-bass-en-andalucia). Ficha de la especie: [black bass](/especies/black-bass).

### Primavera (marzo a mayo)

- [Vinilo shad verde sandía](/aparejos/vinilo-shad-verde-sandia) en [cabeza plomada](/aparejos/cabeza-plomada): el comodín cuando el pez sube a las orillas.
- [Spinnerbait blanco](/aparejos/spinnerbait-blanco): para peinar orillas con vegetación nueva.
- [Crankbait pequeño](/aparejos/crankbait-pequeno): para localizar peces activos rápido.

### Verano (junio a septiembre)

- [Popper](/aparejos/popper-superficie) y [paseante](/aparejos/paseante-superficie): solo al amanecer y al atardecer, pero cuando entra, entra fuerte.
- [Senko sandía con purpurina](/aparejos/vinilo-senko-sandia-purpurina) en [texas rig](/aparejos/texas-rig): con el sol alto, metido en la sombra de ramas y piedras.

### Otoño (octubre y noviembre)

- [Vinilo shad blanco](/aparejos/vinilo-shad-blanco): imita a los alevines que persigue en las colas.
- [Spinnerbait blanco](/aparejos/spinnerbait-blanco) y [crankbait](/aparejos/crankbait-pequeno) para cubrir agua.

### Invierno (diciembre a febrero)

- [Senko negro](/aparejos/vinilo-senko-negro) en [texas rig](/aparejos/texas-rig): caída lenta y mucha paciencia, pegado al fondo.
- [Cabeza plomada](/aparejos/cabeza-plomada) con un shad pequeño, recogida muy lenta.

**Agua turbia en cualquier época**: [shad chartreuse](/aparejos/vinilo-shad-chartreuse).

## Carpa

Se pesca en casi todas las aguas de Andalucía donde vive. Todo lo legal, en [dónde pescar carpa en Andalucía](/blog/donde-pescar-carpa-en-andalucia). Ficha: [carpa común](/especies/carpa-comun).

- **Primavera y otoño**: [maíz dulce](/aparejos/maiz-dulce) y [masilla de pan con matalahúva](/aparejos/masilla-pan-matalahuva) en [montaje de fondo corredizo](/aparejos/montaje-fondo-corredizo). Es cuando más come.
- **Verano**: [pan](/aparejos/pan) en superficie con las primeras luces; maíz en sombra y fondo a mediodía.
- **Para carpa grande**: [pellets de halibut](/aparejos/pellets-halibut) o boilies montados en pelo, como cebo de anzuelo.
- **Invierno**: cebo pequeño y vistoso, un par de granos de maíz o una bolita de masilla, en orillas que dan al sur.

## Barbo

Siempre captura y suelta, y con veda del 26 de febrero al 30 de junio. Todo lo legal, en [pescar barbo gitano en Andalucía](/blog/pescar-barbo-gitano-en-andalucia). Ficha: [barbo](/especies/barbo).

- **Julio y agosto**: [lombriz de tierra](/aparejos/lombriz-de-tierra) en las colas con algo de corriente, primeras y últimas horas.
- **Septiembre a noviembre**: lombriz, [maíz dulce](/aparejos/maiz-dulce) o [masilla](/aparejos/masilla-pan-matalahuva) a fondo con [montaje corredizo](/aparejos/montaje-fondo-corredizo). La mejor época.
- **Diciembre a febrero**: lombriz en las entradas de agua tras las lluvias.
- **En río**: ninfa o vinilo pequeño tipo gusano, pegado al fondo.

El [engodo de barbo](/aparejos/engodo-de-barbo) y el [cáñamo tostado](/aparejos/canamo-tostado) van al agua, no al anzuelo: según la orden, solo se pueden usar en competiciones oficiales.

## Lucio

Solo se puede devolver en [15 aguas de Andalucía](/blog/donde-pescar-lucio-en-andalucia). Ficha: [lucio](/especies/lucio).

- **Febrero a abril**: [spinnerbait blanco](/aparejos/spinnerbait-blanco) y [shad blanco](/aparejos/vinilo-shad-blanco) grande en las colas con vegetación.
- **Verano**: [paseante](/aparejos/paseante-superficie) sobre las praderas de vegetación sumergida, con poca luz.
- **Otoño e invierno**: shad grande en [cabeza plomada](/aparejos/cabeza-plomada), más profundo; [chartreuse](/aparejos/vinilo-shad-chartreuse) con agua turbia.

Siempre con bajo de acero o fluorocarbono grueso.

## Lucioperca: no se busca

La lucioperca (Sander lucioperca) está en algunas aguas andaluzas, como el [Guadalquivir entre Cantillana y Alcalá del Río](/sevilla/guadalquivir-cantillana-alcala-del-rio), pero **no está entre las especies que se pueden pescar** en Andalucía: no aparece en la lista del artículo 2 de la orden, ni tiene área delimitada. No se puede salir a buscarla con señuelos pensados para ella.

Si cae por accidente mientras buscas black bass con un vinilo, la regla es la de cualquier invasora fuera de su área: **no se devuelve al agua, se sacrifica en el momento y se retira** (artículo 8.6). Ficha: [lucioperca](/especies/lucioperca).

## La caja mínima para un embalse andaluz

Si solo puedes llevar diez cosas:

1. [Vinilo shad verde sandía](/aparejos/vinilo-shad-verde-sandia)
2. [Senko negro](/aparejos/vinilo-senko-negro)
3. [Cabeza plomada](/aparejos/cabeza-plomada)
4. [Texas rig](/aparejos/texas-rig)
5. [Spinnerbait blanco](/aparejos/spinnerbait-blanco)
6. [Popper](/aparejos/popper-superficie)
7. [Maíz dulce](/aparejos/maiz-dulce)
8. [Masilla de pan con matalahúva](/aparejos/masilla-pan-matalahuva)
9. [Lombriz de tierra](/aparejos/lombriz-de-tierra)
10. [Montaje de fondo corredizo](/aparejos/montaje-fondo-corredizo)

Con eso cubres las cuatro especies en cualquier época. Todo lo demás está en [señuelos y cebos](/aparejos), y si estás empezando, en [qué comprar sin gastarte una fortuna](/blog/empezar-a-pescar-equipo-basico).

> Según la Orden de 13 de enero de 2023 ([BOJA nº 15](https://www.juntadeandalucia.es/boja/2023/15/BOJA23-015-00027-1274-01_00276351.pdf)), artículos 2, 7, 8 y 9, y la Resolución de 19 de diciembre de 2019 ([BOJA nº 7 de 2020](https://www.juntadeandalucia.es/boja/2020/7/BOJA20-007-00006-101-01_00167639.pdf)). Comprobado en diciembre de 2026.`,
  },
  {
    slug: "pescar-en-invierno-andalucia",
    titulo: "Pescar en invierno en Andalucía: qué se pesca en enero y dónde",
    entradilla:
      "Qué especies siguen abiertas en enero, cómo comen con el agua fría, el horario hábil de los días cortos y qué embalses mirar según el nivel de esta semana.",
    provincia: null,
    diasAtras: 0,
    contenido: `En invierno se pesca menos gente y se pesca distinto, pero en Andalucía se puede salir todo el invierno. Lo que cambia es qué especies están abiertas, a qué horas comen y cuánta agua llevan los embalses después de las lluvias. Esto es lo que hay que saber para una salida en enero.

## Lo esencial en 30 segundos

- **Abiertas en enero**: las especies exóticas de las aguas delimitadas (black bass, carpa, lucio) **no tienen veda** (artículo 8.1 de la orden de 2023). El **barbo** sigue en periodo hábil hasta el **25 de febrero**, siempre con devolución. La **boga de río**, hasta el **31 de enero**.
- **Horario**: de una hora antes de la salida del sol a una hora después de la puesta. En enero eso deja casi doce horas, y no hay pesca nocturna fuera de competiciones (artículo 4). Cada ficha de embalse te calcula el de hoy.
- **Prohibido cebar el agua**: el cebo va en el anzuelo, nunca echado al agua para atraer a los peces (artículo 9.4). Tampoco en invierno.
- **Licencia y seguro en vigor**: si te caduca ahora, mira cómo [renovar la licencia en enero](/blog/licencia-de-pesca-andalucia).

## Qué se pesca en enero

### Black bass

No deja de comer, pero come poco y se va a lo hondo. Vinilo lento pegado al fondo, en [cabeza plomada](/aparejos/cabeza-plomada) o en [texas rig](/aparejos/texas-rig), junto a piedra y troncos sumergidos, con pausas largas. Las mejores horas suelen ser las centrales del día, cuando el sol ha calentado algo la orilla. Solo se devuelve en sus aguas delimitadas: el listado, en [dónde pescar black bass en Andalucía](/blog/donde-pescar-black-bass-en-andalucia).

### Carpa

Come menos y más despacio. Busca las orillas orientadas al sur que calienta el sol de la tarde y las zonas someras después de unos días templados. Cebo pequeño en el anzuelo —dos granos de [maíz](/aparejos/maiz-dulce) o una bola de [masilla](/aparejos/masilla-pan-matalahuva)— y paciencia: en invierno una picada vale por diez de mayo. Dónde, en [dónde pescar carpa en Andalucía](/blog/donde-pescar-carpa-en-andalucia).

### Lucio

El invierno es su época clásica: agua fría, señuelos grandes y lentos, y siempre con bajo de acero. Solo se puede pescar en unas pocas aguas, y en alguna se devuelve: están todas en [dónde pescar lucio en Andalucía](/blog/donde-pescar-lucio-en-andalucia).

### Barbo

Abierto hasta el 25 de febrero, y siempre se devuelve al agua. Después de las lluvias, las colas de los embalses y las entradas de río, a fondo con lombriz o masilla, suelen ser lo mejor. A partir del 26 de febrero entra en veda hasta el 30 de junio. Todo lo legal en [pescar barbo gitano en Andalucía](/blog/pescar-barbo-gitano-en-andalucia), y cómo soltarlo bien en [cómo devolver un pez al agua](/blog/devolver-un-pez-al-agua).

### Truchas

Dependen de las aguas trucheras, con su propio periodo hábil y el recargo de trucha en la licencia. Compruébalo en la orden de vedas antes de ir: no damos aquí sus fechas para no dejarlas desfasadas.

### Lo que no se pesca, tampoco en invierno

El [cacho](/especies/cacho), la tenca y la anguila no se pueden pescar: si cae alguno, se devuelve en el momento. El cangrejo rojo, el siluro, la lucioperca o el alburno, al revés: si caen, no se devuelven al agua. Cada ficha de embalse lo separa en «lo que puedes pescar» y «también hay, pero no se pueden pescar».

## Dónde: mira el nivel de esta semana

En invierno lo que más cambia de un embalse a otro es el agua. Tras las lluvias de otoño y de invierno, unos embalses suben deprisa y otros siguen bajos, y eso mueve los puestos: orillas que en verano estaban a diez metros del agua vuelven a estar dentro, y las colas traen agua turbia y comida.

- **Cada ficha** dice cuánta agua lleva el embalse según el boletín semanal, con su fecha, y cuánto suele llevar por estas mismas fechas.
- **El [calendario](/calendario)** ordena los embalses de la guía por cómo van respecto a lo normal y da la nota solunar del día.
- **Si no sabes leer un embalse lleno o vacío**, empieza por [cómo leer un embalse](/blog/como-leer-un-embalse).

## Frío, niebla y días cortos

- **Sal con la vuelta pensada.** Hacia las siete de la tarde ya es de noche en enero, y muchos accesos son pistas de tierra que con lluvia se ponen difíciles. La ficha de cada sitio dice cómo es el acceso.
- **La niebla en los embalses de interior** puede durar hasta media mañana. Si vas en embarcación, con recargo de medio auxiliar y el medio inscrito, espera a que levante.
- **Manos y peces**: con frío apetece manipular rápido, y es lo que hay que hacer. Manos mojadas, poco tiempo fuera del agua y nada de dejar el pez en la tierra helada. Más en [pesca sin muerte](/blog/pesca-sin-muerte).
- **Con niños**, mejor sesiones cortas en las horas de sol y un sitio con acceso fácil: ideas en [pescar con niños](/blog/pescar-con-ninos).

## El mejillón cebra no descansa en invierno

En los embalses con restricciones por mejillón cebra —entre otros Bermejales, Iznájar y tramos del Genil, según la Junta— las condiciones se mantienen todo el año. Limpia y seca el equipo, las botas y la embarcación antes de cambiar de embalse. El caso más reciente, en [Cuevas de Almanzora](/blog/cuevas-de-almanzora-mejillon-cebra-2026).

> Según la Orden de 13 de enero de 2023 ([BOJA nº 15](https://www.juntadeandalucia.es/boja/2023/15/BOJA23-015-00027-1274-01_00276351.pdf)), artículos 4, 7, 8 y 9, y la página oficial de [vedas y periodos hábiles](https://www.juntadeandalucia.es/medioambiente/portal/web/caza-y-pesca/pesca-continental/vedas-periodos-habiles) de la Junta. Comprobado el 27 de diciembre de 2026. Los consejos de comportamiento son orientativos.`,
  },
  {
    // Comprobado el 27/12/2026: no hay orden de vedas nueva para 2027 y sigue
    // vigente la Orden de 13 de enero de 2023 (BOJA nº 15). Todo lo legal sale
    // literal de esa orden. Si la Junta publica otra, se cambia aquí.
    slug: "vedas-de-pesca-andalucia",
    titulo: "Vedas de pesca en Andalucía: normas vigentes para 2027",
    entradilla:
      "No hay orden nueva para 2027: sigue la de 2023. Vedas del barbo y la boga, horario, cañas, cebos, prohibición de cebar e invasoras, artículo por artículo.",
    provincia: null,
    diasAtras: 0,
    contenido: `> **Comprobado el 27 de diciembre de 2026.** Para 2027 **no se ha publicado ninguna orden de vedas nueva** de pesca continental en Andalucía. Sigue vigente la [Orden de 13 de enero de 2023](https://www.juntadeandalucia.es/boja/2023/15/1) (BOJA nº 15, de 24 de enero de 2023). No caduca al acabar el año: fija los periodos hábiles «de cada temporada» hasta que otra orden la sustituya. Si se publica una nueva, cambiaremos esta página el mismo día.

Esto es lo que dice la orden, con el artículo de cada cosa para que puedas comprobarlo tú. Las fechas aplicadas a 2027 las calculamos nosotros a partir de los periodos de la orden.

## Lo esencial en 30 segundos

- **Barbo**: se pesca del 1 de julio al 25 de febrero, siempre con devolución. En 2027 está **vedado del 26 de febrero al 30 de junio**.
- **Boga de río**: del 1 de mayo al 31 de enero, con devolución. En 2027, **vedada del 1 de febrero al 30 de abril**.
- **Trucha común**: del 1 de mayo al 15 de octubre, solo en cotos y aguas trucheras, y siempre con devolución.
- **Black bass, lucio, carpa, carpín y trucha arcoíris**: sin veda, todo el año, con las condiciones de cada especie.
- **Horario**: de una hora antes de la salida del sol a una hora después de la puesta. **No hay pesca nocturna**, salvo en competiciones oficiales.
- **Prohibido cebar el agua** y usar peces como cebo (artículo 9.4).
- **Cacho y tenca**: no se pueden pescar.

## Qué especies se pueden pescar (artículo 2)

La orden da una lista cerrada. Lo que no está en ella no se puede pescar.

- **Solo captura y suelta**: barbos, boga de río y trucha común. Se devuelven al agua en el momento, manipulándolos con cuidado para que se recuperen.
- **Con talla mínima**: albur, capitán, liseta y platija, 25 cm; baila y lubina, 36 cm. Son especies de los tramos bajos de los ríos, cerca de la desembocadura.
- **Sin talla mínima**: el carpín, que es exótica pero no está en el Catálogo de especies invasoras, y las cuatro invasoras que se pescan: black bass, lucio, carpa y trucha arcoíris.
- **Prohibidas**: el **cacho** y la **tenca**.

Cada especie tiene su ficha, con qué hacer si la pescas: [guía de especies](/especies).

## Periodos hábiles en 2027 (artículos 7 y 8)

- **Barbo** (artículo 7.2): hábil del 1 de julio al 25 de febrero. En 2027, abierto hasta el 25 de febrero y de nuevo desde el 1 de julio.
- **Boga de río** (artículo 7.2): hábil del 1 de mayo al 31 de enero. En 2027, abierta en enero y de nuevo desde el 1 de mayo.
- **Trucha común** (artículo 7.1): del 1 de mayo al 15 de octubre, solo en los cotos de trucha común (Anexo I) y en las aguas trucheras que no sean refugio (Anexo III). En el tramo libre del río Zumeta, compartido con Castilla-La Mancha, del 1 de abril al 30 de septiembre. Los cotos compartidos con Castilla-La Mancha tienen su propio periodo en el Anexo I.
- **Especies exóticas** (artículo 8.1): todos los días del año. La excepción son los cotos de trucha arcoíris, cuyo periodo y cupo fija el plan técnico de cada coto.
- **Días de la semana** (artículo 7.3): dentro de esos periodos son hábiles todos los días, también entre semana.

Para ver de un vistazo qué está abierto este mes en un embalse concreto, cada ficha tiene el bloque «Pescar aquí este mes». Y si buscas ideas para estas semanas, mira [qué se pesca en invierno](/blog/pescar-en-invierno-andalucia).

## Horario: ¿se puede pescar de noche? (artículo 4)

El horario hábil **empieza una hora antes de la salida del sol y termina una hora después de su puesta**, según el almanaque. Fuera de esas horas no se pesca. La única excepción son las competiciones oficiales de la Federación Andaluza de Pesca Deportiva cuyas bases pidan horario nocturno.

Hay dos casos más estrictos:

- En los **embalses con mejillón cebra** y en **Iznájar** solo se pesca **entre la salida y la puesta del sol**, sin la hora extra de antes y después (Anexo V).
- En los espacios naturales protegidos pueden regir además las limitaciones de su propio plan.

El [calendario de pesca](/calendario) calcula la salida y la puesta del sol de cada día, y la ficha de cada sitio te da el horario de hoy.

Ojo con una noticia que circula: la «nueva regulación de las jornadas y horarios» que aprobó la Junta en octubre de 2025 es para los **buques de pesca profesional en el mar**. No cambia nada de la pesca continental.

## Cuántas cañas y qué anzuelos (artículo 9.1)

- El único arte autorizado para pescar peces es la **caña**, con un solo sedal y un solo anzuelo. Se admite un anzuelo triple para pescar con masilla, cucharilla y peces artificiales, salvo con cebos artificiales sin muerte.
- **Una caña** en aguas trucheras. **Dos cañas** en el resto de aguas y en los cotos de trucha arcoíris situados en embalses, separadas como mucho **10 metros** de orilla.
- Si otro pescador te lo pide, tienes que guardar una distancia de **10 metros**, o de **20 metros** en aguas trucheras.
- Al terminar hay que **retirar anzuelos, sedales y restos** del aparejo (artículo 9.3).

## Cebos autorizados (artículo 9.2)

- **Naturales**: todos los cereales y las leguminosas, la patata cocida, la lombriz, el asticot y la masilla.
- **Artificiales**: cucharillas, imitaciones de mosca, de invertebrados y de peces, y vinilos.
- **Artificiales sin muerte**: cucharillas de un solo anzuelo sin flecha y aparejos de hasta tres moscas en anzuelos simples sin flecha.
- **No se autorizan** las imitaciones de huevas.

Dónde se puede usar cada uno:

- En las **aguas no trucheras**, todos los cebos autorizados.
- En los **cotos de trucha común y en las aguas trucheras**, solo cebos artificiales sin muerte con un único anzuelo sin flecha. Las excepciones son los embalses trucheros con carpa del artículo 8.5 y los cotos de trucha arcoíris, que tienen sus cebos en su plan técnico.

Si dudas con qué cebar el anzuelo, tienes [qué cebo usar para la carpa](/blog/que-cebo-para-carpa) y la [guía de señuelos y cebos](/blog/mejores-senuelos-y-cebos-embalses-andalucia).

## ¿Se puede cebar el agua o echar engodo? (artículo 9.4)

**No.** El artículo 9.4 de la orden lo prohíbe de forma expresa:

> Queda expresamente prohibido el empleo de peces como cebo, arrojar o incorporar a las aguas cualquier producto para atraer o inmovilizar a los peces o cebar las aguas antes o durante la pesca, con las excepciones que se indican en las competiciones oficiales de la Federación Andaluza de Pesca Deportiva.

En la práctica:

- **No se puede** echar engodo, bolas de cebo, maíz o pellets al agua para atraer a los peces, **ni antes de pescar ni mientras pescas**.
- **Sí se puede** pescar con cebo **en el anzuelo**: masilla, maíz, lombriz, pan o cualquiera de los cebos naturales autorizados.
- La orden no distingue cómo llega el producto al agua. Por eso, en nuestra lectura, los montajes cuyo fin es soltar engodo en el agua, como el cestillo de feeder cargado o el method, chocan con la misma prohibición. Si tienes dudas sobre un montaje concreto, pregunta en la Delegación Territorial antes de usarlo.
- **No se puede** usar un pez como cebo, ni vivo ni muerto, y tampoco ninguna especie del Catálogo de especies exóticas invasoras.
- La excepción son las **competiciones oficiales** de la Federación Andaluza de Pesca Deportiva, con sus propias normas.

Por eso en las guías de [carpa](/blog/donde-pescar-carpa-en-andalucia) y [barbo](/blog/pescar-barbo-gitano-en-andalucia) explicamos cómo pescar sin cebar el agua.

## Dónde no se puede pescar (artículos 5 y 6)

- En los **refugios de pesca** del Anexo IV la pesca está prohibida siempre.
- En las **aguas trucheras** del Anexo III solo se pesca la trucha. Están prohibidas la carpa y el resto de especies, salvo en los embalses trucheros donde la orden permite la carpa: Canales, Quéntar, Bermejales, Béznar, Tranco de Beas, Francisco Abellán, La Bolera y San Clemente (artículo 8.5).
- A menos de **200 metros** de las escalas para peces y de las infraestructuras de una presa, aguas arriba y aguas abajo (artículo 6).
- En los espacios protegidos, donde lo limite su plan. Por ejemplo, en La Breña II no se pesca en las colas de los ríos Cabrilla y Guadiato.

## Cotos de pesca

La orden recoge los cotos en sus anexos: el **Anexo I** los de trucha común, el **Anexo II** los de trucha arcoíris y el **Anexo V** los cotos de ciprínidos. Cada uno lleva sus límites, su periodo y sus cebos autorizados. Para pescar en un coto necesitas, además de la licencia, el **permiso del coto**. El precio de los permisos de los cotos de la Consejería está en la [guía de la licencia](/blog/licencia-de-pesca-andalucia).

No copiamos aquí la lista de cotos porque cambia con las adjudicaciones. Consúltala en los anexos de la [orden](https://www.juntadeandalucia.es/boja/2023/15/1).

## Especies invasoras: devolver o sacrificar (artículo 8)

- **Black bass y lucio** solo se pescan en las **áreas delimitadas** por la Resolución de 19 de diciembre de 2019. Dentro de ellas se pueden devolver; fuera, se sacrifican.
- **Trucha arcoíris**: solo se pesca en los cotos del Anexo II. Si sale fuera de ellos, se sacrifica en el momento y puede llevarse muerta para consumo propio.
- **Capturas fortuitas** de cualquier especie exótica invasora fuera de las áreas delimitadas: no se devuelven al agua y se sacrifican de inmediato (artículo 8.6). Hay que retirarlas del medio, al contenedor de orgánico o para consumo propio.
- **Transporte**: las especies exóticas solo pueden transportarse **muertas** (artículo 8.1).
- **Cangrejo rojo**: solo lo capturan controladores autorizados (artículo 8.7). Lo explicamos en [¿se puede pescar cangrejo rojo?](/blog/cangrejo-rojo-americano).

Qué hacer con cada una, y el mapa de las aguas delimitadas por provincia, está en [especies invasoras y pesca en Andalucía](/blog/especies-invasoras-que-hacer).

## Embalses con mejillón cebra e Iznájar (Anexo V)

En las aguas con mejillón cebra la pesca tiene condiciones propias:

- Solo se pesca **desde la orilla, en los tramos autorizados**. Las embarcaciones y otros medios flotantes necesitan la autorización de la administración competente en navegación.
- **No puedes meterte en el agua**, y las sillas de pescador no pueden tocarla.
- Solo pueden entrar en el agua el sedal, el anzuelo con su flotador o boya y la sacadera, que hay que **desinfectar** después con agua y lejía, y siempre antes de pescar en otro sitio.
- Solo se pesca **entre la salida y la puesta del sol**.

La orden aplica estas condiciones a Iznájar, Bermejales, Colomera, Cubillas, el río Genil entre la desembocadura del Cacín e Iznájar, Conde de Guadalhorce, Guadalhorce y Guadalteba, Zahara-El Gastor, Arcos, Bornos, Los Hurones, Guadalcacín II, La Breña II, el río Guadiato entre la presa de La Breña II y el Guadalquivir, La Fernandina y La Viñuela. Y a los embalses que se declaren después por resolución, como el de [Cuevas de Almanzora](/blog/cuevas-de-almanzora-mejillon-cebra-2026).

En [Iznájar](/cordoba/iznajar), además, por la presencia de siluro:

- Solo se pesca desde las **zonas habilitadas** de la orilla, o en embarcación autorizada dentro de los 150 metros frente a ellas. Los tramos 4 y 5 se cierran cuando el embalse baja del 65 % de su capacidad.
- **Todos los siluros** que se capturen se extraen y se sacrifican.
- Las líneas no pueden pasar de 100 metros y tienen que ser de nailon o fluorocarbono de 0,25 mm como máximo, sin bajos de acero, kevlar ni trenzado. Para ciprínidos, un solo anzuelo simple de 1 cm de tija y 0,5 cm de apertura como máximo. La orden fija más condiciones de aparejo para Iznájar: léelas antes de ir.

Puedes ver cuánta agua lleva cada embalse esta semana en el [nivel de los embalses de Andalucía](/nivel-embalses-andalucia).

## Barcas, kayaks y patos (artículo 10)

- Las embarcaciones de más de 2,5 metros con matrícula y los medios de menos de 2,5 metros, como **patos, kayaks, piraguas, canoas e hinchables rígidos**, tienen que inscribirse en el Registro Andaluz de Caza y Pesca Continental, sacar su número NIRA y pagar la tasa anual.
- La navegación depende además de las autoridades competentes en navegación de cada embalse.
- Está prohibido usar **sonar, sondas o buscadores de peces, luces artificiales, drones, barcos teledirigidos y lanzadores mecanizados**.

## Limpia el equipo al cambiar de agua (artículo 11)

Para no llevar mejillón cebra ni otras invasoras de un embalse a otro:

1. Vacía el agua de botas, barcas, cubos, cañas y redes en el mismo sitio donde has pescado.
2. Lava el equipo con agua caliente a presión, a más de 60 ºC, o desinféctalo con 3 o 4 gotas de lejía por litro de agua.
3. Vierte esa agua en terreno que la filtre, nunca en el cauce ni en un desagüe.
4. Evita las botas con suela de fieltro. Si las usas, desinféctalas antes de entrar en otra masa de agua.

## Preguntas frecuentes

### ¿Hay una orden de vedas nueva para 2027 en Andalucía?

No, a 27 de diciembre de 2026. Sigue vigente la Orden de 13 de enero de 2023, que fija los periodos de cada temporada sin fecha de caducidad. Si la Junta publica una nueva, la cambiaremos aquí.

### ¿Cuándo está vedado el barbo en 2027?

Del 26 de febrero al 30 de junio. Se puede pescar hasta el 25 de febrero y de nuevo desde el 1 de julio, siempre devolviéndolo al agua.

### ¿Se puede pescar de noche en Andalucía?

No. El horario hábil va de una hora antes de la salida del sol a una hora después de su puesta. Solo hay pesca nocturna en competiciones oficiales de la Federación Andaluza de Pesca Deportiva que lo tengan en sus bases.

### ¿Cuántas cañas se pueden usar?

Dos, separadas como mucho 10 metros de orilla, en las aguas no trucheras. En las aguas trucheras, una.

### ¿Se puede echar engodo o cebar el agua?

No. El artículo 9.4 de la orden prohíbe arrojar o incorporar a las aguas cualquier producto para atraer a los peces, antes o durante la pesca. El cebo va en el anzuelo. Solo hay excepciones en las competiciones oficiales.

### ¿Qué días de la semana se puede pescar?

Todos, dentro de los periodos hábiles de cada especie.

### ¿Se pueden pescar la tenca o el cacho?

No. La orden prohíbe expresamente la pesca de las dos especies.

### ¿Necesito licencia además de cumplir las vedas?

Sí. Necesitas la licencia de pesca continental en vigor y el seguro de responsabilidad civil. Lo explicamos en la [guía de la licencia de pesca en Andalucía](/blog/licencia-de-pesca-andalucia).`,
  },
];
