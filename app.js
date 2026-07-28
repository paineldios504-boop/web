/* ============================================================
   LOS PEPOS — app.js
   Motor compartido: catálogo, carrito, "base de datos" de
   usuarios/pedidos en localStorage, y utilidades de WhatsApp/Yape.

   IMPORTANTE (léelo también en README.txt):
   localStorage guarda los datos SOLO en el navegador de cada
   visitante. Sirve como demo funcional de principio a fin, pero
   para tener una base de datos real (compartida entre todos los
   clientes y accesible desde el celular del dueño) hace falta un
   backend. Al final de este archivo hay una nota de cómo migrar.
   ============================================================ */

const PEPOS_CONFIG = {
  nombreTienda: "Los Pepos",
  telefono: "51961283742",       // WhatsApp / Yape (formato internacional sin +)
  telefonoVisible: "961 283 742",
  adminPass: "pepos2026"         // clave demo para /admin.html — cámbiala
};

/* ---------------- CATÁLOGO ---------------- */
/* Precios en soles (S/), referenciales al mercado peruano 2026 */
const PRODUCTOS = [
  { id:"cafe-villarica", cat:"cafe", nombre:"Café orgánico Villa Rica", origen:"Pasco · Selva Central",
    desc:"Grano de altura tostado artesanalmente, notas achocolatadas. Bolsa 250 g.",
    precio:28.00, emoji:"☕" },
  { id:"cacao-polvo", cat:"cafe", nombre:"Cacao puro en polvo", origen:"San Martín",
    desc:"Cacao amazónico sin azúcar añadida, ideal para bebidas y repostería. 250 g.",
    precio:18.50, emoji:"🍫" },
  { id:"chocolate-artesanal", cat:"cafe", nombre:"Chocolate artesanal 70%", origen:"Cusco",
    desc:"Tableta de cacao fino de aroma, elaborada en pequeño lote. 100 g.",
    precio:16.00, emoji:"🍫" },
  { id:"maca-polvo", cat:"abarrotes", nombre:"Maca andina en polvo", origen:"Junín · 3800 msnm",
    desc:"Raíz energizante de los Andes, secada al natural. Frasco 250 g.",
    precio:24.00, emoji:"🌾" },
  { id:"quinua", cat:"abarrotes", nombre:"Quinua orgánica", origen:"Puno",
    desc:"Grano andino real, alto en proteína, lista para cocinar. Bolsa 1 kg.",
    precio:15.50, emoji:"🌾" },
  { id:"aji-amarillo", cat:"abarrotes", nombre:"Ají amarillo molido", origen:"Costa central",
    desc:"Base de la cocina peruana, envasado en frío para conservar el sabor. 250 g.",
    precio:10.00, emoji:"🌶️" },
  { id:"sal-maras", cat:"abarrotes", nombre:"Sal rosada de Maras", origen:"Cusco · Valle Sagrado",
    desc:"Sal artesanal cosechada a mano en las salineras incaicas. 500 g.",
    precio:9.50, emoji:"🧂" },
  { id:"chicha-morada", cat:"bebidas", nombre:"Chicha morada instantánea", origen:"Lima",
    desc:"Mezcla lista de maíz morado, piña y especias. Rinde 2 litros.",
    precio:12.00, emoji:"🥤" },
  { id:"pisco-quebranta", cat:"bebidas", nombre:"Pisco puro Quebranta", origen:"Ica",
    desc:"Destilado 100% uva quebranta, sin añejar, aromático. Botella 750 ml.",
    precio:55.00, emoji:"🥃" },
  { id:"chullo-alpaca", cat:"textiles", nombre:"Chullo tejido a mano", origen:"Puno",
    desc:"Gorro andino de lana de alpaca con diseños geométricos tradicionales.",
    precio:65.00, emoji:"🧶" },
  { id:"chalina-alpaca", cat:"textiles", nombre:"Chalina 100% alpaca", origen:"Arequipa",
    desc:"Bufanda tejida en telar, suave y abrigadora, tinte natural.",
    precio:89.00, emoji:"🧣" },
  { id:"llavero-chulucanas", cat:"artesania", nombre:"Llavero de cerámica Chulucanas", origen:"Piura",
    desc:"Pieza torneada y ahumada a mano, técnica ancestral piurana.",
    precio:8.00, emoji:"🏺" },
];

