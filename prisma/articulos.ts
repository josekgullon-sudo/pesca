/**
 * Artículos del blog.
 *
 * Criterio de qué se escribe aquí: preguntas que la gente hace y que una ficha
 * de embalse no responde. Cada uno entra por su búsqueda y lleva a la guía.
 *
 * Sobre la normativa: en el blog se explica **cómo funciona** y **dónde se
 * comprueba**, nunca cifras concretas que caducan —importes, fechas de veda,
 * tallas—. Esos datos cambian cada temporada y un artículo desactualizado en
 * una web de pesca puede costarle una sanción a quien se fíe. La cifra vive en
 * la orden de vedas; aquí va el enlace.
 */

import { ARTICULOS_2026 } from "./articulos-2026";
import { ARTICULOS_GUIAS_2026 } from "./articulos-guias-2026";

export type ArticuloSemilla = {
  slug: string;
  titulo: string;
  entradilla: string;
  /** Slug de provincia, o null si vale para toda España. */
  provincia: string | null;
  /**
   * Slug de especie, si el artículo va de una. Sirve para que la ficha de la
   * especie enlace de vuelta: hasta que existió esto, los enlaces iban en un
   * solo sentido y la ficha era un callejón sin salida.
   */
  especie?: string;
  /** Días atrás desde hoy, para escalonar las fechas de publicación. */
  diasAtras: number;
  contenido: string;
};

