export const SERVICES={pickup:'Recoge y entrega',buy:'Compra por mí',grafiplot:'Pide en GRAFIPLOT',store:'Compra en tienda'};
export const STATUS={solicitado:'Solicitud recibida',confirmado:'Confirmado',comprando:'Comprando tu pedido',recogiendo:'En recojo',en_camino:'En camino',entregado:'Entregado',cancelado:'Cancelado'};
export function normalizePhone(value){let p=String(value||'').replace(/[\s()+-]/g,'');if(p.length===11&&p.startsWith('51'))p=p.slice(2);if(!/^9\d{8}$/.test(p))throw Error('Escribe un celular peruano de 9 dígitos que empiece con 9.');return p;}
export function validateRequest(input){
 if(!SERVICES[input.service])throw Error('Selecciona un servicio.');const data={service:input.service};
 for(const [name,max] of Object.entries({customer_name:100,pickup_address:350,dropoff_address:350,recipient_name:100,details:1500})){
  const value=String(input[name]||'').trim();if(!value||value.length>max)throw Error('Completa los datos y revisa la descripción de tu solicitud.');data[name]=value;
 }
 data.customer_phone=normalizePhone(input.customer_phone);data.recipient_phone=normalizePhone(input.recipient_phone);
 if(!['Efectivo','Yape','Transferencia'].includes(input.payment_method))throw Error('Selecciona tu forma de pago preferida.');data.payment_method=input.payment_method;
 if(input.consent!==true&&input.consent!=='on')throw Error('Acepta el uso de tus datos para coordinar la solicitud.');data.consent=true;return data;
}
export function requestText(data,reference){return ['GRAFI DELIVERY · '+SERVICES[data.service],reference?'Solicitud: '+reference:'','Cliente: '+data.customer_name,'Celular: '+data.customer_phone,'Recojo / tienda: '+data.pickup_address,'Pedido: '+data.details,'Destino: '+data.dropoff_address,'Recibe: '+data.recipient_name,'Celular de entrega: '+data.recipient_phone,'Pago preferido: '+data.payment_method,'','Solicito confirmar disponibilidad y tarifa antes del servicio.'].filter(Boolean).join('\n');}
export const whatsappUrl=(phone,text)=>'https://wa.me/'+String(phone).replace(/\D/g,'')+'?text='+encodeURIComponent(text);

export function safeImageUrl(value){try{const u=new URL(String(value).trim());if(u.protocol!=='https:'||u.username||u.password||u.hostname==='localhost'||u.hostname.endsWith('.local')||/^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(u.hostname))return '';return u.href;}catch{return '';}}
export function validateProduct(input){const name=String(input?.name||'').trim(),description=String(input?.description||'').trim(),category=String(input?.category||'Otros').trim();if(!name||name.length>150||description.length>1500||!category||category.length>60)throw Error('Revisa el nombre, la descripción y la categoría.');const price=Number(input.price);if(input.price===''||!Number.isFinite(price)||price<0||price>1000000)throw Error('Escribe un precio válido.');const raw=Array.isArray(input.images)?input.images:String(input.images||'').split(/\r?\n/).filter(Boolean);if(!raw.length||raw.length>8)throw Error('Añade entre uno y ocho enlaces de fotos.');const images=raw.map(safeImageUrl);if(images.some(u=>!u))throw Error('Usa enlaces HTTPS públicos y directos a las imágenes.');return {name,description,category,price:Math.round(price*100)/100,images,active:input.active===true,available:input.available!==false};}
export function cartTotal(items){return items.reduce((sum,i)=>sum+Math.round(i.price*100)*i.quantity,0)/100;}

export function newRequestId(crypto=globalThis.crypto){if(typeof crypto.randomUUID==='function')return crypto.randomUUID();const b=crypto.getRandomValues(new Uint8Array(16));b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;const h=[...b].map(n=>n.toString(16).padStart(2,'0')).join('');return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);}