const CATEGORIAS = {
  todos:"Todos", cafe:"Café y cacao", abarrotes:"Abarrotes andinos",
  bebidas:"Bebidas", textiles:"Textiles de alpaca", artesania:"Artesanía"
};

/* ---------------- "BASE DE DATOS" (localStorage) ---------------- */
const DB = {
  _read(key, fallback){ try{ const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }catch(e){ return fallback; } },
  _write(key, val){ localStorage.setItem(key, JSON.stringify(val)); },

  getUsuarios(){ return this._read("pepos_usuarios", []); },
  saveUsuarios(list){ this._write("pepos_usuarios", list); },

  getPedidos(){ return this._read("pepos_pedidos", []); },
  savePedidos(list){ this._write("pepos_pedidos", list); },

  getSesion(){ return this._read("pepos_sesion", null); },
  setSesion(userId){ this._write("pepos_sesion", userId); },
  clearSesion(){ localStorage.removeItem("pepos_sesion"); },

  getCarrito(){ return this._read("pepos_carrito", []); },
  setCarrito(items){ this._write("pepos_carrito", items); },
};

function hashSimple(txt){
  // Hash NO criptográfico — solo para que la contraseña no quede 100% en texto plano en la demo.
  // No usar este esquema en producción real.
  let h = 0;
  for(let i=0;i<txt.length;i++){ h = (h*31 + txt.charCodeAt(i)) >>> 0; }
  return h.toString(16);
}

function usuarioActual(){
  const id = DB.getSesion();
  if(!id) return null;
  return DB.getUsuarios().find(u => u.id === id) || null;
}

function registrarUsuario({nombre, email, telefono, password}){
  const usuarios = DB.getUsuarios();
  if(usuarios.some(u => u.email.toLowerCase() === email.toLowerCase())){
    throw new Error("Ya existe una cuenta registrada con ese correo.");
  }
  const nuevo = {
    id: "u_" + Date.now().toString(36) + Math.random().toString(36).slice(2,6),
    nombre, email, telefono,
    passwordHash: hashSimple(password),
    creado: new Date().toISOString()
  };
  usuarios.push(nuevo);
  DB.saveUsuarios(usuarios);
  DB.setSesion(nuevo.id);
  return nuevo;
}

function iniciarSesion({email, password}){
  const usuarios = DB.getUsuarios();
  const user = usuarios.find(u => u.email.toLowerCase() === email.toLowerCase());
  if(!user || user.passwordHash !== hashSimple(password)){
    throw new Error("Correo o contraseña incorrectos.");
  }
  DB.setSesion(user.id);
  return user;
}

function cerrarSesion(){ DB.clearSesion(); location.href = "index.html"; }

/* ---------------- CARRITO ---------------- */
function agregarAlCarrito(id){
  const producto = PRODUCTOS.find(p => p.id === id);
  if(!producto) return;
  const carrito = DB.getCarrito();
  const existente = carrito.find(i => i.id === id);
  if(existente) existente.qty += 1;
  else carrito.push({ id, qty:1 });
  DB.setCarrito(carrito);
  renderCartBadge();
  if(typeof renderCartDrawer === "function") renderCartDrawer();
  abrirCarrito();
}

function cambiarCantidad(id, delta){
  let carrito = DB.getCarrito();
  const item = carrito.find(i => i.id === id);
  if(!item) return;
  item.qty += delta;
  if(item.qty <= 0) carrito = carrito.filter(i => i.id !== id);
  DB.setCarrito(carrito);
  renderCartBadge();
  if(typeof renderCartDrawer === "function") renderCartDrawer();
}

function totalCarrito(){
  const carrito = DB.getCarrito();
  return carrito.reduce((sum, item) => {
    const p = PRODUCTOS.find(p => p.id === item.id);
    return sum + (p ? p.precio * item.qty : 0);
  }, 0);
}

function renderCartBadge(){
  const el = document.getElementById("cart-count");
  if(!el) return;
  const carrito = DB.getCarrito();
  const count = carrito.reduce((s,i)=>s+i.qty,0);
  el.textContent = count;
  el.style.display = count > 0 ? "flex" : "none";
}

