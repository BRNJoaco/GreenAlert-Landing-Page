const enlacesMenu = document.querySelectorAll(".encabezado-menu a");
const listaReportes = document.querySelector("#lista-reportes");
const filtroResiduo = document.querySelector("#filtro-residuo");

const reportes = [
    { tipo: "Plásticos y PET", estado: "proceso", direccion: "Av. San Marcos, Gonzales", cuando: "Justo ahora", latitud: -12.0560, longitud: -77.0840 },
    { tipo: "Foco infeccioso", estado: "critico", direccion: "Jr. Los Cedros, San Isidro", cuando: "Hace 12 min", latitud: -12.0930, longitud: -77.0300 },
    { tipo: "Escombros", estado: "proceso", direccion: "Av. Salaverry, Jesús María", cuando: "Hace 1 h", latitud: -12.0780, longitud: -77.0450 },
    { tipo: "Orgánicos", estado: "atendido", direccion: "Parque Kennedy, Miraflores", cuando: "Ayer", latitud: -12.1200, longitud: -77.0310 },
    { tipo: "Plásticos y PET", estado: "critico", direccion: "Av. Javier Prado Este", cuando: "Hace 25 min", latitud: -12.1010, longitud: -77.0120 },
    { tipo: "Orgánicos", estado: "proceso", direccion: "Av. Arequipa, Lince", cuando: "Hace 3 h", latitud: -12.0870, longitud: -77.0520 },
    { tipo: "Escombros", estado: "atendido", direccion: "Av. Grau, Barranco", cuando: "Hace 2 días", latitud: -12.1400, longitud: -77.0230 },
    { tipo: "Plásticos y PET", estado: "atendido", direccion: "Malecón, Magdalena", cuando: "Hace 3 días", latitud: -12.1050, longitud: -77.0600 },
    { tipo: "Foco infeccioso", estado: "proceso", direccion: "Av. Wilson, Cercado de Lima", cuando: "Hace 5 h", latitud: -12.0690, longitud: -77.0230 }
];

const nombresEstado = {
    critico: "Crítico",
    proceso: "En proceso",
    atendido: "Atendido"
};

const mapa = L.map("mapa-leaflet").setView([-12.0977, -77.0365], 12);
const capaMarcadores = L.layerGroup().addTo(mapa);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors"
}).addTo(mapa);

// Desplaza la página con animación suave hasta la sección indicada por el enlace del menú.
function desplazarHastaSeccion(evento, enlace) {
    evento.preventDefault();
    const seccionDestino = document.querySelector(enlace.getAttribute("href"));
    seccionDestino.scrollIntoView({ behavior: "smooth" });
}

// Crea el icono circular del marcador; su color depende del estado del reporte.
function crearIconoMarcador(estado) {
    return L.divIcon({
        className: "",
        html: "<span class=\"mapa-marcador mapa-marcador-" + estado + "\"></span>",
        iconSize: [18, 18],
        iconAnchor: [9, 9]
    });
}

// Devuelve los reportes que coinciden con el tipo de residuo elegido en el filtro.
function filtrarReportes() {
    const tipoElegido = filtroResiduo.value;

    if (tipoElegido === "todos") {
        return reportes;
    }

    return reportes.filter((reporte) => reporte.tipo === tipoElegido);
}

// Cuenta los reportes visibles de cada estado y muestra el total en su contador.
function actualizarContadores(reportesVisibles) {
    const estados = ["critico", "proceso", "atendido"];

    estados.forEach((estado) => {
        const cantidad = reportesVisibles.filter((reporte) => reporte.estado === estado).length;
        document.querySelector("#contador-" + estado).textContent = cantidad;
    });
}

// Borra los marcadores anteriores y dibuja uno por cada reporte visible.
function dibujarMarcadores(reportesVisibles) {
    capaMarcadores.clearLayers();

    reportesVisibles.forEach((reporte) => {
        L.marker([reporte.latitud, reporte.longitud], { icon: crearIconoMarcador(reporte.estado) })
            .bindPopup("<b>" + reporte.tipo + "</b><br>" + reporte.direccion)
            .addTo(capaMarcadores);
    });
}

// Construye la tarjeta de un reporte; al hacer clic, el mapa se acerca a su ubicación.
function crearTarjetaReporte(reporte) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "mapa-reporte mapa-reporte-" + reporte.estado;

    const titulo = document.createElement("h3");
    titulo.textContent = reporte.tipo;

    const detalle = document.createElement("p");
    detalle.textContent = reporte.direccion + " · " + reporte.cuando;

    const estado = document.createElement("span");
    estado.className = "mapa-reporte-estado";
    estado.textContent = nombresEstado[reporte.estado];

    tarjeta.append(titulo, detalle, estado);

    tarjeta.addEventListener("click", () => {
        mapa.flyTo([reporte.latitud, reporte.longitud], 15);
        document.querySelector("#mapa-leaflet").scrollIntoView({ behavior: "smooth", block: "center" });
    });

    return tarjeta;
}

// Vacía la lista y agrega una tarjeta por cada reporte visible; si no hay ninguno, muestra un aviso.
function dibujarTarjetas(reportesVisibles) {
    listaReportes.innerHTML = "";

    if (reportesVisibles.length === 0) {
        const aviso = document.createElement("p");
        aviso.className = "mapa-reportes-vacio";
        aviso.textContent = "No hay reportes para este tipo de residuo.";
        listaReportes.appendChild(aviso);
        return;
    }

    reportesVisibles.forEach((reporte) => {
        listaReportes.appendChild(crearTarjetaReporte(reporte));
    });
}

// Función principal: aplica el filtro y actualiza contadores, marcadores y tarjetas.
function mostrarReportes() {
    const reportesVisibles = filtrarReportes();

    actualizarContadores(reportesVisibles);
    dibujarMarcadores(reportesVisibles);
    dibujarTarjetas(reportesVisibles);
}

enlacesMenu.forEach((enlace) => {
    enlace.addEventListener("click", (evento) => {
        desplazarHastaSeccion(evento, enlace);
    });
});

filtroResiduo.addEventListener("change", mostrarReportes);

mostrarReportes();
