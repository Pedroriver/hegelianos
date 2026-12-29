// ====== El origen de la familia, la propiedad privada y el Estado — resumen ======
// Buscador, modo oscuro, tamaño de letra, progreso y código separado.

(function () {
  "use strict";

  // ---------- Barra de progreso y botón volver arriba ----------
  var barraProgreso = document.getElementById("barraProgreso");
  var volverArriba = document.getElementById("volverArriba");

  function alDesplazar() {
    var alto = document.documentElement.scrollHeight - window.innerHeight;
    var avance = alto > 0 ? (window.scrollY / alto) * 100 : 0;
    barraProgreso.style.width = avance + "%";
    volverArriba.hidden = window.scrollY <= 600;
  }
  window.addEventListener("scroll", alDesplazar, { passive: true });
  window.addEventListener("resize", alDesplazar);
  alDesplazar();

  volverArriba.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // ---------- Menú Temas: se cierra al elegir ----------
  var menuTemas = document.getElementById("menuTemas");
  menuTemas.querySelectorAll("a").forEach(function (enlace) {
    enlace.addEventListener("click", function () { menuTemas.removeAttribute("open"); });
  });
  document.addEventListener("click", function (e) {
    if (menuTemas.open && !menuTemas.contains(e.target)) menuTemas.removeAttribute("open");
  });

  // ---------- Modo oscuro ----------
  var botonTema = document.getElementById("modoOscuro");
  function temaActual() {
    var puesto = document.documentElement.getAttribute("data-tema");
    if (puesto) return puesto;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "oscuro" : "claro";
  }
  function pintarBotonTema() {
    botonTema.textContent = temaActual() === "oscuro" ? "☀" : "☾";
  }
  botonTema.addEventListener("click", function () {
    document.documentElement.setAttribute("data-tema", temaActual() === "oscuro" ? "claro" : "oscuro");
    pintarBotonTema();
  });
  pintarBotonTema();

  // ---------- Tamaño de letra A- / A+ ----------
  var tamanos = [0.95, 1.05, 1.125, 1.25, 1.4];
  var indiceTamano = 2;
  function aplicarTamano() {
    document.documentElement.style.setProperty("--tamano", tamanos[indiceTamano] + "rem");
  }
  document.getElementById("letraMenos").addEventListener("click", function () {
    if (indiceTamano > 0) { indiceTamano--; aplicarTamano(); }
  });
  document.getElementById("letraMas").addEventListener("click", function () {
    if (indiceTamano < tamanos.length - 1) { indiceTamano++; aplicarTamano(); }
  });

  // ---------- Copiar texto ----------
  function copiar(texto, aviso) {
    function listo() {
      aviso.textContent = "¡Copiado!";
      setTimeout(function () { aviso.textContent = ""; }, 2200);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(listo, function () { copiaManual(); });
    } else {
      copiaManual();
    }
    function copiaManual() {
      var area = document.createElement("textarea");
      area.value = texto;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try { document.execCommand("copy"); listo(); } catch (e) { aviso.textContent = "No se pudo copiar"; }
      area.remove();
    }
  }
  document.getElementById("copiarIdea").addEventListener("click", function () {
    copiar(document.getElementById("textoIdea").textContent.trim(),
           document.getElementById("avisoIdea"));
  });
  document.querySelectorAll("[data-copiar-cita]").forEach(function (boton) {
    boton.addEventListener("click", function () {
      var cita = boton.parentElement.querySelector("blockquote");
      copiar(cita.textContent.trim(), boton.nextElementSibling);
    });
  });

  // ---------- Buscador con resaltado y conteo ----------
  var contenido = document.getElementById("contenido");
  var campo = document.getElementById("campoBuscar");
  var conteo = document.getElementById("conteo");
  var botonAnterior = document.getElementById("anterior");
  var botonSiguiente = document.getElementById("siguiente");
  var botonLimpiar = document.getElementById("limpiar");
  var marcas = [];
  var marcaActual = -1;

  function quitarMarcas() {
    contenido.querySelectorAll("mark").forEach(function (m) {
      m.replaceWith(document.createTextNode(m.textContent));
    });
    contenido.normalize();
    marcas = [];
    marcaActual = -1;
  }
  function mostrarConteo() {
    if (!marcas.length) {
      conteo.textContent = campo.value.trim() ? "Sin resultados" : "";
    } else {
      conteo.textContent = (marcaActual + 1) + " de " + marcas.length;
    }
    var hay = marcas.length > 0;
    botonAnterior.hidden = !hay;
    botonSiguiente.hidden = !hay;
    botonLimpiar.hidden = !campo.value.trim();
  }
  function irAMarca(indice) {
    if (!marcas.length) return;
    marcaActual = (indice + marcas.length) % marcas.length;
    marcas.forEach(function (m, i) { m.classList.toggle("activo", i === marcaActual); });
    marcas[marcaActual].scrollIntoView({ behavior: "smooth", block: "center" });
    mostrarConteo();
  }
  function buscar() {
    quitarMarcas();
    var palabra = campo.value.trim();
    if (palabra.length < 2) { mostrarConteo(); return; }
    var buscada = palabra.toLowerCase();
    var caminante = document.createTreeWalker(contenido, NodeFilter.SHOW_TEXT, {
      acceptNode: function (nodo) {
        if (!nodo.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        if (nodo.parentElement.closest("button, .aviso")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodos = [];
    while (caminante.nextNode()) nodos.push(caminante.currentNode);
    nodos.forEach(function (nodo) {
      var texto = nodo.nodeValue;
      var minusculas = texto.toLowerCase();
      var desde = 0;
      var pos = minusculas.indexOf(buscada, desde);
      if (pos === -1) return;
      var fragmento = document.createDocumentFragment();
      while (pos !== -1) {
        fragmento.appendChild(document.createTextNode(texto.slice(desde, pos)));
        var marca = document.createElement("mark");
        marca.textContent = texto.slice(pos, pos + palabra.length);
        fragmento.appendChild(marca);
        marcas.push(marca);
        desde = pos + palabra.length;
        pos = minusculas.indexOf(buscada, desde);
      }
      fragmento.appendChild(document.createTextNode(texto.slice(desde)));
      nodo.replaceWith(fragmento);
    });
    if (marcas.length) { irAMarca(0); } else { mostrarConteo(); }
  }
  document.getElementById("formBuscar").addEventListener("submit", function (e) {
    e.preventDefault();
    buscar();
  });
  campo.addEventListener("input", function () {
    if (!campo.value.trim()) { quitarMarcas(); mostrarConteo(); }
  });
  botonSiguiente.addEventListener("click", function () { irAMarca(marcaActual + 1); });
  botonAnterior.addEventListener("click", function () { irAMarca(marcaActual - 1); });
  botonLimpiar.addEventListener("click", function () {
    campo.value = "";
    quitarMarcas();
    mostrarConteo();
    campo.focus();
  });

  // ---------- Pestañas con el código separado ----------
  // El código de cada archivo va guardado en bloques de texto de la página.
  var cierre = "<" + "/script";
  function leerCodigo(id) {
    var bloque = document.getElementById(id);
    if (!bloque) return "";
    return (bloque.value || bloque.textContent).split("<\\/script").join(cierre).split("&" + "lt;script").join("<" + "script").split("&" + "lt;link").join("<" + "link").split("&" + "lt;/textarea").join("<" + "/textarea").trim() + "\n";
  }
  var archivos = {
    "index.html": leerCodigo("codigo-index"),
    "estilo.css": leerCodigo("codigo-estilo"),
    "script.js": leerCodigo("codigo-script")
  };
  var archivoActual = "index.html";
  var visor = document.getElementById("visorCodigo");
  var botonCopiarCodigo = document.getElementById("copiarCodigo");
  var botonDescargarCodigo = document.getElementById("descargarCodigo");
  var avisoCodigo = document.getElementById("avisoCodigo");

  function mostrarArchivo(nombre) {
    archivoActual = nombre;
    visor.textContent = archivos[nombre];
    visor.scrollTop = 0;
    visor.scrollLeft = 0;
    botonCopiarCodigo.textContent = "Copiar " + nombre;
    botonDescargarCodigo.textContent = "Descargar " + nombre;
    document.querySelectorAll(".pestana").forEach(function (p) {
      var activa = p.dataset.archivo === nombre;
      p.classList.toggle("activa", activa);
      p.setAttribute("aria-selected", activa ? "true" : "false");
    });
  }
  document.querySelectorAll(".pestana").forEach(function (p) {
    p.addEventListener("click", function () { mostrarArchivo(p.dataset.archivo); });
  });
  mostrarArchivo("index.html");

  botonCopiarCodigo.addEventListener("click", function () {
    copiar(archivos[archivoActual], avisoCodigo);
  });
  botonDescargarCodigo.addEventListener("click", function () {
    var tipo = archivoActual.endsWith(".css") ? "text/css"
      : archivoActual.endsWith(".js") ? "text/javascript" : "text/html";
    var blob = new Blob([archivos[archivoActual]], { type: tipo + ";charset=utf-8" });
    var enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(blob);
    enlace.download = archivoActual;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(function () { URL.revokeObjectURL(enlace.href); }, 4000);
    avisoCodigo.textContent = "Descargando " + archivoActual;
    setTimeout(function () { avisoCodigo.textContent = ""; }, 2200);
  });
})();