function abrirCarrito(){
  document.getElementById("cart-drawer")?.classList.add("open");
  document.getElementById("cart-overlay")?.classList.add("open");
}
function cerrarCarrito(){
  document.getElementById("cart-drawer")?.classList.remove("open");
  document.getElementById("cart-overlay")?.classList.remove("open");
}

function mensajeWhatsappPedido(){
  const carrito = DB.getCarrito();
  const user = usuarioActual();
  let lineas = carrito.map(item=>{
    const p = PRODUCTOS.find(p=>p.id===item.id);
    return `• ${item.qty} x ${p.nombre} — S/ ${(p.precio*item.qty).toFixed(2)}`;
  });
  let texto = `Hola Los Pepos! 🌿 Quiero hacer este pedido:\n\n${lineas.join("\n")}\n\nTotal: S/ ${totalCarrito().toFixed(2)}`;
  if(user) texto += `\n\nCliente: ${user.nombre} (${user.telefono})`;
  texto += `\n\nPagaré por Yape al ${PEPOS_CONFIG.telefonoVisible}.`;
  return encodeURIComponent(texto);
}

function pedirPorWhatsapp(productoId){
  const p = PRODUCTOS.find(p=>p.id===productoId);
  const texto = encodeURIComponent(`Hola Los Pepos! 🌿 Me interesa: ${p.nombre} (S/ ${p.precio.toFixed(2)}). ¿Está disponible?`);
  window.open(`https://wa.me/${PEPOS_CONFIG.telefono}?text=${texto}`, "_blank");
}

function finalizarPedidoWhatsapp(){
  const carrito = DB.getCarrito();
  if(carrito.length === 0) return;
  const user = usuarioActual();

  // Guarda el pedido en la "base de datos" local
  const pedidos = DB.getPedidos();
  const nuevoPedido = {
    id: "p_" + Date.now().toString(36) + Math.random().toString(36).slice(2,6),
    userId: user ? user.id : null,
    clienteNombre: user ? user.nombre : "Invitado (sin cuenta)",
    items: carrito.map(item=>{
      const p = PRODUCTOS.find(p=>p.id===item.id);
      return { id:p.id, nombre:p.nombre, precio:p.precio, qty:item.qty };
    }),
    total: totalCarrito(),
    estado: "pendiente",       // pendiente -> verificado (cuando se sube/valida el comprobante)
    comprobante: null,
    creado: new Date().toISOString()
  };
  pedidos.push(nuevoPedido);
  DB.savePedidos(pedidos);
  DB.setCarrito([]);
  window.open(`https://wa.me/${PEPOS_CONFIG.telefono}?text=${mensajeWhatsappPedido()}`, "_blank");
  renderCartBadge();
  if(typeof renderCartDrawer === "function") renderCartDrawer();
  cerrarCarrito();

  if(user){
    location.href = "cuenta.html?pedido=" + nuevoPedido.id;
  } else {
    alert("Pedido enviado por WhatsApp ✅\n\nCrea una cuenta gratis para subir tu captura de Yape y hacer seguimiento a tu pedido.");
    location.href = "cuenta.html";
  }
}

/* ---------------- UI compartida (header/menú) ---------------- */
document.addEventListener("DOMContentLoaded", () => {
  renderCartBadge();

  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("main-nav");
  toggle?.addEventListener("click", () => nav.classList.toggle("open"));

  document.getElementById("cart-open")?.addEventListener("click", abrirCarrito);
  document.getElementById("cart-close")?.addEventListener("click", cerrarCarrito);
  document.getElementById("cart-overlay")?.addEventListener("click", cerrarCarrito);

  const userBtn = document.getElementById("user-btn");
  if(userBtn){
    const u = usuarioActual();
    if(u){
      userBtn.textContent = "Mi cuenta";
      userBtn.href = "cuenta.html";
    }
  }
});

/* ============================================================
   ¿CÓMO PASAR A UNA BASE DE DATOS REAL?
   Reemplaza las funciones de DB / registrarUsuario / iniciarSesion /
   finalizarPedidoWhatsapp por llamadas fetch() a tu backend (por
   ejemplo Firebase, Supabase o un servidor Node + MongoDB/Postgres).
   La estructura de datos (usuarios, pedidos, items, comprobante en
   base64) ya está lista para mapearse 1 a 1 a tablas/colecciones.
   ============================================================ */