export const ARTICULOS: ArticuloSemilla[] = [
  {
    slug: "licencia-de-pesca-andalucia",
    // El título lleva el año a propósito. Es lo que se busca —«licencia de
    // pesca andalucía 2026»— y además obliga a acordarse: si el año del título
    // no coincide con el de las tarifas de abajo, el artículo está caducado y
    // se nota de un vistazo.
    //
    // Actualizado el 27/12/2026 con las tarifas oficiales de 2026 de la Junta
    // (Ley 8/2025 de presupuestos y Decreto-ley 2/2026). Se mantiene el slug
    // para no crear una segunda URL que compita por la misma búsqueda.
    titulo: "Licencia de pesca en Andalucía 2026: precio, cómo sacarla online y requisitos",
    entradilla:
      "Licencia básica: 8,14 € al año, por 1, 3 o 5 años, sin examen del pescador. Cómo sacarla online, modelo 046, seguro obligatorio y exenciones.",
    provincia: null,
    diasAtras: 0,
    contenido: `Sí. Para pescar en aguas continentales de Andalucía —embalses, ríos y canales— necesitas la **licencia de pesca continental** en vigor y llevarla encima. Además necesitas el **seguro obligatorio de responsabilidad civil del pescador**, que no va incluido en la licencia y se contrata aparte.

Y una buena noticia que todavía mucha gente no sabe: **en Andalucía no hay examen del pescador ni curso obligatorio** para sacar la licencia de pesca continental.

## Cuánto cuesta la licencia de pesca en Andalucía en 2026

Tarifas vigentes en 2026 de la licencia de pesca continental:

- **Licencia básica**: 8,14 € por año. Se puede expedir por **1, 3 o 5 años**, así que sale por 8,14 €, 24,42 € o 40,70 € según el periodo que elijas (la tarifa anual multiplicada por los años).
- **Recargo de pesca de trucha**: 4,08 € por año. Para añadirlo hace falta tener la licencia básica.
- **Recargo por medio auxiliar con motor** (embarcación): 15,61 € por año.
- **Recargo por medio auxiliar sin motor** (embarcación o artefacto flotante): 11,37 € por año.
- **Licencia de pesca temporal**: 15,61 € por periodo autorizado, con una vigencia máxima de 15 días.
- **Licencia interautonómica de pesca**: 25 € al año. Solo se expide por un año.

Si vas a un coto de trucha común sin muerte gestionado por la Consejería, el permiso cuesta 5,77 €.

> Tarifas de 2026, fijadas por la Ley 8/2025, de 22 de diciembre, del Presupuesto de la Comunidad Autónoma de Andalucía para 2026, y modificadas por el Decreto-ley 2/2026, de 11 de marzo (licencia interautonómica, en vigor desde el 13 de marzo de 2026). Comprobadas el 27 de diciembre de 2026 en la página oficial de [tasas y precios públicos de pesca](https://www.juntadeandalucia.es/medioambiente/portal/web/caza-y-pesca/licencias-tasas/tasas-precios-publicos/pesca) y en la ficha de la [tasa de pesca continental](https://www.juntadeandalucia.es/organismos/economiahaciendayfondoseuropeos/areas/tributos-juego/tributos/paginas/tasasma-pescaconti.html). Las tasas se actualizan con cada ley de presupuestos: míralo ahí antes de pagar.

## Desde cuándo cuenta

No va por año natural. En el trámite eliges la **fecha de inicio** y el **periodo de validez** (1, 3 o 5 años), así que una licencia de un año sacada en agosto vale hasta agosto del año siguiente.

La interautonómica es distinta: vale **un año contado desde el día en que se expide**.

## Renovar la licencia en enero

Si tu licencia caduca ahora, renovarla es sacar una nueva por el mismo trámite online. Lo que conviene saber:

- **No hace falta volver a darse de alta**: con tu NIR, tu certificado (o un representante) y el seguro en vigor, el trámite es el mismo que el de la primera vez.
- **Elige bien la fecha de inicio.** Puedes poner como inicio el día siguiente al que vence la anterior, para no quedarte ni un día sin licencia ni pagar días que se solapan.
- **Mira también la fecha del seguro** de responsabilidad civil: se pide en la solicitud y es otro contrato, con su propio vencimiento.
- **¿1, 3 o 5 años?** Con las tarifas de 2026, la de 5 años cuesta lo mismo que cinco anuales (40,70 €). No ahorra dinero, pero te ahorra cuatro trámites.
- **Mayores de 65 años**: la licencia sigue siendo obligatoria, aunque no se paga, y se expide por el periodo máximo.

### ¿Cambian los precios en 2027?

La tasa de la licencia la actualiza cada año la ley de presupuestos (la de 2026 la fijó la Ley 8/2025). El Parlamento de Andalucía aprobó el Presupuesto de 2027 el 22 de diciembre de 2026, para que entre en vigor el 1 de enero de 2027. Hasta que la Junta publique en su ficha oficial la tarifa de 2027, las cifras de esta página son las de 2026: si renuevas en enero, comprueba el importe en la [ficha de la tasa de pesca continental](https://www.juntadeandalucia.es/organismos/economiahaciendayfondoseuropeos/areas/tributos-juego/tributos/paginas/tasasma-pescaconti.html) antes de pagar. Actualizaremos esta misma página en cuanto se publique.

> Comprobado el 27 de diciembre de 2026.

## Quién no paga o paga menos

- **Mayores de 65 años**: exentos del pago. Exentos de pagar, no de tenerla: la licencia sigue siendo obligatoria y se les expide por el periodo máximo permitido.
- **Beneficiarios del Ingreso Mínimo Vital o de la Renta Mínima de Inserción Social en Andalucía**: exentos del pago.
- **Menores de 16 años**: bonificación del 50 % sobre la licencia básica.

Lo que conviene saber:

- Estas exenciones y bonificaciones **no te libran de solicitar la licencia**.
- Los **recargos** y la **licencia temporal** no tienen bonificación.
- Ninguno de estos beneficios se aplica a la **licencia interautonómica**.

## ¿Hay examen del pescador en Andalucía?

No. Para la pesca continental basta con estar inscrito en el Registro Andaluz de Caza y Pesca Continental; la propia Junta indica que **no hay que cumplir ningún requisito previo específico, ni examen ni curso**.

El examen o el curso sí existen para la **caza**, y por eso se confunden. Además, la ficha oficial de la tasa recoge que, desde el **17 de febrero de 2024** y por el artículo 247 del Decreto-ley 3/2024, se modificó la Ley 8/2003 y ya no hace falta acreditar la aptitud y el conocimiento previo para la pesca continental.

## Cómo sacarla online, paso a paso

La licencia se expide por vía telemática en el sistema de emisión de licencias del Portal de Caza y Pesca: [Solicitud de Licencias de Caza y Pesca Continental](https://www.juntadeandalucia.es/medioambiente/solicitudesweb/views/inicio.jsf).

1. **Consigue tu NIR** (Número de Identificación Registral) si es la primera vez. Es tu alta en el registro. Con **certificado digital** se obtiene en el propio formulario de solicitud de la licencia. Los menores de 14 años no pueden obtener el NIR por esta vía.
2. **Contrata el seguro de responsabilidad civil** del pescador: te pedirán sus datos.
3. **Entra con tu certificado electrónico**, o con el de un representante (una gestoría, una tienda de pesca, un familiar).
4. **Elige el tipo de licencia, la fecha de inicio y el periodo** (1, 3 o 5 años), y los recargos si los necesitas.
5. **Indica los datos del seguro**, procesa la solicitud y **paga la tasa**.
6. **Descarga, guarda o imprime la licencia** y el justificante de pago.

La licencia se emite en el acto, salvo incidencias ajenas a la Consejería.

## Si no tienes certificado digital

- Para el **NIR**, si aún no estás inscrito: puedes pedirlo **en persona** en el registro de la Delegación Territorial de la Consejería de Sostenibilidad y Medio Ambiente de tu provincia, con copia del DNI, o por presentación electrónica general aportando el DNI en PDF. Cuando te lo asignen y te lo comuniquen, ya puedes obtener la licencia. Si eres menor de 14 años, hace falta además la autorización y el DNI del tutor legal.
- Para la **licencia**: la solicitud se presenta de forma telemática, así que si no tienes certificado puedes hacerlo **a través de un representante** que sí lo tenga.
- Sin certificado, con tu DNI y tu NIR, la aplicación permite consultar el estado de tus licencias, actualizar tus datos y preparar un borrador de la solicitud.

Si tienes dudas, el teléfono de atención del buzón ciudadano que publica la Junta es el 954 544 438.

## El modelo 046

El **modelo 046** es el formulario con el que se pagan en Andalucía las tasas, los precios públicos y otros ingresos de la Junta. El pago de la tasa de la licencia se hace dentro del propio trámite online; si lo haces por internet, se usa la opción de pago telemático y conviene guardar el justificante. Ojo con no confundirte de trámite: la aplicación de «licencias de pesca de 1.ª y 2.ª clase» es la de **pesca marítima de recreo**, que es otra licencia distinta.

## El seguro de responsabilidad civil

Es obligatorio. La Ley 8/2003 incluye el seguro obligatorio de responsabilidad civil del pescador entre la documentación que hay que llevar durante la pesca, y acreditar que lo tienes contratado es uno de los requisitos para obtener la licencia. No está incluido en los 8,14 € y lo contratas con una aseguradora. La Junta no fija su precio.

## Pescar desde embarcación, kayak o pato

- Para usar una embarcación o un artefacto flotante en la pesca continental hace falta el **recargo de medio auxiliar**, con o sin motor, y que el medio esté inscrito en el registro (tiene su propio número, el NIRA).
- Solo se pueden usar embarcaciones y artefactos flotantes **inscritos y matriculados para la pesca continental** (artículo 62 de la Ley 8/2003).
- La navegación en embalses y ríos tiene además su propio régimen de declaración responsable o autorización ante la administración competente en materia de agua, independiente de la licencia de pesca.
- Donde hay **mejillón cebra**, la navegación queda sujeta a autorización y hay condiciones especiales: por ejemplo, en La Fernandina (Jaén) o en los embalses del Guadalhorce (Málaga).

## La licencia interautonómica

Cuesta 25 €, vale un año desde su expedición y sirve en las comunidades firmantes del convenio publicado en el BOE el 26 de febrero de 2026: Andalucía, Aragón, Castilla-La Mancha, Castilla y León, Madrid, Comunitat Valenciana, Extremadura, Galicia, Principado de Asturias y Región de Murcia. Incluye la licencia básica y los recargos de trucha y de medios auxiliares sin pago adicional. En cada comunidad hay que respetar su normativa de pesca. No admite las exenciones ni bonificaciones de la licencia andaluza.

## Qué tienes que llevar cuando sales a pescar

- La licencia de pesca continental en vigor.
- El justificante del seguro de responsabilidad civil.
- Tu DNI o documento de identidad.
- En un coto, además, el permiso del coto.

## Dónde sacar la licencia en tu provincia

La licencia de pesca continental es **autonómica**: es la misma en Sevilla que en Almería y se saca por el mismo trámite online de la Junta, el de [Solicitud de Licencias de Caza y Pesca Continental](https://www.juntadeandalucia.es/medioambiente/solicitudesweb/views/inicio.jsf). No hay una licencia «de Cádiz» o «de Málaga», ni hace falta ir a una oficina para pagarla.

- **Con certificado digital**: la sacas desde casa en el mismo día, siguiendo los pasos de arriba.
- **Sin certificado digital**: puede tramitarla por ti un representante que lo tenga. La Junta pone como ejemplos gestorías, armerías, tiendas de pesca, familiares o amigos.
- **Si es la primera vez y no tienes certificado**: el NIR, tu número del Registro Andaluz de Caza y Pesca Continental, se pide en el registro de la **Delegación Territorial de la Consejería de Sostenibilidad y Medio Ambiente** de tu provincia, con copia del DNI, o por presentación electrónica general. Con el NIR asignado, la licencia ya se saca online.

Estas son las ocho delegaciones, con la dirección y el teléfono que publica la Junta en la ficha oficial de cada una. Antes de ir, llama para preguntar el horario y si piden cita previa.

### Licencia de pesca en Almería

Delegación Territorial en Almería: C/ Aguilar de Campoo, 2, Edificio Paseo de Almería, 15, 04071 Almería. Teléfono 950 10 16 76 ([ficha oficial](https://www.juntadeandalucia.es/organismos/sostenibilidadymedioambiente/consejeria/delegaciones/almeria.html)). Con la licencia, mira [dónde pescar en Almería](/almeria).

### Licencia de pesca en Cádiz

Delegación Territorial en Cádiz: Plaza Asdrúbal, 6, Edificio de la Junta de Andalucía, 11071 Cádiz. Teléfono 956 00 87 00 ([ficha oficial](https://www.juntadeandalucia.es/organismos/sostenibilidadymedioambiente/consejeria/delegaciones/cadiz.html)). Con la licencia, mira [dónde pescar en Cádiz](/cadiz).

### Licencia de pesca en Córdoba

Delegación Territorial en Córdoba: C/ Tomás de Aquino, s/n, Edificio Servicios Múltiples, plantas 6 a 8, 14004 Córdoba. Teléfono 957 73 41 06 ([ficha oficial](https://www.juntadeandalucia.es/organismos/sostenibilidadymedioambiente/consejeria/delegaciones/cordoba.html)). Con la licencia, mira [dónde pescar en Córdoba](/cordoba).

### Licencia de pesca en Granada

Delegación Territorial en Granada: C/ Joaquina Eguaras, 2, Edificio Almanjáyar, 18013 Granada. Teléfono 958 14 52 00 ([ficha oficial](https://www.juntadeandalucia.es/organismos/sostenibilidadymedioambiente/consejeria/delegaciones/granada.html)). Con la licencia, mira [dónde pescar en Granada](/granada).

### Licencia de pesca en Huelva

Delegación Territorial en Huelva: C/ Sanlúcar de Barrameda, 3, 21071 Huelva. Teléfono 959 07 05 54 ([ficha oficial](https://www.juntadeandalucia.es/organismos/sostenibilidadymedioambiente/consejeria/delegaciones/huelva.html)). Con la licencia, mira [dónde pescar en Huelva](/huelva).

### Licencia de pesca en Jaén

Delegación Territorial en Jaén: C/ Doctor Eduardo García-Triviño López, 15, 23071 Jaén. Teléfono 953 36 88 00 ([ficha oficial](https://www.juntadeandalucia.es/organismos/sostenibilidadymedioambiente/consejeria/delegaciones/jaen.html)). Con la licencia, mira [dónde pescar en Jaén](/jaen).

### Licencia de pesca en Málaga

Delegación Territorial en Málaga: Avenida de la Aurora, 47, Edificio Servicios Múltiples, plantas 5 y 6, 29071 Málaga. Teléfono 951 77 70 08 ([ficha oficial](https://www.juntadeandalucia.es/organismos/sostenibilidadymedioambiente/consejeria/delegaciones/malaga.html)). Con la licencia, mira [dónde pescar en Málaga](/malaga).

### Licencia de pesca en Sevilla

Delegación Territorial en Sevilla: Avenida de Grecia, s/n (Los Bermejales), 41012 Sevilla. Teléfono 955 12 11 44 ([ficha oficial](https://www.juntadeandalucia.es/organismos/sostenibilidadymedioambiente/consejeria/delegaciones/sevilla.html)). Con la licencia, mira [dónde pescar en Sevilla](/sevilla): embalses, ríos y canales de la provincia, con su nivel de agua y qué hacer con cada pez.

> Direcciones y teléfonos comprobados en las fichas oficiales de las delegaciones el 27 de diciembre de 2026.

## Consultar tu licencia o volver a imprimirla

El mismo trámite de la Junta tiene dos formas de entrar, y las dos sirven para ver tus licencias:

- **Sin certificado digital**, con tu DNI y tu NIR: puedes **consultar el estado de tus licencias**, actualizar tus datos personales y dejar preparado un borrador de la solicitud.
- **Con certificado digital**: además de consultarlas, presentas la solicitud, pagas y **obtienes la licencia directamente**, para guardarla en el móvil o imprimirla.

La Junta recomienda Chrome o Edge y la versión de Autofirma del Ministerio. La Autofirma antigua de la Junta ya no tiene soporte y es incompatible con la del Ministerio, así que si la tienes instalada hay que desinstalarla antes.

Con la licencia en regla, el siguiente paso son las normas de cada especie: lo tienes en [vedas y normas de pesca en Andalucía](/blog/vedas-de-pesca-andalucia).

## ¿Qué pasa si pesco sin licencia?

No damos una cifra de multa: se mueve en una horquilla y depende del caso. Lo que sí dice la ley es que pescar sin estar en posesión de la licencia administrativa es una **infracción leve** ([Ley 8/2003 de la flora y la fauna silvestres, artículo 79.2](https://www.boe.es/buscar/act.php?id=BOE-A-2003-21941)), igual que pescar sin llevar encima la documentación si no la presentas en los quince días hábiles siguientes. La cuantía de cada tipo de infracción la fija el artículo 82 de esa misma ley.

¿Se puede pescar sin licencia en algún sitio? En las aguas continentales de Andalucía, no: embalses, ríos, canales y lagunas exigen la licencia, también a los mayores de 65 años, que no la pagan pero tienen que tenerla. En un coto, además de la licencia, necesitas el permiso del coto.

Y recuerda que la licencia no es lo único: las especies exóticas invasoras, las vedas y los refugios de pesca tienen sus propias reglas. Mira la [guía de especies](/especies) y la ficha del sitio antes de salir.

## Preguntas frecuentes

### ¿Cuánto cuesta la licencia de pesca en Andalucía?

La licencia básica cuesta 8,14 € por año en 2026, y se puede sacar por 1, 3 o 5 años.

### ¿Hay que hacer un examen para sacarla?

No. Para la pesca continental no se exige examen ni curso. El examen es para la caza.

### ¿Los mayores de 65 años pagan?

No, están exentos del pago, pero tienen que solicitar la licencia igualmente. Se les expide por el periodo máximo.

### ¿Los niños necesitan licencia?

La licencia es obligatoria para pescar. Los menores de 16 años tienen un 50 % de bonificación sobre la licencia básica. Los menores de 14 años no pueden obtener el NIR por vía telemática y necesitan la autorización y el DNI del tutor.

### ¿Dónde se saca la licencia de pesca en Sevilla?

Por internet, en el trámite de licencias de caza y pesca continental de la Junta de Andalucía: es la misma licencia para toda Andalucía. Sin certificado digital, puede sacarla un representante; el NIR de la primera vez se pide en la Delegación Territorial de Sostenibilidad y Medio Ambiente en Sevilla.

### ¿Se puede pescar sin licencia en Andalucía?

No. Para pescar en aguas continentales andaluzas hace falta la licencia en vigor y el seguro de responsabilidad civil. Los mayores de 65 años no pagan la licencia, pero tienen que tenerla.

### ¿Qué multa hay por pescar sin licencia en Andalucía?

Pescar sin licencia es una infracción leve según el artículo 79.2 de la Ley 8/2003. La cuantía depende del caso, dentro de la horquilla que fija el artículo 82 de esa ley, así que no damos una cifra.

### ¿Dónde se saca la licencia de pesca en Cádiz, Málaga, Granada u otra provincia?

En todas las provincias es el mismo trámite online de la Junta: la licencia es autonómica y vale en toda Andalucía. Solo si es tu primera vez y no tienes certificado digital, el NIR se pide en el registro de la Delegación Territorial de Sostenibilidad y Medio Ambiente de tu provincia. Las ocho direcciones están en esta página.

### ¿Cómo consulto mi licencia de pesca?

En el trámite de Solicitud de Licencias de Caza y Pesca Continental de la Junta. Sin certificado digital entras con tu DNI y tu NIR y ves el estado de tus licencias. Con certificado digital, además, puedes obtenerla e imprimirla.

### ¿Puedo sacarla sin certificado digital?

Sí, a través de un representante con certificado. Si aún no tienes NIR, puedes pedirlo en persona en la Delegación Territorial de tu provincia.

### ¿El seguro está incluido en la licencia?

No. El seguro de responsabilidad civil del pescador es obligatorio y se contrata aparte.

### ¿La licencia andaluza vale para pescar en el mar?

No. La pesca marítima de recreo tiene su propia licencia, que tramita otra consejería.

### ¿Cuánto dura la licencia?

Puede expedirse por 1, 3 o 5 años desde la fecha de inicio que elijas. La interautonómica dura un año desde el día de expedición.

### ¿Qué es la licencia interautonómica?

Una licencia de 25 € al año que permite pescar en las comunidades adheridas al convenio, respetando en cada una su normativa.

> La información de esta web es orientativa. Antes de cada salida, comprueba la orden de vedas vigente en el portal oficial: es la única fuente que manda.
`,
  },
  {
    slug: "especies-invasoras-que-hacer",
    titulo: "Especies invasoras y pesca en Andalucía: qué hacer con cada una",
    entradilla:
      "Black bass, lucio, carpa, siluro o cangrejo rojo: cuándo se devuelven y cuándo se sacrifican, con el mapa de aguas delimitadas del BOJA por provincia.",
    // Toda Andalucía: desde 2026 lleva el mapa de las ocho provincias.
    provincia: null,
    especie: "black-bass",
    diasAtras: 15,
    contenido: `Es la pregunta que más se hace y la que peor se responde en los foros, porque la respuesta correcta en un embalse es una infracción en el de al lado.

El black bass, el lucio, la carpa común y la trucha arcoíris están catalogados en España como **especies exóticas invasoras**. La norma general es que no se pueden liberar en el medio natural. Pero como llevan décadas asentados y mueven mucha pesca deportiva, la ley define **áreas delimitadas**: masas de agua concretas donde sí se pueden pescar con normalidad.

## Las dos situaciones

**Dentro de un área delimitada**, se pescan como cualquier otra especie. Puedes devolverlas al agua.

**Fuera de un área delimitada**, no se pueden devolver. Si cae una, hay obligación de sacrificarla. Devolverla al agua es precisamente lo que la ley busca impedir, porque perpetúa la población.

Esto choca de frente con la cultura de captura y suelta que tiene casi todo el que pesca a spinning, y por eso se incumple tanto sin mala intención.

## Cómo saber en cuál estás

El listado de aguas delimitadas **lo fija cada comunidad autónoma** y puede cambiar de una temporada a otra. En Andalucía va en la orden de vedas de pesca continental.

En esta web, cada [ficha de sitio](/sevilla) lo dice arriba del todo: si el embalse está en el listado, sale marcado; si no, aparece la etiqueta «Fuera de área EEI». Y en la página de la provincia está el listado completo tal cual figura en la orden.

Aun así, **compruébalo en el boletín antes de salir**. Nosotros lo repasamos, pero el que responde delante de un agente eres tú.

## Black bass y lucio: el mapa de Andalucía, provincia a provincia

Esto es lo que dice la Resolución de 19 de diciembre de 2019 ([BOJA nº 7 de 2020](https://www.juntadeandalucia.es/boja/2020/7/BOJA20-007-00006-101-01_00167639.pdf)), que es la que fija las áreas delimitadas a las que se remite la orden de vedas de 2023. Dentro de estas aguas, el black bass y el lucio se pescan y se devuelven. Fuera, se sacrifican.

**[Almería](/almeria).** Black bass: **ninguna** masa de agua. Lucio: **ninguna**. Cualquier black bass o lucio que saques en Almería se sacrifica. Además, [Cuevas de Almanzora está cerrado por mejillón cebra](/blog/cuevas-de-almanzora-mejillon-cebra-2026) salvo un tramo de unos 1.970 m.

**[Cádiz](/cadiz).** Black bass: embalses de Zahara-El Gastor, Almodóvar, Arcos, Barbate, Bornos, Celemín, Charco Redondo, Guadalcacín, Guadarranque y Los Hurones. Lucio: solo [Zahara-El Gastor](/cadiz/zahara-el-gastor).

**[Córdoba](/cordoba).** Black bass: embalses de Yeguas, Martín Gonzalo, Guadalmellato, Sierra Boyera, Puente Nuevo, La Breña II, Vadomojón y Arenoso; San Rafael de Navallana y [Bembézar](/cordoba/bembezar) fuera de su zona de refugio de pesca; e Iznájar con sus condicionantes. Lucio: Puente Nuevo, La Breña II y Guadalmellato, y San Rafael de Navallana fuera del refugio. [La Colada](/cordoba/la-colada) no está en ninguna lista.

**[Granada](/granada).** Black bass: embalses de Colomera, Cubillas, Béznar y Negratín, y Bermejales con sus condicionantes. Lucio: solo [Cubillas](/granada/cubillas). Canales, Quéntar, El Portillo y Rules no están en ninguna lista.

**[Huelva](/huelva).** Black bass: una lista larga de embalses, entre ellos Aracena, Zufre, Chanza, Andévalo, Piedras, Jarrama, Corumbel, Beas, Candoncillo y Silillos I y II. Lucio: **ninguna** masa de agua.

**[Jaén](/jaen).** Black bass: embalses de El Tranco de Beas, Guadalén, El Dañador, Giribaile, Guadalmena, La Fernandina (Panzacola), Rumblar, Zocueca, Encinarejo, Jándula y Víboras. Lucio: Guadalmena, La Fernandina, Giribaile, Zocueca y Rumblar.

**[Málaga](/malaga).** Black bass: embalses de Conde de Guadalhorce, Guadalhorce-Guadalteba, Tajo de la Encantada, La Viñuela, La Concepción, Casasola y El Limonero-Agujero. Lucio: Conde de Guadalhorce, Guadalhorce-Guadalteba, La Viñuela y La Concepción.

**[Sevilla](/sevilla).** Black bass: embalses de Cazalla de la Sierra, Huesna, El Pintado, José Torán, Los Molinos de Castilblanco de los Arroyos, La Minilla, Cala, Gergal, Puebla de Cazalla, Torre del Águila, y embalse y contraembalse del Agrio; Retortillo fuera de su refugio de pesca; el río Viar desde la presa de Melonares hasta Cantillana, el Guadalquivir entre las presas de Cantillana y Alcalá del Río, y el canal de Alfonso XIII. Lucio: **ninguna** masa de agua.

Y las otras dos invasoras que se pescan:

- **Carpa común**: su área abarca todas las aguas continentales de Andalucía donde está presente, salvo las aguas trucheras y los refugios de pesca. La orden exceptúa varios embalses en aguas trucheras donde sí se pesca: Canales, Quéntar, Bermejales, Béznar, Tranco de Beas, Francisco Abellán, La Bolera y San Clemente.
- **Trucha arcoíris**: solo en los cotos que recoge la orden de vedas.

Las guías de cada provincia lo cuentan con sus embalses: [Cádiz](/blog/donde-pescar-en-cadiz), [Córdoba](/blog/donde-pescar-en-cordoba), [Granada](/blog/donde-pescar-en-granada), [Huelva](/blog/donde-pescar-en-huelva), [Jaén](/blog/donde-pescar-en-jaen), [Málaga](/blog/donde-pescar-en-malaga) y, para Sevilla, [dónde pescar black bass en Sevilla](/blog/black-bass-sevilla).

## Qué hacer con cada especie invasora

El black bass es el que más dudas da, pero no es el único. Esto es lo que dice la orden de vedas (artículos 2 y 8) de cada especie exótica que te puedes encontrar en el anzuelo.

### Black bass y lucio

Solo se pescan en las **áreas delimitadas** del mapa de arriba. Dentro, puedes devolverlos al agua. Fuera, se sacrifican en el momento y se retiran. Fichas: [black bass](/especies/black-bass) y [lucio](/especies/lucio).

### Carpa común

Se pesca en casi todas las aguas de Andalucía donde está, salvo en las aguas trucheras y los refugios de pesca. Hay ocho embalses trucheros donde la orden sí la permite: Canales, Quéntar, Bermejales, Béznar, Tranco de Beas, Francisco Abellán, La Bolera y San Clemente. Ficha: [carpa común](/especies/carpa-comun).

### Trucha arcoíris

Solo se pesca en los cotos del Anexo II de la orden. Si sale **fuera de esos cotos**, se sacrifica de inmediato y puede llevarse muerta para consumo propio (artículo 8.3). Ficha: [trucha arcoíris](/especies/trucha-arcoiris).

### Carpín

Es exótica, pero **no está en el Catálogo de especies invasoras**. Se puede pescar en todas las aguas libres donde esté, salvo en las aguas trucheras y los refugios (artículo 8.2). Como toda especie exótica, solo puede transportarse muerta (artículo 8.1). Ficha: [carpín](/especies/carpin).

### Siluro

**No está entre las especies que se pueden pescar** (artículo 2) y es invasora. En el embalse de Iznájar la orden obliga a **extraer y sacrificar todos los siluros** que se capturen (Anexo V). En cualquier otra agua, si cae uno de forma fortuita, se aplica la regla del artículo 8.6: no se devuelve, se sacrifica y se retira. Ficha: [siluro](/especies/siluro).

### Lucioperca, alburno y otras invasoras

Ni la lucioperca, ni el alburno, ni el resto de invasoras que viven en nuestros embalses, como el pez gato o la perca sol, están en la lista de especies que se pueden pescar, y ninguna tiene área delimitada. Si te cae una por accidente, **no se devuelve**: se sacrifica, se retira del medio y, si te la llevas, solo muerta. Fichas: [lucioperca](/especies/lucioperca) y [alburno](/especies/alburno).

### Cangrejo rojo americano

No se puede pescar con la licencia: solo lo capturan **controladores autorizados** (artículo 8.7). Si se te engancha uno, tampoco se devuelve. Lo explicamos en [¿se puede pescar cangrejo rojo?](/blog/cangrejo-rojo-americano).

### Mejillón cebra

No se pesca, pero cambia cómo se pesca. Los embalses donde está tienen normas propias: solo desde la orilla, sin meterse en el agua y desinfectando el equipo. La lista está en [vedas y normas de pesca en Andalucía](/blog/vedas-de-pesca-andalucia), y el caso de 2026 en [Cuevas de Almanzora](/blog/cuevas-de-almanzora-mejillon-cebra-2026).

## Cada especie, en una frase

- **Black bass y lucio**: dentro del área delimitada se devuelven; fuera, se sacrifican.
- **Carpa**: se pesca casi en toda Andalucía, salvo en aguas trucheras y refugios.
- **Trucha arcoíris**: solo en sus cotos; fuera, se sacrifica.
- **Carpín**: se pesca en aguas libres; solo se transporta muerto.
- **Siluro, lucioperca, alburno, pez gato y perca sol**: no se pescan; si caen, se sacrifican.
- **Cangrejo rojo**: solo controladores autorizados.
- **Barbo y boga**, que son autóctonos: al revés que todos los anteriores, **siempre se devuelven**.

## Por qué existe esta norma

No es capricho administrativo. El black bass y el lucio son depredadores de emboscada que en un río español no tienen competencia: se comen los alevines de barbo, boga y cacho, que son especies autóctonas y varias de ellas están en declive. La carpa hace otro daño distinto: remueve el fondo buscando comida, enturbia el agua y arranca la vegetación donde desovan las demás.

De ahí la asimetría que descoloca a todo el mundo: al barbo hay que devolverlo **siempre**, y al black bass fuera de su área **nunca**.

## Lo que no debes hacer en ningún caso

- Mover peces vivos de un agua a otra. Es delito, y es como se han creado casi todas las poblaciones invasoras que hay.
- Vaciar el cubo del cebo vivo en el agua.
- Soltar peces de acuario.

Consulta el [semáforo legal de cada especie](/especies) para ver de un vistazo qué se puede pescar, qué se devuelve y qué no se puede devolver.`,
  },

  {
    slug: "empezar-a-pescar-equipo-basico",
    titulo: "Empezar a pescar: qué comprar sin gastarte una fortuna",
    entradilla:
      "Un equipo con el que se pesca de verdad sale por menos de lo que cuesta una cena. Qué hace falta, qué no, y con qué empezar según lo que quieras pescar.",
    provincia: null,
    diasAtras: 10,
    contenido: `La trampa del principiante es entrar en una tienda y salir con trescientos euros de cosas que no va a usar. Se pesca perfectamente con muy poco, y lo que de verdad marca la diferencia el primer año no es el equipo: es ir al sitio correcto en el momento correcto.

## Lo mínimo para empezar

- **Una caña de 2,40 a 3 m** y su carrete, con hilo ya montado. Un conjunto de iniciación vale.
- **Hilo de 0,20-0,25 mm** para empezar.
- **Anzuelos** de varios números, plomos y unos flotadores.
- **Alicate o quitanzuelos.** Esto no es opcional: es lo que te permite devolver un pez sin destrozarlo, y sin él vas a hacer daño.
- **Trapo o guantes mojados**, por lo mismo.

Y las dos cosas que no son material pero sin las que no puedes pescar: **licencia y seguro**.

## Según lo que quieras pescar

**Carpa y barbo, a fondo.** Es lo más agradecido para empezar: se pesca sentado, el equipo es barato y en la provincia hay mucho. Plomo corredizo, anzuelo del 6 al 10 y maíz dulce o masilla de pan. Poco más.

**Black bass, a spinning.** Más caña que carrete, más movimiento y más frustración al principio. Un vinilo de 9-10 cm montado en cabeza plomada y a peinar estructura: piedra, troncos, vegetación.

**Peces pequeños con flotador.** Si vas con niños, esto es lo que engancha: mucha picada, nada de espera. Anzuelo pequeño y lombriz.

## En qué NO gastar el primer año

- Cañas de gama alta. La diferencia no la vas a notar hasta que lleves un par de temporadas.
- Cajas enormes de señuelos. Vas a usar tres.
- Sonda. Cuando la necesites, lo sabrás.
- Ropa técnica. Una gorra, gafas de sol y calzado que agarre.

## Lo que sí importa desde el primer día

**El sitio y la hora.** Un equipo de treinta euros a primera hora en un buen puesto pesca más que uno de mil a mediodía en un sitio malo. Mira [dónde ir](/sevilla) y fíjate en la mejor época de cada sitio: la mayoría tiene dos o tres meses buenos y el resto flojos.

**Saber qué tienes delante.** Antes de la primera salida, échale diez minutos a la [guía de especies](/especies). Saber distinguir un barbo de una boga te evita el error que más multas cuesta.

**Cómo devolver un pez.** Manos mojadas, el menor tiempo posible fuera del agua y el anzuelo fuera con el alicate. Si vas a soltarlo, suéltalo bien.`,
  },

  {
    slug: "devolver-un-pez-al-agua",
    titulo: "Cómo devolver un pez al agua sin matarlo",
    entradilla:
      "Un pez devuelto de mala manera se muere igual, solo que río abajo y sin que te enteres. Lo que hay que hacer y los cuatro errores que más se ven.",
    provincia: null,
    diasAtras: 6,
    contenido: `Devolver un pez al agua no es tirarlo. Con varias especies —barbo, boga, trucha común— la devolución es **obligatoria**, y hacerla mal significa que el pez se muere igual, solo que un poco más lejos y sin que tú lo veas.

## Cómo se hace

1. **No lo saques del agua más de lo necesario.** Cada segundo fuera cuenta. Si vas a hacer la foto, tenla preparada antes de levantarlo.
2. **Mójate las manos antes de tocarlo.** Un pez tiene una capa de mucosa que lo protege de hongos e infecciones; una mano seca se la arranca.
3. **Sujétalo en horizontal**, sosteniendo el peso del cuerpo. Colgarlo de la boca en vertical le descoloca los órganos, y en peces grandes es lo que más daño hace.
4. **Quita el anzuelo con el alicate.** Sin prisa y sin tirones.
5. **Devuélvelo mirando a la corriente** y sostenlo hasta que se vaya solo. Si lo sueltas de lado y se queda flotando, no está listo.

## Los cuatro errores que más se ven

**Dejarlo en la orilla mientras se busca la cámara.** Sobre la piedra o la arena, y se lleva la mucosa por delante.

**Meterle los dedos en las agallas.** Es la parte más delicada que tiene. Se sujeta por el labio o por debajo del cuerpo, nunca por ahí.

**Tirar del anzuelo cuando está tragado.** Si está profundo, **corta el bajo de línea** y déjalo. El anzuelo se oxida y el pez sobrevive; sacarlo a la fuerza le rompe algo que no se arregla.

**Pesarlo colgado del anzuelo o de la boca.** Si quieres pesarlo, usa una sacadera o una bolsa de pesaje.

## Con calor, todavía más cuidado

En verano el agua tiene menos oxígeno y el pez llega mucho más agotado de la pelea. En esos meses conviene acortar la lucha, no sacarlo del agua para la foto y darle más tiempo antes de soltarlo.

## Y con las especies que no se pueden devolver

Con las exóticas invasoras fuera de área delimitada pasa lo contrario: la ley obliga a sacrificarlas. Hazlo de forma rápida y directa. Dejarlas agonizando en la orilla no es solo desagradable: es innecesario.

Cuál es cuál lo tienes en la [guía de especies](/especies), con el semáforo de cada una.`,
  },

  {
    slug: "cuando-pescar-sevilla",
    titulo: "Cuándo pescar en Sevilla: mes a mes, especie por especie",
    entradilla:
      "En agosto a mediodía no pica nada, y no es mala suerte. Cómo se reparte el año en la provincia y qué buscar en cada momento.",
    provincia: "sevilla",
    diasAtras: 2,
    contenido: `En Sevilla el calendario de pesca lo manda la temperatura, y el verano es tan duro que parte el año en dos. Saber esto ahorra muchas salidas en balde.

## La regla que lo explica casi todo

Los peces son de sangre fría: su actividad sigue a la temperatura del agua. Con agua muy fría se mueven poco; con agua muy caliente hay poco oxígeno y se van al fondo o a la sombra y dejan de comer. Entre medias está lo bueno.

En la provincia eso significa: **primavera y otoño son la temporada**, el invierno va a menos y **el verano solo funciona a primera hora del día y al atardecer**.

## Marzo a junio

Lo mejor del año. El agua se calienta, los peces vuelven a comer y muchos están en freza o saliendo de ella.

- **Black bass**: la mejor época, sobre todo abril y mayo. Se pescan cerca de la orilla y a superficie al amanecer.
- **Carpa**: activa y comiendo con ganas. Se ven en las colas de los embalses.
- **Barbo**: mayo y junio, en la corriente de los ríos.

## Julio y agosto

Los dos meses difíciles. A mediodía no pica nada, y no es cuestión de suerte: no están comiendo.

- Sal **antes de que amanezca** o **a última hora de la tarde**.
- Busca sombra, zonas profundas y entradas de agua.
- Es cuando mejor funciona la pesca a superficie, en los primeros veinte minutos de luz.
- Y bebe agua. En la campiña sevillana en agosto, el problema serio no es no pescar.

## Septiembre a noviembre

La segunda temporada, y para mucha gente mejor que la primavera porque hay menos gente en la orilla.

- **Black bass**: octubre es excelente, comen con ganas antes del frío.
- **Carpa**: septiembre y octubre muy buenos.
- **Barbo**: van bajando, pero todavía salen.

## Diciembre a febrero

Los meses flojos. El agua fría los ralentiza, aunque en Sevilla nunca llega a lo que sería un invierno de verdad.

- Sal **a mediodía**, justo al revés que en verano: es cuando el agua está más templada.
- Trabaja despacio, muy despacio.
- La carpa sigue siendo la especie más fiable.

## Mira también el nivel del agua

En los embalses de riego —Torre del Águila, Puebla de Cazalla— el nivel cambia mucho a lo largo del año y eso cambia la pesca más que el mes del calendario. Cuando sueltan agua, los peces se descolocan durante días.

En la [ficha de cada sitio](/sevilla) tienes marcados los meses buenos, y en los embalses hay enlace para consultar el nivel antes de ir.`,
  },

  {
    slug: "que-cebo-para-carpa",
    titulo: "Qué cebo usar para la carpa (y por qué el maíz nunca falla)",
    entradilla:
      "Maíz, masilla, boilies o lombriz: cuándo funciona cada uno, qué cuesta y con cuál empezar si no has pescado carpa nunca.",
    provincia: null,
    especie: "carpa-comun",
    diasAtras: 30,
    contenido: `La carpa come casi de todo, y esa es la buena noticia: es la especie con la que más barato se empieza y la que más veces salva un día. La mala es que en un embalse con mucha presión se vuelve desconfiada y ahí sí empieza a importar lo que le pongas.

## Maíz dulce

El de bote, del supermercado. Es el cebo con el que más carpas se han pescado en este país y sigue siendo el primero que recomendaría a cualquiera.

- **Cuesta menos de un euro** el bote y da para una tarde.
- Se ve desde lejos: el amarillo destaca en el fondo.
- Va bien en el anzuelo directamente, dos o tres granos.

Si vas a llevar un solo cebo, lleva este.

## Masilla de pan

Miga de pan amasada con un poco de agua hasta que queda pegajosa. Gratis, y en aguas donde se pesca mucho con maíz a veces funciona mejor justo por eso.

Se le puede añadir matalahúva (anís en grano), que es el truco de toda la vida en Andalucía. Aguanta menos en el anzuelo que el maíz, así que hay que recogerlo y volver a montar más a menudo.

## Lombriz

Universal: entra la carpa, el barbo, el carpín y casi todo lo demás. Si no sabes qué hay en el sitio, empieza por aquí.

El inconveniente es que atrae también a lo que no buscas —cangrejo rojo sobre todo—, y en aguas con mucho cangrejo te quedas sin cebo cada dos minutos.

## Boilies

Las bolas de las marcas de carpfishing. Están pensadas justo para eso: **son demasiado grandes para que se las coman los peces pequeños**, así que filtran. En un sitio donde el alburno o el carpín te vacían el anzuelo, resuelven el problema.

Cuestan bastante más y necesitan montaje aparte (pelo). No son para el primer día.

## Cebar el agua: prohibido

Echar un puñado de maíz cada pocos minutos en el mismo punto concentra los peces, pero en Andalucía no se puede hacer. El artículo 9.4 de la Orden de 13 de enero de 2023 prohíbe cebar las aguas antes o durante la pesca y arrojar cualquier producto para atraer a los peces, salvo en competiciones oficiales.

Así que todo el trabajo lo hace el cebo del anzuelo: dos o tres granos de maíz, masilla o un boilie en pelo.

## Dónde probar

En la [guía de sitios](/sevilla) tienes marcado en qué embalses hay más carpa y con qué probabilidad. Los de riego —Torre del Águila, Puebla de Cazalla— van llenos.`,
  },

  {
    slug: "como-leer-un-embalse",
    titulo: "Cómo leer un embalse: dónde están los peces",
    entradilla:
      "Un embalse no es agua uniforme. Estos son los sitios donde de verdad hay pesca, y por qué llegar a la orilla y tirar al medio casi nunca funciona.",
    provincia: null,
    diasAtras: 26,
    contenido: `El error que más veces separa un buen día de uno malo no es el cebo ni la caña: es tirar donde no hay nada. Un embalse tiene mucha agua vacía y unos pocos puntos donde se concentra todo.

## Los peces están en los bordes de algo

No en el centro del agua. Buscan un **cambio**: donde el fondo pasa de piedra a arena, donde termina la vegetación, donde se hunde un árbol, donde una loma sumergida corta la profundidad. Ahí hay refugio y hay comida.

Si desde la orilla ves agua uniforme sin nada, muévete.

## Las colas

Donde el río entra en el embalse. Es lo primero que miraría en cualquier sitio nuevo:

- Entra agua más fresca y con más oxígeno.
- Trae comida arrastrada.
- Es más somera, y en primavera es donde primero se calienta.

En primavera y otoño, las colas concentran una barbaridad.

## La estructura sumergida

Piedra, troncos, ramas, muros viejos. El black bass **vive ahí**: es un depredador de emboscada y necesita algo detrás de lo que esconderse.

Cuando el embalse baja se ve dónde está esa estructura. Merece la pena fijarse y acordarse, porque cuando vuelva a subir seguirá ahí.

## Las orillas con viento de cara

Cuesta pescar, pero el viento empuja el plancton contra esa orilla, detrás van los peces pequeños y detrás los grandes. Una orilla batida suele tener más vida que la abrigada.

## Las sombras

En verano y en Andalucía, decisivo. Bajo un árbol que da al agua, junto a un muro, en la parte que el sol da más tarde. Con calor los peces se meten donde el agua está unos grados más fresca.

## El nivel del agua manda sobre todo lo demás

En los embalses de riego el nivel se mueve mucho. Cuando sueltan agua, los peces se descolocan y pasan días desorientados; cuando sube y cubre vegetación que estaba seca, se pegan un festín y pican como locos.

Consultar el nivel antes de ir cambia más el resultado que cambiar de cebo. En la [ficha de cada embalse](/sevilla) hay enlace para mirarlo.

## Y lo más importante

Si en cuarenta minutos no ha pasado nada, cambia de sitio. Insistir donde no hay nada es lo que hace que la gente vuelva a casa diciendo que no picaba.`,
  },

  {
    slug: "pesca-sin-muerte",
    titulo: "Pesca sin muerte: qué es exactamente y cómo se hace bien",
    entradilla:
      "No es solo devolver el pez. Tiene reglas concretas de anzuelo y manejo, y en algunos tramos es obligatoria.",
    provincia: null,
    diasAtras: 20,
    contenido: `«Pesca sin muerte» o «captura y suelta» significa devolver vivo todo lo que se pesca. Suena obvio, pero es un régimen con reglas concretas, y en bastantes tramos **no es una elección: es obligatorio**.

## Qué exige normalmente

Donde está establecida como régimen, lo habitual es:

- **Anzuelo sin arponcillo** (sin muerte), o con el arponcillo aplastado con unos alicates.
- Devolución **inmediata** de todo lo capturado.
- A menudo, prohibición de usar sacadera de nudos o de tener el pez fuera del agua más de lo justo.

Los detalles y los tramos concretos van en la orden de vedas de cada comunidad, y cambian de una temporada a otra. Compruébalo antes de salir.

## Por qué sin arponcillo

El arponcillo es la lengüeta que impide que el anzuelo salga. Ayuda a no perder el pez, pero para sacarlo hay que desgarrar, y en un pez que vas a devolver eso es exactamente lo que no quieres.

Sin arponcillo el anzuelo sale casi solo. Se pierden algunas capturas —hay que mantener la línea tensa— y a cambio el pez se va entero.

Aplastarlo con unos alicates cuesta cinco segundos y vale para cualquier anzuelo que ya tengas.

## Cómo se hace bien

Está explicado en detalle en [cómo devolver un pez al agua sin matarlo](/blog/devolver-un-pez-al-agua), pero en corto: manos mojadas, el menor tiempo fuera posible, sujetar en horizontal y esperar a que se vaya solo.

## Ojo: no vale para todo

Aquí está el matiz que más se incumple. **Con las especies exóticas invasoras fuera de sus áreas delimitadas, devolverlas al agua es justo lo contrario de lo que dice la ley**: hay obligación de sacrificarlas.

Black bass, lucio, carpa común y trucha arcoíris. La mentalidad de captura y suelta, que en un barbo es lo correcto, en un lucio fuera de su área es una infracción. Está contado entero en [qué hacer con un black bass](/blog/especies-invasoras-que-hacer).

## Y con las de devolución obligatoria

Al revés: barbo, boga y trucha común vuelven al agua **siempre**, estés en el régimen que estés. Ahí no hay elección.

Cuál es cuál, en la [guía de especies](/especies).`,
  },

  {
    slug: "black-bass-sevilla",
    titulo: "Dónde pescar black bass en Sevilla",
    entradilla:
      "Los embalses con mejor población de la provincia, qué señuelo llevar a cada uno y, sobre todo, en cuáles se puede devolver al agua y en cuáles no.",
    provincia: "sevilla",
    especie: "black-bass",
    diasAtras: 12,
    contenido: `El black bass es la especie que mueve más pesca deportiva en la provincia, y Sevilla tiene sitios buenos de verdad. Antes de los sitios, lo que hay que saber sí o sí.

## Lo primero: no en todas partes se devuelve

El black bass es **especie exótica invasora**. Solo se puede pescar con normalidad —y devolver al agua— dentro de las **aguas delimitadas** que fija la orden de vedas. Fuera de ellas hay obligación de sacrificarlo.

En la [página de la provincia](/sevilla) está el listado completo tal cual figura en el boletín, y cada ficha de sitio dice si está dentro o fuera. Míralo antes de ir, no después.

## Los sitios

**Embalse José Torán.** El mejor de la provincia para bass y escenario habitual de las competiciones de la federación sevillana. Aguas limpias sobre el Retortillo, con mucha estructura sumergida: piedra, troncos, ramas. Está lejos —hora y cuarto desde la capital— pero merece el viaje. [Ficha completa](/sevilla/jose-toran).

**Embalse de El Pintado.** Sierra Norte, agua limpia y fría. Otro de los buenos, con mucha orilla que trabajar.

**Embalse de Torre del Águila.** El más cercano a la capital de los que tienen bass en cantidad. Es de riego, así que el nivel se mueve mucho: consúltalo antes.

**Embalse de La Minilla** y **Embalse del Agrio**. Poblaciones más discretas, pero menos gente.

## Qué llevar

- **Vinilo tipo senko o gusano de 9-10 cm.** El de partida. Negro para agua turbia, sandía con purpurina para agua clara.
- **Vinilo shad de 7-8 cm** en verde sandía.
- **Popper o paseante de superficie de 6-7 cm.** Para el amanecer, que es cuando de verdad funciona.
- **Crankbait pequeño.** Para localizar peces rápido en un embalse grande.

Todo montado en cabeza plomada o en texas rig si vas a meterte entre la estructura.

## Cuándo

Abril y mayo lo mejor, octubre muy bueno. En verano solo la primera hora del día y el atardecer: a mediodía en agosto no comen.

Está detallado en [cuándo pescar en Sevilla](/blog/cuando-pescar-sevilla).

## En invierno (diciembre a febrero)

El bass no deja de comer en invierno, pero come mucho menos y se mueve poco. Lo que funciona en enero en Sevilla:

- **Más hondo y más lento.** Vinilo en cabeza plomada o en texas rig, arrastrado por el fondo junto a la piedra y los troncos sumergidos. Pausas largas: la picada suele llegar con el vinilo parado.
- **Las horas centrales.** Con heladas por la mañana, lo mejor suele ser de mediodía a media tarde, cuando el sol ha calentado algo las orillas que da de frente.
- **Mira el nivel antes de salir.** Cada ficha dice cuánta agua lleva el embalse y cuánto suele llevar por estas fechas. Tras las lluvias, las colas y las entradas de los arroyos traen agua turbia y comida.
- **El horario hábil es corto:** de una hora antes de la salida del sol a una hora después de la puesta. Cada ficha lo calcula para el día.

Y lo de siempre: el bass solo se devuelve en las aguas delimitadas, y cebar el agua está prohibido fuera de competiciones (artículo 9.4 de la orden de 2023). Más en [pescar en invierno en Andalucía](/blog/pescar-en-invierno-andalucia).

## Cómo se pesca aquí

Peinando estructura, no agua abierta. El bass está pegado a algo: piedra, troncos, vegetación, una pared. Lanza al borde de eso y trabaja despacio. Si en media hora no pasa nada, cambia de punto antes que de señuelo.

## ¿Y fuera de Sevilla?

El listado cambia por completo de una provincia a otra: en Almería no hay ni una sola agua delimitada, en Málaga lo están los seis embalses de la guía y en Granada se quedan fuera Canales, Quéntar, El Portillo y Rules. El mapa de las ocho provincias, tal cual lo recoge el BOJA, está en [black bass en Andalucía: ¿lo devuelves o no?](/blog/especies-invasoras-que-hacer).`,
  },

  {
    slug: "pescar-con-ninos",
    titulo: "Pescar con niños: cómo hacer que quieran repetir",
    entradilla:
      "El error es llevarlos a por el pez grande. Con qué especies, cuánto rato y qué equipo para que salga bien la primera vez.",
    provincia: null,
    diasAtras: 4,
    contenido: `La pesca con niños se estropea casi siempre por lo mismo: el adulto va a pescar y el niño va de acompañante. Al cuarto de hora se aburre, y ya no hay quien lo levante otro día.

Le das la vuelta con tres decisiones.

## Muchas picadas, no peces grandes

Un niño no quiere una carpa de cinco kilos: quiere que pase algo. Cinco alburnos de veinte gramos en media hora enganchan infinitamente más que una espera de dos horas a por algo gordo.

Así que: anzuelo pequeño, flotador, lombriz o un grano de maíz, y a una orilla con peces pequeños. El [Guadaíra a su paso por Oromana](/sevilla/guadaira-oromana) va bien para esto y está a veinte minutos de Sevilla.

## Corto

Una hora. Hora y media como mucho. Se termina **cuando todavía se lo está pasando bien**, no cuando ya está harto: eso es lo que hace que pida volver.

## Que haga cosas

Que monte el cebo, que recoja, que suelte el pez. Si su papel es estar sentado y callado mientras otro pesca, ha perdido.

## El equipo

- Una caña corta, de 2 a 2,40 m. Con una de tres metros no puede.
- Flotador, que se ve y da emoción.
- Anzuelos pequeños, del 12 al 16.
- **Un quitanzuelos**, y que aprenda a usarlo desde el primer día.

## Lo que sí hay que enseñar desde el principio

Las manos mojadas antes de tocar un pez, y devolverlo bien. Aprenden eso en la primera salida y ya no se les olvida. Está en [cómo devolver un pez al agua](/blog/devolver-un-pez-al-agua).

Y que hay peces que se devuelven siempre y otros que no se pueden devolver. No hace falta el detalle legal, pero sí que entiendan que no todos los peces son iguales.

## Papeles y seguridad

- **La licencia**: los menores necesitan la suya, y según la edad autorización del padre o tutor. Míralo en el [portal oficial](https://www.juntadeandalucia.es/organismos/sostenibilidadmedioambienteyeconomiaazul/areas/flora-fauna-silvestres/caza-pesca.html).
- **Chaleco** si la orilla tiene pendiente o el agua está honda. En los embalses de la sierra las bajadas son empinadas y la piedra suelta resbala.
- Gorra, agua y crema. En verano, temprano.

Y elige sitio de acceso fácil. En la [guía](/sevilla) están marcados: no lleves a un niño de seis años a una orilla donde hay que bajar agarrándose.`,
  },
  {
    slug: "donde-pescar-en-cadiz",
    titulo: "Guía de pesca en Cádiz: qué se pesca en cada embalse y cuándo",
    entradilla:
      "Diez embalses, del Guadalete a Los Alcornocales. Dónde se devuelve el black bass, por qué el lucio solo vale en Zahara y dónde hay mejillón cebra.",
    provincia: "cadiz",
    diasAtras: 2,
    contenido: `La pesca continental de Cádiz se entiende con un mapa y dos ríos. El Guadalete baja de Grazalema y deja embalses por el camino; al sur, Los Alcornocales y el Campo de Gibraltar tienen los suyos. Esta guía repasa los **diez embalses** de la provincia y lo que dice el BOJA en cada uno: dónde se devuelve el black bass, por qué el lucio solo vale en un embalse y qué cinco embalses tienen mejillón cebra.

## El Guadalete: de la sierra a la campiña

Arriba está [Zahara-El Gastor](/cadiz/zahara-el-gastor), con el pueblo y su castillo colgados encima. Agua clara de sierra, orillas de piedra. Que se vea el fondo cambia la pesca: el pez te ve venir, así que afina el bajo y trabaja despacio. Es también el más bonito de la provincia, y eso cuenta.

Abajo, ya en la campiña, [Bornos](/cadiz/bornos) y [Arcos](/cadiz/arcos-de-la-frontera). Agua turbia, fondo de fango y carpa por todas partes. Son los dos sitios de diario de la comarca porque se llega en coche hasta casi la orilla. Si vas a estrenarte en la provincia, empieza por aquí.

Por el Majaceite, afluente del Guadalete, cuelgan otros dos: [Guadalcacín](/cadiz/guadalcacin), el más grande de Cádiz y el sitio para embarcación, y [Los Hurones](/cadiz/los-hurones), encajonado sobre Algar, el más escondido y el más incómodo de pescar desde orilla.

## Los Alcornocales: sombra y madera en el agua

Al sur el paisaje cambia por completo. El [embalse del Barbate](/cadiz/barbate) y el [Celemín](/cadiz/celemin) están metidos en el alcornocal, y eso significa dos cosas.

La primera, sombra de verdad en verano, que en esta provincia no la hay en casi ningún sitio. La segunda, y más importante para pescar: donde el monte llega a la orilla, mete troncos y ramas en el agua. Esa estructura sumergida es exactamente lo que busca el black bass. **Pesca los bordes, no el centro.**

Más escondido todavía, el [embalse de Almodóvar](/cadiz/almodovar), cerca de Facinas: pequeño, con el alcornocal hasta la orilla y lejos de cualquier pueblo. Para un día sin nadie cerca.

A cambio, el entorno es parque natural: hay normativa propia de acceso, circulación y fuego además de la de pesca.

## El Campo de Gibraltar: aquí manda el levante

[Guadarranque](/cadiz/guadarranque) y [Charco Redondo](/cadiz/charco-redondo) están en cuencas costeras, a pocos kilómetros del mar. Son el sitio de casa de toda la comarca de Algeciras y Los Barrios.

Y tienen un factor que en el resto de la provincia es una molestia y aquí es el que decide la jornada: **el levante**. Con viento fuerte del este la orilla oeste se hace impescable y el lance se va a paseo. Si sopla, cámbiate de lado antes de montar el equipo, no después.

## Lo legal, embalse a embalse

**Black bass.** La Resolución de 19 de diciembre de 2019 delimita en Cádiz los embalses de **Zahara-El Gastor, Almodóvar, Arcos, Barbate, Bornos, Celemín, Charco Redondo, Guadalcacín, Guadarranque y Los Hurones**. Es decir, los diez de esta guía: en todos se devuelve con normalidad.

**Lucio.** Solo en el embalse de **Zahara-El Gastor**. Un lucio capturado en Bornos, Arcos, Guadalcacín, Los Hurones, Barbate, Celemín, Almodóvar, Guadarranque o Charco Redondo **no se devuelve**: hay que sacrificarlo y retirarlo, y solo se transporta muerto.

**Carpa.** Su área es prácticamente toda Andalucía, salvo aguas trucheras y refugios de pesca.

**Trucha arcoíris.** La orden no recoge ningún coto de trucha arcoíris en Cádiz. La resolución de 2019 cita el tramo de El Bosque, en el río Majaceite, entre las aguas donde se soltó trucha arcoíris antes de 2007, pero eso no lo convierte en un coto: fuera de los cotos del Anexo II, una trucha arcoíris se sacrifica.

**Refugios de pesca.** Dentro no se pesca. En Cádiz hay varios, entre ellos el **río Majaceite desde su nacimiento en Benamahoma hasta la confluencia con el arroyo de la Almaja**, aguas arriba de Los Hurones, y muchas lagunas, como la de Medina o la de Los Tollos.

**Mejillón cebra.** El Anexo V.1 de la orden incluye los embalses de **Zahara-El Gastor, Arcos, Bornos, Los Hurones y Guadalcacín**. Allí solo se pesca desde la orilla en los tramos autorizados, con estas reglas:

- Sin meterse en el agua, y la silla sin tocarla.
- En el agua solo el sedal, el anzuelo con su flotador o boya y la sacadera.
- Pesca entre la salida y la puesta del sol.
- Embarcaciones y patos, solo con autorización de navegación.
- Desinfecta el equipo después: agua caliente a presión a más de 60 ºC o lejía diluida. Es lo que evita llevar el mejillón a Barbate, al Celemín o a otro embalse.

## Normas que valen en toda la provincia

- **No cebes el puesto.** El artículo 9.4 prohíbe cebar las aguas antes o durante la pesca, salvo en competiciones oficiales.
- **Horario.** De una hora antes de la salida del sol a una hora después de la puesta (artículo 4).
- **Ni sonda ni barco cebador.** Prohibidos los sónares y buscadores de peces, los drones y las embarcaciones teledirigidas (artículo 10.5).
- **Cangrejo rojo y lucioperca.** El cangrejo rojo solo lo pescan controladores autorizados (artículo 8.7), y la lucioperca no está entre las especies pescables.
- **Barbo gitano.** Solo captura y suelta, del 1 de julio al 25 de febrero (artículo 7.2). Más detalle en [pescar barbo gitano en Andalucía](/blog/pescar-barbo-gitano-en-andalucia).
- **Presas.** No se pesca a menos de 200 m de una presa ni de una escala para peces (artículo 6).

## Cómo elegir

- **Primera vez, sin complicaciones**: Bornos o Arcos. Acceso fácil, carpa segura.
- **A por black bass**: Barbate o Guadalcacín.
- **Y si además quieres lucio**: Zahara-El Gastor, el único donde se devuelve.
- **Sombra en verano**: Barbate, Celemín o Charco Redondo.
- **Con barca**: Guadalcacín, aunque allí hay mejillón cebra y la embarcación depende de la autorización de navegación.

## Según de dónde salgas

Tienes las distancias reales a cada embalse desde [Cádiz capital](/cerca-de/cadiz), [Jerez de la Frontera](/cerca-de/jerez-de-la-frontera) y [Algeciras](/cerca-de/algeciras). Y en la [guía de Cádiz](/cadiz), cada embalse con sus especies, su acceso y cuánta agua lleva hoy.

Para profundizar por especie: [dónde pescar black bass en Andalucía](/blog/donde-pescar-black-bass-en-andalucia), [dónde pescar carpa en Andalucía](/blog/donde-pescar-carpa-en-andalucia), [dónde pescar lucio en Andalucía](/blog/donde-pescar-lucio-en-andalucia) y [mejores señuelos y cebos para embalses de Andalucía](/blog/mejores-senuelos-y-cebos-embalses-andalucia).

## Antes de salir

Hace falta [licencia de pesca continental andaluza](/blog/licencia-de-pesca-andalucia) en vigor y seguro de responsabilidad civil. Lo de las áreas delimitadas está explicado en [qué hacer con un black bass](/blog/especies-invasoras-que-hacer).

> Según la Resolución de 19 de diciembre de 2019 ([BOJA nº 7 de 2020](https://www.juntadeandalucia.es/boja/2020/7/BOJA20-007-00006-101-01_00167639.pdf)) y la Orden de 13 de enero de 2023 ([BOJA nº 15](https://www.juntadeandalucia.es/boja/2023/15/BOJA23-015-00027-1274-01_00276351.pdf)). Compruébalo en el portal oficial antes de cada salida.`,
  },
  {
    slug: "cangrejo-rojo-americano",
    // El título no empieza por el nombre de la especie, y es a propósito. Con
    // «Cangrejo rojo americano: …» chocaba de frente con /especies/
    // cangrejo-rojo-americano, que se llama casi igual y va de lo mismo: dos
    // páginas nuestras peleándose por la consulta con más demanda de la web,
    // y ninguna de las dos pasando de la posición 55. La ficha se queda con el
    // nombre de la especie; este artículo, con la pregunta que se hace la
    // gente y con lo que solo cuenta él: que llevárselo vivo se sanciona
    // aparte, y que la mitad de lo que se lee por ahí está desfasado.
    titulo: "¿Se puede pescar cangrejo rojo? Isla Mayor y lo que se sanciona",
    entradilla:
      "En Andalucía solo lo capturan controladores autorizados, como en las marismas de Isla Mayor. Qué es pesca deportiva, qué no, y qué hacer si te cae uno.",
    provincia: null,
    especie: "cangrejo-rojo-americano",
    diasAtras: 0,
    contenido: `Si has enganchado uno pescando a fondo, o te has encontrado un montón en la orilla de un embalse, esto es lo que hay que saber. Va primero lo importante:

> **Su pesca no está abierta a la pesca deportiva en Andalucía, y trasladarlo vivo está prohibido.** Son dos cosas distintas y las dos se sancionan.

## Qué es exactamente

*Procambarus clarkii*. Le llaman cangrejo rojo americano, cangrejo rojo de las marismas o, mal, cangrejo de río. Rojo oscuro, pinzas granulosas, y aguanta lo que le echen: agua turbia, poco oxígeno, sequía parcial enterrándose en el barro.

Llegó a España en los años setenta y hoy está por toda la cuenca del Guadalquivir y mucho más allá. Es de las especies exóticas invasoras mejor instaladas del país.

**No lo confundas con el cangrejo de río autóctono** (*Austropotamobius pallipes*), que es el que se está extinguiendo y que también tiene su propia protección. Cuando alguien busca «cangrejo rojo de río» casi siempre está buscando este, el americano.

## Por qué es un problema

Dos motivos, y ninguno es el que la gente espera:

1. **Transmite la afanomicosis**, la peste del cangrejo. Él la aguanta; el autóctono se muere. Es la causa principal de que el cangrejo de río español haya desaparecido de casi todos los ríos donde estaba.
2. **Remueve el fondo y excava las orillas.** Enturbia el agua, se come puestas de anfibios y plantas acuáticas, y cambia el ecosistema entero de una charca.

Por eso está catalogado como especie exótica invasora, y ese catálogo es lo que activa las prohibiciones de las que va este artículo.

## Lo de «vivo» es una infracción aparte

Esta es la parte que más gente se salta, y la que hace que muchas búsquedas acaben aquí.

Con una especie exótica invasora, **la posesión, el transporte y la suelta de ejemplares vivos están prohibidos**. Da igual que sea un cubo con cuatro cangrejos para enseñárselos a los niños, o llevarlos vivos a otra charca. Eso es exactamente el mecanismo por el que la especie se ha extendido por España: a mano, en cubos.

Así que no. Ni vivo en el coche, ni vivo a otra balsa, ni vivo a casa.

## Entonces, ¿por qué veo gente pescándolos?

Porque hay dos cosas que no son pesca deportiva:

- **Los controladores autorizados.** En las Marismas del Guadalquivir hay una explotación regulada con gente que tiene autorización expresa. Eso no lo puede hacer cualquiera con una licencia de pesca.
- **La información vieja.** Y aquí está el lío de verdad.

Su captura **sí estuvo autorizada** en Andalucía para pesca deportiva en determinadas aguas, y hay guías, foros y vídeos de hace años que lo siguen diciendo. Esa información ya no vale. Si te fías de un foro de 2019 te puedes llevar una sanción, porque el que la firma no la paga.

**Comprueba siempre la orden de vedas vigente** en el [Portal de Caza y Pesca de la Junta de Andalucía](https://www.juntadeandalucia.es/organismos/sostenibilidadmedioambienteyeconomiaazul/areas/flora-fauna-silvestres/caza-pesca.html). Es el único sitio donde está lo que está en vigor hoy.

## Isla Mayor: por qué allí sí y tú no

Isla Mayor, en plenas Marismas del Guadalquivir, es el pueblo del cangrejo rojo: arrozales, canales llenos de cangrejo y plantas donde se recibe, se cuece, se pela y se envasa. Es normal ver nasas en los canales y camiones cargados en temporada, y de ahí viene la confusión de mucha gente. Lo que se ve allí **no es pesca deportiva**, y la diferencia es legal, no de tamaño.

**La captura comercial es una medida de control, con autorización.** El cangrejo rojo es especie exótica invasora, y la ley solo permite extraerlo en las zonas donde ya estaba antes de 2007 como forma de gestión, control o erradicación. En las marismas eso se organiza con el **Plan de Control del Cangrejo Rojo en las Marismas del Guadalquivir**, aprobado por la **Orden de 3 de agosto de 2016**. Quien captura dentro de ese plan lo hace con autorización expresa, y lo que sale de ahí pasa por plantas con su control sanitario antes de llegar a la mesa.

**La pesca deportiva no está abierta.** La orden de vedas vigente (Orden de 13 de enero de 2023, artículo 8.7) lo dice sin rodeos: el cangrejo rojo **únicamente podrá pescarse, siempre por controladores autorizados**, en el ámbito de ese plan de control y en las áreas que la Dirección General autorice por resolución motivada. Una licencia de pesca continental **no** te convierte en controlador autorizado, ni en Isla Mayor ni en ningún otro sitio.

En la práctica:

- Que veas capturar cangrejo en los canales de Isla Mayor no significa que puedas hacerlo tú con tu licencia.
- Comprarlo en el pueblo, cocido o pelado, es comprar un producto de esa explotación regulada: eso sí, sin problema.
- Si quieres saber más de la actividad en sí —la temporada, las empresas, la «captura sostenible»—, eso depende de la autorización del plan, no de la orden de vedas ni de esta guía.

## ¿Y comerlos?

Se comen, y en Andalucía se comen mucho: el arroz con cangrejos es de aquí. Pero el que llega a la mesa sale de esa explotación regulada, con su control sanitario.

El que pescas tú en un embalse cualquiera no. Y hay un motivo concreto: **el cangrejo rojo acumula metales pesados** del sedimento donde vive. En aguas con historial minero o industrial eso deja de ser un detalle. En la guía marcamos los sitios con aviso sanitario justo por esto.

## Qué hago si engancho uno

Pescando a fondo con maíz o lombriz te van a robar el cebo una y otra vez, sobre todo al atardecer. Es lo normal en casi cualquier embalse andaluz.

- **No lo devuelvas al agua.** La orden de vedas (artículo 8.6) es clara: fuera de las áreas delimitadas, cualquier ejemplar de especie exótica invasora capturado de forma fortuita no puede devolverse al agua y hay que sacrificarlo en el momento. El cangrejo rojo no tiene ningún área delimitada para la pesca deportiva.
- **Retíralo del medio**: la orden permite depositarlo en un contenedor de residuos orgánicos. Si te lo llevas, **solo muerto**: el transporte de ejemplares vivos está prohibido.
- Si te está haciendo la jornada imposible, sube el cebo del fondo o cámbiate de puesto. Suelen estar concentrados.
- Si vas a por carpa o barbo, un anzuelo algo mayor y cebo más duro te los quita de encima bastante.

## ¿Cambia algo en invierno?

Lo legal, nada: no hay temporada en la que se abra su pesca deportiva, ni en invierno ni en verano. Lo que cambia es cuánto se deja ver. Con el agua fría el cangrejo rojo apenas se mueve y casi no roba cebo, así que entre diciembre y febrero se pesca a fondo mucho más tranquilo. Vuelve a notarse en primavera, cuando sube la temperatura del agua.

Si en enero te cae uno, la regla es la misma de arriba: no se devuelve, se sacrifica y se retira, y nunca se transporta vivo.

## ¿Puedo usar reteles o nasas?

No. Con la licencia de pesca continental el único arte autorizado es la **caña** con un solo sedal (artículo 9.1 de la orden de vedas), y el cangrejo rojo solo pueden capturarlo **controladores autorizados** (artículo 8.7). Así que para un pescador no hay forma legal de poner reteles ni nasas para cangrejos, ni en un embalse ni en un canal. Las nasas que ves en los canales de Isla Mayor son de la captura de control autorizada.

## ¿Dónde está el cangrejo rojo?

Está por toda la cuenca del Guadalquivir y en buena parte del resto de Andalucía, con su mayor concentración en las marismas y los arrozales del Bajo Guadalquivir. En la [ficha del cangrejo rojo americano](/especies/cangrejo-rojo-americano) tienes los embalses y ríos de esta guía donde está citado. Que esté en un embalse no cambia nada de lo de arriba: no se pesca y no se devuelve.

## Preguntas frecuentes

### ¿Se puede pescar cangrejo rojo en Andalucía con licencia de pesca?

No. La orden de vedas solo permite su captura a controladores autorizados, dentro del plan de control de las Marismas del Guadalquivir y en las áreas que autorice la Junta por resolución. La licencia de pesca continental no da ese permiso.

### ¿Se puede comer el cangrejo rojo americano?

El que se vende, sí: sale de la captura de control autorizada y pasa por plantas con control sanitario. El que se te enganche en un embalse no deberías comerlo, porque acumula metales pesados del sedimento, y además no lo puedes capturar.

### ¿Qué hago si pesco un cangrejo rojo sin querer?

No lo devuelvas al agua. Sacrifícalo en el momento y retíralo, por ejemplo a un contenedor de orgánico. Si te lo llevas, solo muerto: transportarlo vivo está prohibido.

### ¿Se pueden usar reteles para cangrejos?

No. El pescador con licencia solo puede usar la caña, y el cangrejo rojo solo lo capturan controladores autorizados.

### ¿Por qué en Isla Mayor sí se capturan?

Porque es una captura de control con autorización expresa, dentro del Plan de Control del Cangrejo Rojo en las Marismas del Guadalquivir (Orden de 3 de agosto de 2016). No es pesca deportiva.

## En resumen

- **Pescarlo deportivamente**: no está abierto. Solo lo capturan controladores autorizados.
- **Lo de Isla Mayor**: es captura de control autorizada, no pesca deportiva.
- **Llevártelo vivo**: prohibido, y es una infracción aparte.
- **Devolverlo al agua si cae por accidente**: tampoco; se sacrifica y se retira.
- **Soltarlo en otra charca**: prohibido, y es exactamente lo que ha extendido la plaga por España.
- **Fiarte de una guía de hace cinco años**: no.

Tienes la ficha completa, con dónde está y su situación legal, en [cangrejo rojo americano](/especies/cangrejo-rojo-americano). Y si lo que quieres es saber qué hacer con las otras invasoras —black bass, lucio, carpa, trucha arcoíris—, eso va justo al revés y lo tienes en [qué hacer con cada especie invasora](/blog/especies-invasoras-que-hacer). Y todas las normas de pesca, artículo por artículo, en [vedas y normas de pesca en Andalucía](/blog/vedas-de-pesca-andalucia).`,
  },

  // -------------------------------------------------------------------------
  // Guías de provincia
  //
  // Una por provincia publicada. Entran por «dónde pescar en X», que es la
  // búsqueda con la que la gente empieza, y reparten hacia las fichas de los
  // embalses, que es donde está el detalle.
  //
  // Cada una cuenta la peculiaridad legal de SU provincia, y eso es lo que no
  // tiene ninguna otra web: que en Huelva no hay ni una masa de agua
  // delimitada para el lucio, que La Colada se queda fuera del área en
  // Córdoba, que en Jaén circula una lista de sueltas de trucha de 2007 que se
  // lee al revés de lo que dice.
  // -------------------------------------------------------------------------
  {
    slug: "donde-pescar-en-cordoba",
    titulo: "Guía de pesca en Córdoba: Iznájar, La Breña II y más embalses",
    entradilla:
      "Nueve embalses, de Iznájar a La Colada. Dónde se devuelve el black bass y el lucio, las normas propias de Iznájar y dónde hay mejillón cebra.",
    provincia: "cordoba",
    diasAtras: 4,
    contenido: `Córdoba se entiende con dos ríos y varias excepciones legales. El Guadiato baja por Sierra Morena dejando embalses, el Guadalquivir recoge lo demás, y en el sur, aparte de todo, está Iznájar. Esta guía repasa los **nueve embalses** de la provincia que tiene la web y lo que dice el BOJA en cada uno.

## Iznájar, que juega en otra liga

[Iznájar](/cordoba/iznajar) es el embalse más grande de Andalucía, sobre el Genil, en el punto donde se tocan Córdoba, Granada y Málaga. Le llaman el lago de Andalucía y se le nota nada más llegar.

Con esa lámina, **desde orilla solo tocas una parte mínima**: elige un brazo concreto y trabájalo. Carpa por todas partes, barbo en las colas del Genil y black bass en las paredes de roca.

Pero Iznájar es, ante todo, un embalse con **normas propias**. Por el siluro y el mejillón cebra, el Anexo V de la Orden de 13 de enero de 2023 solo permite la pesca libre **desde las zonas habilitadas de la orilla**, en siete tramos delimitados por coordenadas, y desde embarcación autorizada únicamente en los 150 m frente a esos tramos. Además:

- Solo se pesca entre la salida y la puesta del sol.
- Las líneas no pueden pasar de 100 m ni de 0,25 mm, y no valen trenzados, bajos de acero ni de kevlar.
- Los cebos tienen que ser vegetales, de masilla o, excepcionalmente, asticot. **Nada de lombriz**, y prohibido cebar las aguas o usar pellets y boilies salvo en competición oficial.
- Nada de cucharillas ni de peces artificiales tipo shad; los señuelos, como máximo de 9 cm.
- Todo siluro capturado se extrae y se sacrifica en el momento.
- Los tramos 4 y 5 se cierran si el embalse baja del 65 %.

## El Guadiato: los de black bass y lucio

[La Breña II](/cordoba/la-brena-ii), bajo el castillo de Almodóvar del Río, es muy profundo, con paredes casi verticales y agua clara. Obliga a bajar la presentación y afinar el bajo, y deja pocas orillas tendidas para pescar a fondo.

[Puente Nuevo](/cordoba/puente-nuevo), entre Espiel y Villaviciosa de Córdoba, y [Guadalmellato](/cordoba/guadalmellato), entre Adamuz y Villafranca, completan el trío. Guadalmellato es el más cómodo desde Córdoba capital.

Los tres tienen algo que en el resto de la provincia no se puede hacer: **el lucio está delimitado**, así que ahí sí se puede pescar y devolver al agua.

## Sierra Morena oriental y el sur

[El Yeguas](/cordoba/yeguas), entre Montoro y Marmolejo, está entre dos parques naturales de Sierra Morena. Agua de sierra y orillas de monte.

[Vadomojón](/cordoba/vadomojon), sobre el Guadajoz entre Baena y Alcaudete, en la raya con Jaén, es un embalse grande de campiña con carpa y black bass. Los dos están en la lista del black bass de 2019, pero **no en la del lucio**.

## Los Pedroches y Hornachuelos

[Sierra Boyera](/cordoba/sierra-boyera) y [La Colada](/cordoba/la-colada) son pequeños y están arriba, en el norte. Sierra Boyera es poco profundo y en cuanto baja el nivel se complica mucho.

[Bembézar](/cordoba/bembezar), en el parque natural de la Sierra de Hornachuelos, es un embalse de **barbo** antes que de black bass.

## Lo legal, embalse a embalse

**Black bass.** La Resolución de 19 de diciembre de 2019 delimita en Córdoba los embalses de **Yeguas, Martín Gonzalo, Guadalmellato, Sierra Boyera, Puente Nuevo, La Breña II, Vadomojón y Arenoso**; **San Rafael de Navallana y Bembézar, fuera de su zona declarada refugio de pesca**; e **Iznájar**, con los condicionantes del Anexo V. De los nueve de esta guía, **[La Colada](/cordoba/la-colada) es el único que no aparece**. Un black bass pescado allí no se puede devolver al agua: hay que sacarlo, sacrificarlo y retirarlo, y solo se transporta muerto.

**Bembézar, con lupa.** El refugio de pesca del Bembézar es, según el Anexo IV de la orden, **todo el embalse excepto un tramo de 1,5 km de la margen izquierda a partir de la presa**. Dentro de un refugio no se pesca, así que la zona donde se puede pescar —y devolver el black bass— es muy pequeña. Mira bien dónde te colocas.

**Lucio.** Solo en **Puente Nuevo, La Breña II y Guadalmellato**, y en San Rafael de Navallana fuera del refugio. En Iznájar, Yeguas, Vadomojón, Sierra Boyera, Bembézar y La Colada, un lucio se sacrifica.

**Carpa.** Su área es prácticamente toda Andalucía, salvo aguas trucheras y refugios de pesca. En Córdoba hay refugios en Cordobilla, Malpasillo, casi todo el Bembézar y una zona de San Rafael de Navallana.

**Trucha arcoíris.** La orden no recoge ningún coto de trucha arcoíris en Córdoba. Fuera de los cotos del Anexo II, una trucha arcoíris se sacrifica.

**Mejillón cebra.** Además de Iznájar, el Anexo V.1 incluye **La Breña II** y el tramo del Guadiato desde su presa hasta el Guadalquivir. Allí solo se pesca desde la orilla en los tramos autorizados, y con estas reglas:

- Sin meterse en el agua, y la silla sin tocarla.
- En el agua solo el sedal, el anzuelo con su flotador o boya y la sacadera.
- Pesca entre la salida y la puesta del sol.
- Embarcaciones y patos, solo con autorización de navegación.
- En La Breña II, además, no se pesca ni se navega en las colas de los ríos Cabrilla y Guadiato.
- Desinfecta el equipo después: agua caliente a presión a más de 60 ºC o lejía diluida.

## Normas que valen en toda la provincia

- **No cebes el puesto.** El artículo 9.4 prohíbe cebar las aguas antes o durante la pesca y arrojar cualquier producto para atraer a los peces, salvo en competiciones oficiales.
- **Horario.** De una hora antes de la salida del sol a una hora después de la puesta (artículo 4).
- **Ni sonda ni barco cebador.** El artículo 10.5 prohíbe sónares y buscadores de peces, drones y embarcaciones teledirigidas.
- **Cangrejo rojo y lucioperca.** El cangrejo rojo solo lo pescan controladores autorizados (artículo 8.7), y la lucioperca no está entre las especies pescables.
- **Barbo gitano.** Solo captura y suelta, del 1 de julio al 25 de febrero (artículo 7.2). Tienes la guía completa en [pescar barbo gitano en Andalucía](/blog/pescar-barbo-gitano-en-andalucia).
- **Presas.** No se pesca a menos de 200 m de una presa ni de una escala para peces (artículo 6).

## Cómo elegir

- **A por black bass**: La Breña II, Puente Nuevo o Guadalmellato.
- **Y si además quieres lucio**: esos mismos tres, que son los únicos de la guía donde se devuelve.
- **Barbo**: Bembézar, fuera del refugio.
- **Carpa**: Iznájar, respetando sus tramos.
- **Cerca de la capital**: La Breña II o Guadalmellato.
- **Un día tranquilo**: Sierra Boyera, si lleva agua.

## Según de dónde salgas

Tienes las distancias reales a cada embalse, ordenadas de más cerca a más lejos, desde [Córdoba capital](/cerca-de/cordoba) y [Lucena](/cerca-de/lucena). Y en la [guía de Córdoba](/cordoba), cada embalse con sus especies, su acceso y cuánta agua lleva hoy.

Por especie: [dónde pescar black bass en Andalucía](/blog/donde-pescar-black-bass-en-andalucia), [dónde pescar carpa en Andalucía](/blog/donde-pescar-carpa-en-andalucia), [dónde pescar lucio en Andalucía](/blog/donde-pescar-lucio-en-andalucia) y [mejores señuelos y cebos para embalses de Andalucía](/blog/mejores-senuelos-y-cebos-embalses-andalucia).

## Antes de salir

Hace falta [licencia de pesca continental andaluza](/blog/licencia-de-pesca-andalucia) en vigor y seguro de responsabilidad civil. Lo de las áreas delimitadas está explicado en [qué hacer con un black bass](/blog/especies-invasoras-que-hacer).

> Según la Resolución de 19 de diciembre de 2019 ([BOJA nº 7 de 2020](https://www.juntadeandalucia.es/boja/2020/7/BOJA20-007-00006-101-01_00167639.pdf)) y la Orden de 13 de enero de 2023 ([BOJA nº 15](https://www.juntadeandalucia.es/boja/2023/15/BOJA23-015-00027-1274-01_00276351.pdf)). Compruébalo en el portal oficial antes de cada salida.`,
  },
  {
    slug: "donde-pescar-en-jaen",
    titulo: "Guía de pesca en Jaén: Tranco de Beas, Giribaile y la trucha",
    entradilla:
      "Ocho embalses, de Cazorla al olivar. Dónde se devuelve el black bass y el lucio, los cotos de trucha arcoíris y la lista de 2007 que se lee al revés.",
    provincia: "jaen",
    diasAtras: 3,
    contenido: `Jaén se parte en dos mundos que no se parecen en nada. Al este, la sierra de Cazorla, Segura y Las Villas: agua fría, pinares y barbo. Al oeste y al norte, el olivar y los embalses del Guadalquivir y sus afluentes, que son los de black bass y lucio. Esta guía repasa los **ocho embalses** de Jaén que tiene la web y lo que dice el BOJA en cada uno.

## La sierra

[El Tranco de Beas](/jaen/tranco-de-beas) es el grande de la sierra y uno de los embalses de black bass más conocidos de Andalucía. Está metido en el parque natural, con agua clara entre pinares.

Que el agua sea clara no es un detalle bonito: **cambia cómo hay que pescar**. El pez te ve venir, así que afina el bajo, baja el tamaño del señuelo y trabaja despacio. Lo que te funciona en un embalse turbio de campiña aquí no vale. El Tranco es además agua truchera, aunque la orden permite pescar allí la carpa porque ya estaba presente antes de 2007.

[La Bolera](/jaen/la-bolera), en Pozo Alcón, es más pequeño y es un embalse de **barbo**. Agua fría y limpia. Y [Quiebrajano](/jaen/quiebrajano), en la Sierra Sur, es el de casa de la capital: pequeño, cómodo y con barbo también.

## El olivar y el norte

[Giribaile](/jaen/giribaile), sobre el Guadalimar entre Vilches y Úbeda, es el grande de esta parte, con mucha orilla y mucha estructura. De los mejores de la provincia para el black bass.

[Guadalén](/jaen/guadalen) y [Rumblar](/jaen/rumblar) completan el grupo. El Rumblar, sobre Baños de la Encina, tiene orillas de piedra donde la estructura está a la vista, algo de agradecer si empiezas con el spinning.

[El Guadalmena](/jaen/guadalmena), entre la Sierra de Segura y el Condado, es otro de los grandes, con brazos largos entre pinar y olivar. Lejos de todo, y por eso tranquilo. Y [el Jándula](/jaen/jandula), dentro del parque natural de la Sierra de Andújar, es un embalse profundo de sierra, con black bass, barbo y boga.

## Lo legal, embalse a embalse

**Black bass.** La Resolución de 19 de diciembre de 2019 delimita en Jaén los embalses de **El Tranco de Beas, Guadalén, El Dañador, Giribaile, Guadalmena, La Fernandina (Panzacola), Rumblar, Zocueca, Encinarejo, Jándula y Víboras**. De los ocho de esta guía, **[La Bolera](/jaen/la-bolera) y [Quiebrajano](/jaen/quiebrajano) no están**. Un black bass pescado allí no se devuelve: hay que sacarlo, sacrificarlo y retirarlo.

**Lucio.** Solo en **Guadalmena, La Fernandina (Panzacola), Giribaile, Zocueca y Rumblar**. De esta guía, por tanto, en Guadalmena, Giribaile y Rumblar. En el Tranco, Guadalén, el Jándula, La Bolera y Quiebrajano, un lucio se sacrifica.

**Carpa.** Se puede pescar donde esté presente, salvo en aguas trucheras y refugios de pesca. La excepción son algunos embalses trucheros donde ya estaba antes de 2007, y entre ellos están **el Tranco de Beas y La Bolera**.

**Trucha arcoíris.** Solo se puede pescar en los cotos del Anexo II de la orden. En Jaén son diez: **Don Marcos, Aguadero Hondo (embalse de Aguascebas), el embalse de La Bolera, Peralta, Cañamares, Velillos, Guadalbullón, San Juan, El Carrizal y Cambil**, cada uno con sus límites, su permiso y su cupo. Fuera de esos cotos, una trucha arcoíris se saca del agua y se sacrifica.

## La trampa de la lista de 2007

La resolución de 2019 publica una relación de aguas de Jaén donde **se soltó** trucha arcoíris antes de diciembre de 2007: La Bolera, Peralta, La Toba, Cañamares y unas cuantas más. Esa lista sigue publicada y se encuentra sin esfuerzo.

Leerla sola lleva a la conclusión contraria a la correcta. **No es una lista de aguas donde se puede pescar trucha arcoíris.** Es dónde se soltó hace casi veinte años. Lo que manda es la orden vigente y sus cotos.

## Aguas trucheras y refugios

Jaén es la provincia de Andalucía con más tramos declarados aguas trucheras o refugios de pesca: hay en el Guadalquivir, el Guadalentín, el Segura, el Zumeta y el Madera, entre otros. En las aguas trucheras no se pesca la carpa, salvo las excepciones citadas.

Dentro de un refugio no se pesca. Y los límites de un refugio **no coinciden con los del embalse ni con los del término municipal**, así que no basta con saber a qué pantano vas: hay que saber en qué tramo estás. El río Valdearazos, por ejemplo, es refugio desde su nacimiento hasta 1.500 m aguas abajo de la cota del embalse del Quiebrajano.

**Mejillón cebra.** En Jaén, el Anexo V.1 de la orden cita el embalse de **La Fernandina (Panzacola)**, que no está en esta guía. Si vas allí, solo se pesca desde la orilla en los tramos autorizados y hay que desinfectar el equipo.

## Normas que valen en toda la provincia

- **No cebes el puesto.** El artículo 9.4 prohíbe cebar las aguas antes o durante la pesca, salvo en competiciones oficiales.
- **Horario.** De una hora antes de la salida del sol a una hora después de la puesta (artículo 4).
- **Ni sonda ni barco cebador.** Prohibidos los sónares y buscadores de peces, los drones y las embarcaciones teledirigidas (artículo 10.5).
- **Cangrejo rojo y lucioperca.** El cangrejo rojo solo lo pescan controladores autorizados (artículo 8.7), y la lucioperca no está entre las especies pescables.
- **Barbo gitano.** Solo captura y suelta, del 1 de julio al 25 de febrero (artículo 7.2). Más detalle en [pescar barbo gitano en Andalucía](/blog/pescar-barbo-gitano-en-andalucia).
- **Presas.** No se pesca a menos de 200 m de una presa ni de una escala para peces (artículo 6).

## Cómo elegir

- **A por black bass**: Giribaile o el Tranco de Beas.
- **Y si además quieres lucio**: Giribaile, Rumblar o Guadalmena.
- **Barbo**: La Bolera o Quiebrajano.
- **Un día bonito**: el Tranco, en pleno Cazorla.
- **Cerca de la capital**: Quiebrajano.
- **Tranquilidad**: Guadalmena.

## Según de dónde salgas

Tienes las distancias reales a cada embalse desde [Jaén capital](/cerca-de/jaen), [Úbeda](/cerca-de/ubeda) y [Linares](/cerca-de/linares). Y en la [guía de Jaén](/jaen), cada embalse con sus especies, su acceso y cuánta agua lleva hoy.

Para profundizar por especie: [dónde pescar black bass en Andalucía](/blog/donde-pescar-black-bass-en-andalucia), [dónde pescar carpa en Andalucía](/blog/donde-pescar-carpa-en-andalucia), [dónde pescar lucio en Andalucía](/blog/donde-pescar-lucio-en-andalucia) y [mejores señuelos y cebos para embalses de Andalucía](/blog/mejores-senuelos-y-cebos-embalses-andalucia).

## Antes de salir

Hace falta [licencia de pesca continental andaluza](/blog/licencia-de-pesca-andalucia) en vigor y seguro de responsabilidad civil. Y el listado de áreas delimitadas, que en esta provincia tiene más letra pequeña que en ninguna: está explicado en [qué hacer con un black bass](/blog/especies-invasoras-que-hacer).

> Según la Resolución de 19 de diciembre de 2019 ([BOJA nº 7 de 2020](https://www.juntadeandalucia.es/boja/2020/7/BOJA20-007-00006-101-01_00167639.pdf)) y la Orden de 13 de enero de 2023 ([BOJA nº 15](https://www.juntadeandalucia.es/boja/2023/15/BOJA23-015-00027-1274-01_00276351.pdf)). Compruébalo en el portal oficial antes de cada salida.`,
  },
  {
    slug: "donde-pescar-en-huelva",
    titulo: "Guía de pesca en Huelva: Aracena, el Andévalo y el Corumbel",
    entradilla:
      "Siete embalses en dos paisajes que no se parecen. Cuál elegir según lo que busques y por qué en Huelva ningún lucio se puede devolver al agua.",
    provincia: "huelva",
    diasAtras: 2,
    contenido: `Huelva tiene dos zonas de pesca continental y no se parecen en nada: la sierra de Aracena al norte, y el Andévalo y el Condado al oeste y al sur. Elegir entre una y otra es la primera decisión, y cambia más la jornada que el señuelo que lleves. Esta guía repasa los **siete embalses** de la provincia que tiene la web y lo que dice el BOJA: por qué en Huelva la respuesta sobre el lucio no depende del embalse.

## La sierra de Aracena

Agua limpia, encinar, dehesa y **barbo por todas partes**. Es la zona de Huelva que más se parece a la Sierra Norte de Sevilla, y está a poco más de una hora de la capital sevillana, cosa que mucha gente de allí no sabe.

[Aracena](/huelva/aracena) y [Zufre](/huelva/zufre) son los dos principales, los dos sobre el río Huelva. Zufre está encajonado entre dehesa y es de los sitios más bonitos para pasar el día. [Jarrama](/huelva/jarrama), entre Aroche y Cortegana, es el más apartado de los tres y el más tranquilo.

Los tres son embalses de barbo antes que de black bass. Hay bass, pero con el agua tan clara hay que afinar bastante más que en el Andévalo.

## El Andévalo

Aquí cambia el paisaje por completo: mucho más abierto, mucha menos sombra y embalses grandes de abastecimiento.

[El Andévalo](/huelva/andevalo) es el gigante, de los mayores de Andalucía, con kilómetros de orilla. El problema aquí no es que no haya pesca: es elegir por dónde empezar. Escoge un brazo y trabájalo.

[Chanza](/huelva/chanza) está pegado a la frontera portuguesa y es el más apartado de todos, lo que se traduce en menos gente y menos presión de pesca. Y [Piedras](/huelva/piedras), en Cartaya, es el más cercano a la costa y el de la carpa más fácil.

En los tres el black bass está bien asentado, y en verano el sol es un factor real: aquí no hay dónde meterse. Gorra, agua y las horas de luz baja.

## El Condado: el Corumbel

[El Corumbel](/huelva/corumbel), junto a La Palma del Condado, es el pequeño de la provincia: unos 19 hm³ sobre el río Corumbel, afluente del Tinto. Está a un paso de la autovía y es una buena opción para una jornada corta de carpa y black bass sin cruzar media provincia.

## Lo del lucio, que en Huelva es distinto

Si vienes de leer sobre Córdoba o Jaén, esto te va a chocar, y por eso conviene decirlo claro.

En aquellas provincias hay que mirar embalse por embalse: el lucio está delimitado en unos sí y en otros no. **En Huelva no es cuestión de qué embalse.** La Resolución de 19 de diciembre de 2019 no delimita ninguna masa de agua de la provincia para el lucio. Ni una.

Así que la respuesta es la misma en todo el territorio: un lucio capturado en Huelva hay que sacarlo del agua, sacrificarlo y retirarlo. Da igual dónde estés.

## Lo legal, embalse a embalse

**Black bass.** La lista de Huelva es larga: Candoncillo, Silillos I y II, Nerva (Charca la Isla), Jarrama, Zumajo, Corumbel, Beas, Odiel-Perejil, Campofrío, Piedras, Los Machos, Chanza, Andévalo, Aracena, Zufre y muchos más. **Los siete embalses de esta guía están dentro**, así que el black bass se pesca y se devuelve con normalidad en todos ellos.

**Carpa.** Su área es prácticamente toda Andalucía, salvo aguas trucheras y refugios de pesca.

**Trucha arcoíris.** La orden no recoge ningún coto de trucha arcoíris en Huelva. Fuera de los cotos del Anexo II, una trucha arcoíris se sacrifica.

**Refugios de pesca.** Dentro no se pesca. En Huelva están, entre otros, el arroyo de la Rocina en su tramo bajo, el estero de Domingo Rubio, las lagunas de Palos y Las Madres, el Parque Natural de Doñana al oeste del Parque Nacional y un tramo del río Odiel aguas abajo del embalse Odiel-Perejil.

**Coto de ciprínidos.** La orden recoge en Huelva el coto de **Silillos I y II**, en Valverde del Camino, con sus propios días y condiciones.

**Mejillón cebra.** Ninguno de los embalses de Huelva figura en el Anexo V.1 de la orden. Aun así, desinfecta el equipo al cambiar de agua: es obligatorio vaciar y limpiar el material después de pescar (artículo 11), y es lo que impide que el mejillón llegue desde otras provincias.

## El parque natural

Los embalses del norte están dentro o en el entorno del parque natural de la Sierra de Aracena y Picos de Aroche, que tiene normativa propia de acceso, circulación y acampada además de la de pesca. No es lo mismo aparcar donde te apetezca que hacerlo donde se puede.

## Normas que valen en toda la provincia

- **No cebes el puesto.** El artículo 9.4 prohíbe cebar las aguas antes o durante la pesca, salvo en competiciones oficiales.
- **Horario.** De una hora antes de la salida del sol a una hora después de la puesta (artículo 4).
- **Ni sonda ni barco cebador.** Prohibidos los sónares y buscadores de peces, los drones y las embarcaciones teledirigidas (artículo 10.5).
- **Cangrejo rojo y lucioperca.** El cangrejo rojo solo lo pescan controladores autorizados (artículo 8.7), y la lucioperca no está entre las especies pescables.
- **Barbo gitano.** Solo captura y suelta, del 1 de julio al 25 de febrero (artículo 7.2). Más detalle en [pescar barbo gitano en Andalucía](/blog/pescar-barbo-gitano-en-andalucia).
- **Presas.** No se pesca a menos de 200 m de una presa ni de una escala para peces (artículo 6).

## Cómo elegir

- **Barbo y un día bonito**: Zufre o Aracena.
- **A por black bass**: Andévalo o Chanza.
- **Tranquilidad**: Jarrama o Chanza, los dos más apartados.
- **Carpa fácil**: Piedras.
- **Una jornada corta**: el Corumbel.
- **Desde Sevilla y sin madrugar mucho**: Aracena o Zufre, poco más de una hora.
- **Sombra en verano**: la sierra. En el Andévalo no hay.

## Según de dónde salgas

Tienes las distancias reales a cada embalse desde [Huelva capital](/cerca-de/huelva). Y en la [guía de Huelva](/huelva), cada embalse con sus especies, su acceso y cuánta agua lleva hoy.

Para profundizar por especie: [dónde pescar black bass en Andalucía](/blog/donde-pescar-black-bass-en-andalucia), [dónde pescar carpa en Andalucía](/blog/donde-pescar-carpa-en-andalucia), [dónde pescar lucio en Andalucía](/blog/donde-pescar-lucio-en-andalucia) y [mejores señuelos y cebos para embalses de Andalucía](/blog/mejores-senuelos-y-cebos-embalses-andalucia).

## Antes de salir

Hace falta [licencia de pesca continental andaluza](/blog/licencia-de-pesca-andalucia) en vigor y seguro de responsabilidad civil. Y aunque en Huelva el black bass esté delimitado en los siete, el resto de reglas siguen aplicando: [qué hacer con un black bass](/blog/especies-invasoras-que-hacer) lo explica.

> Según la Resolución de 19 de diciembre de 2019 ([BOJA nº 7 de 2020](https://www.juntadeandalucia.es/boja/2020/7/BOJA20-007-00006-101-01_00167639.pdf)) y la Orden de 13 de enero de 2023 ([BOJA nº 15](https://www.juntadeandalucia.es/boja/2023/15/BOJA23-015-00027-1274-01_00276351.pdf)). Compruébalo en el portal oficial antes de cada salida.`,
  },
  {
    slug: "se-puede-comer-el-barbo",
    titulo: "¿Se puede comer el barbo? En Andalucía, no te lo puedes llevar",
    entradilla:
      "Es de las cosas que más se preguntan y la respuesta corta sorprende: da igual si está bueno, porque el barbo es de devolución obligatoria y tiene que volver al agua.",
    provincia: null,
    especie: "barbo",
    diasAtras: 1,
    contenido: `Es una de las preguntas que más se hacen, y casi siempre se responde hablando de cocina cuando la respuesta que importa es otra.

> **En las aguas continentales de Andalucía el barbo es de devolución obligatoria.** Tiene que volver al agua, así que la pregunta de si se come no llega a plantearse.

## Por qué

El barbo gitano (*Luciobarbus sclateri*) es una especie **autóctona** de las cuencas del sur de la península. No es como el black bass o la carpa, que vinieron de fuera: el barbo es de aquí, lleva aquí siempre y es parte de lo que hace que un río del sur sea un río del sur.

Y está en retroceso, por lo de siempre: presas que cortan sus migraciones de desove, tramos que se quedan secos en verano y competencia de especies introducidas. De ahí que la norma sea devolverlo.

Eso lo pone en el grupo contrario al de las invasoras, y conviene tenerlo claro porque las dos reglas conviven en el mismo embalse y son opuestas:

- **Barbo, boga y trucha común**: devolución obligatoria. Al agua siempre.
- **Black bass, lucio, carpa y trucha arcoíris**: fuera de las áreas delimitadas, obligación de sacrificarlos.

Llevarse un barbo y devolver un black bass fuera de su área son las dos infracciones que más se cometen sin querer, y son exactamente la misma equivocación al revés.

## Cómo devolverlo bien

Devolver no es soltar de cualquier manera. Un pez devuelto mal se muere igual, solo que más tarde y sin que nadie lo vea.

- **Manos mojadas.** El barbo lleva una capa de mucosidad que lo protege; con las manos secas se la arrancas.
- **El menor tiempo fuera del agua.** Si vas a hacer la foto, tenla pensada antes de sacarlo.
- **Anzuelo sin muerte** si puedes, y unas pinzas para desanzuelar sin desgarrar.
- **Sujétalo hasta que se vaya solo.** En el agua, de cara a la corriente si la hay, hasta que se suelte él.

Está todo más desarrollado en [cómo devolver un pez al agua](/blog/devolver-un-pez-al-agua).

## Y si aun así te lo estás preguntando

Puestos a hablar de la carne: el barbo tiene fama de tener muchas espinas y de saber a fango en aguas templadas y quietas. Nunca ha sido pescado de mesa apreciado en el sur, y esa fama es una de las razones por las que nadie se opone a devolverlo.

Hay además un motivo de salud que no depende de la ley. Los ciprínidos son peces de fondo y acumulan lo que hay en el sedimento. En aguas con contaminación por metales pesados eso importa de verdad, y esta guía marca esos sitios con un aviso sanitario en la propia ficha del embalse. Cuando veas uno, no consumas nada de lo que saques de ahí.

## Dónde hay barbo

En casi todos los embalses y ríos de la guía, y en algunos es la captura principal: Bembézar en Córdoba, La Bolera y Quiebrajano en Jaén, Zufre y Aracena en Huelva, el Huesna y El Pintado en Sevilla.

Tienes la ficha completa en [barbo](/especies/barbo), con dónde está y con qué se pesca, y todos los sitios en [dónde pescar](/donde-pescar).

> Las normas de veda, talla y devolución cambian con cada orden anual. Comprueba la vigente en el portal oficial antes de salir: es la única que manda.`,
  },
  ...ARTICULOS_2026,
  ...ARTICULOS_GUIAS_2026,
];
