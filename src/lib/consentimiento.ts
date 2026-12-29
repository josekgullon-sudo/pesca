/**
 * Consentimiento de cookies: Consent Mode v2 + CMP de Google.
 *
 * El banner lo pone Google: el mensaje de «Consentimiento europeo» (RGPD,
 * IAB TCF v2.2) que se crea en AdSense → Privacidad y mensajes. Llega solo con
 * el script de AdSense; no hay un banner propio para no enseñar dos.
 *
 * Antes de que cargue ninguna etiqueta se fija Consent Mode v2 con TODO
 * denegado. El CMP de Google lo actualiza cuando el visitante decide. Mientras
 * el mensaje no esté publicado en AdSense, en el EEE no sale ningún banner y
 * todo sigue denegado: GA4 solo manda pings sin cookies y AdSense sirve, como
 * mucho, anuncios limitados sin cookies.
 *
 * Va en un módulo sin dependencias para poder probarlo sin navegador.
 */
export const SCRIPT_CONSENTIMIENTO_PREDETERMINADO = `window.dataLayer=window.dataLayer||[];
window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
window.gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});
window.gtag('set','ads_data_redaction',true);`;
