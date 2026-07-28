LOS PEPOS — Tienda online de productos peruanos
================================================

ARCHIVOS
--------
index.html    -> Página principal: catálogo, carrito, contacto, WhatsApp y Yape.
cuenta.html   -> Login / registro de clientes + panel "Mis pedidos" con subida de captura de Yape.
admin.html    -> Panel privado para ti (el dueño): ver pedidos, comprobantes y usuarios.
style.css     -> Todo el diseño visual.
app.js        -> Catálogo de productos, carrito, y la "base de datos" del sitio.

CÓMO VERLO
----------
Simplemente abre index.html con doble clic (funciona sin internet ni instalar nada).
Para publicarlo en internet con tu propio dominio, la forma más simple y gratuita es
subir esta carpeta a Netlify, Vercel o GitHub Pages (arrastrar y soltar la carpeta
en netlify.com/drop es lo más rápido).

DATOS DE CONTACTO CONFIGURADOS
-------------------------------
WhatsApp y Yape: 961 283 742
Puedes cambiar el número o el nombre de la tienda editando el bloque PEPOS_CONFIG
al inicio de app.js.

CÓMO FUNCIONA EL "LOGIN" Y LA "BASE DE DATOS"
-----------------------------------------------
Este sitio es 100% HTML/CSS/JS, sin servidor. Para que igual puedas probar el
flujo completo (un cliente se registra, arma su pedido, lo envía por WhatsApp,
sube su captura de Yape, y tú lo ves en el panel admin.html), los datos se
guardan con localStorage, que es una "base de datos" dentro del navegador.

Esto significa:
  ✔ Funciona de inmediato, sin configurar nada ni pagar hosting de base de datos.
  ✔ Sirve perfecto para probar, mostrar a un cliente, o usarlo tú mismo desde una
    sola computadora/celular.
  ✘ Los datos NO se comparten entre dispositivos distintos: si un cliente se
    registra desde su celular, tú no lo verás en tu panel admin.html a menos
    que sea el mismo navegador/dispositivo.
  ✘ Si el cliente borra el caché del navegador, pierde su cuenta y pedidos.

PANEL ADMIN
------------
Abre admin.html y usa la clave: pepos2026
(Puedes cambiarla en app.js, variable PEPOS_CONFIG.adminPass. Recuerda que esto
es solo una traba básica, no seguridad real, porque todo corre en el navegador.)

SI QUIERES UNA BASE DE DATOS REAL (recomendado para vender en serio)
-----------------------------------------------------------------------
Para que los registros, pedidos y comprobantes de TODOS tus clientes lleguen a
un solo lugar que tú puedas ver desde cualquier dispositivo, se necesita un
backend real. Opciones simples y económicas:

  1. Firebase (Google) - Authentication + Firestore + Storage. Es la opción más
     rápida de conectar a este mismo diseño, sin programar un servidor propio.
  2. Supabase - alternativa open-source a Firebase, con base de datos Postgres.
  3. Un servidor propio (Node.js + Express + MongoDB/PostgreSQL).

La estructura de datos que ya usa este sitio (usuarios, pedidos, items,
comprobante en imagen) fue pensada para poder mapearse directo a cualquiera de
esas opciones sin rediseñar nada. Si quieres, puedo ayudarte a conectar el
sitio a Firebase o Supabase para tener la base de datos real funcionando.

PRECIOS
-------
Los precios del catálogo son referenciales al mercado peruano actual (soles).
Puedes editarlos libremente en app.js, dentro de la lista PRODUCTOS.
