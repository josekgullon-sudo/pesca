/**
 * Qué visitas NO se miden en GA4: solo las pruebas automáticas.
 *
 * - `navigator.webdriver`: lo ponen a true Playwright, Puppeteer, Selenium y
 *   Lighthouse. Un navegador de una persona lo tiene en false.
 * - User-Agent con «HeadlessChrome», «Lighthouse» o «Chrome-Lighthouse».
 * - Marca manual `?mdp_qa=1` en la URL, que se recuerda en localStorage para
 *   las pruebas a mano desde un móvil (y `?mdp_qa=0` la quita).
 *
 * Nada de esto cambia lo que ve un visitante real. Va en un módulo propio para
 * poder probarlo sin navegador.
 */

export const PATRON_UA_PRUEBAS = /HeadlessChrome|Chrome-Lighthouse|Lighthouse|PageSpeed|PTST/i;

export const CLAVE_QA = "mdp_qa";

export function esPruebaAutomatica(entorno: {
  webdriver?: boolean;
  userAgent?: string;
  marcaQa?: string | null;
}): boolean {
  if (entorno.webdriver) return true;
  if (entorno.userAgent && PATRON_UA_PRUEBAS.test(entorno.userAgent)) return true;
  return entorno.marcaQa === "1";
}

/**
 * El script que se pinta en la página. Repite la lógica de
 * `esPruebaAutomatica` en JavaScript plano porque se ejecuta tal cual en el
 * navegador; la prueba de este módulo comprueba que las dos coinciden.
 */
export function scriptCargaGA4(id: string): string {
  return `(function(){
var w=window,n=navigator,m=null;
try{var q=new URLSearchParams(location.search).get('${CLAVE_QA}');if(q==='1'||q==='0'){localStorage.setItem('${CLAVE_QA}',q);}m=localStorage.getItem('${CLAVE_QA}');}catch(e){}
if(n.webdriver||${PATRON_UA_PRUEBAS}.test(n.userAgent||'')||m==='1'){w.__mdpSinAnalitica=true;return;}
w.dataLayer=w.dataLayer||[];
w.gtag=function(){w.dataLayer.push(arguments);};
w.gtag('js',new Date());
w.gtag('config','${id}');
var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${id}';
document.head.appendChild(s);
})();`;
}
