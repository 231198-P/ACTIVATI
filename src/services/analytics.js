// Consentimiento básico: no se carga Google hasta aceptar. Sin datos personales.
const KEY='activati-analytics';
let id='', activo=false, iniciado=false;
export function preferencia(){try{return localStorage.getItem(KEY)||'';}catch{return '';}}
export function guardarPreferencia(valor){try{localStorage.setItem(KEY,valor);}catch{/* navegador privado */}}
export async function configurarAnalitica(){
  try{const r=await fetch('/config-publica.json');if(!r.ok)return '';const d=await r.json();id=/^G-[A-Z0-9]{4,20}$/.test(d.measurementId)?d.measurementId:'';return id;}catch{return '';}
}
export function activarAnalitica(){
  if(!id || iniciado)return;
  iniciado=true;activo=true;
  window[`ga-disable-${id}`]=false;
  window.dataLayer=window.dataLayer||[];
  window.gtag=function(){window.dataLayer.push(arguments);};
  window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  window.gtag('js',new Date());
  window.gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:window.location.origin+'/',page_referrer:''});
  const script=document.createElement('script');script.async=true;script.src=`https://www.googletagmanager.com/gtag/js?id=${id}`;document.head.append(script);
}
export function desactivarAnalitica(){
  activo=false;
  if(id)window[`ga-disable-${id}`]=true;
  // Eliminar cookies propias de GA; no tocar las cookies necesarias de sesión.
  for(const cookie of document.cookie.split(';')){const n=cookie.split('=')[0].trim();if(/^_ga(?:_|$)/.test(n)){document.cookie=`${n}=; Max-Age=0; Path=/`;for(const dominio of [location.hostname, '.'+location.hostname])document.cookie=`${n}=; Max-Age=0; Path=/; Domain=${dominio}`;}}
  if(iniciado)window.location.reload();
}
const eventos=new Set(['page_view','login','activo_creado','mantenimiento_programado','cuenta_creada']);
export function medir(nombre){if(!activo||!eventos.has(nombre)||typeof window.gtag!=='function')return;window.gtag('event',nombre,{page_location:window.location.origin+'/',page_referrer:'',page_title:'ACTIVATI'});}
