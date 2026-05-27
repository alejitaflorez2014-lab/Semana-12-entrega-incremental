/*
  AgroDatos El Progreso
  Semana 12 - Proyecto base

  Estado inicial:
  El sistema ya tiene datos almacenados y una tabla que los muestra.

  Mejora incremental:
  Crear un panel de análisis que calcule indicadores, permita filtrar datos,
  genere resúmenes e interprete la información.
*/

// =====================================================
// 1. DATOS ALMACENADOS
// =====================================================

const registros = [
  { producto: "Café campesino", categoria: "Agricultura", productor: "Familia Gómez", vereda: "El Progreso", cantidad: 25, precioUnitario: 18000 },
  { producto: "Miel artesanal", categoria: "Alimentos", productor: "Asociación Dulce Campo", vereda: "La Esperanza", cantidad: 18, precioUnitario: 22000 },
  { producto: "Canasto tejido", categoria: "Artesanías", productor: "Doña Marta", vereda: "Monte Verde", cantidad: 10, precioUnitario: 35000 },
  { producto: "Panela natural", categoria: "Alimentos", productor: "Trapiche San José", vereda: "El Progreso", cantidad: 40, precioUnitario: 8000 },
  { producto: "Plántulas de tomate", categoria: "Agricultura", productor: "Vivero La Huerta", vereda: "La Esperanza", cantidad: 120, precioUnitario: 2500 },
  { producto: "Servicio de riego", categoria: "Servicios", productor: "Jóvenes Tech Rural", vereda: "El Progreso", cantidad: 6, precioUnitario: 45000 },
  { producto: "Arequipe casero", categoria: "Alimentos", productor: "Familia Ríos", vereda: "Monte Verde", cantidad: 30, precioUnitario: 12000 },
  { producto: "Abono orgánico", categoria: "Agricultura", productor: "EcoFinca El Roble", vereda: "El Progreso", cantidad: 55, precioUnitario: 9000 },
  { producto: "Bordado artesanal", categoria: "Artesanías", productor: "Colectivo Manos Unidas", vereda: "La Esperanza", cantidad: 14, precioUnitario: 28000 },
  { producto: "Asesoría digital", categoria: "Servicios", productor: "Semillero TIC", vereda: "Monte Verde", cantidad: 8, precioUnitario: 50000 },
  { producto: "Queso campesino", categoria: "Alimentos", productor: "Finca La Pradera", vereda: "El Progreso", cantidad: 22, precioUnitario: 16000 },
  { producto: "Semillas de maíz", categoria: "Agricultura", productor: "Banco de Semillas Local", vereda: "Monte Verde", cantidad: 75, precioUnitario: 4200 }
];

// =====================================================
// 2. CONEXIÓN INICIAL CON HTML
// =====================================================

const tablaDatos = document.querySelector("#tablaDatos");
const busqueda = document.querySelector("#busqueda");
const filtroCategoria = document.querySelector("#filtroCategoria");
const filtroVereda = document.querySelector("#filtroVereda");
const btnRestablecer = document.querySelector("#btnRestablecer");

const estadoFiltros = document.querySelector("#estadoFiltros");

const kpiRegistros = document.querySelector("#kpiRegistros");
const kpiUnidades = document.querySelector("#kpiUnidades");
const kpiValor = document.querySelector("#kpiValor");
const kpiPromedio = document.querySelector("#kpiPromedio");
const kpiCategoria = document.querySelector("#kpiCategoria");
const kpiVereda = document.querySelector("#kpiVereda");

const insightPrincipal = document.querySelector("#insightPrincipal");
const listaCategorias = document.querySelector("#listaCategorias");

// =====================================================
// 3. EVENTOS Y ARRANQUE
// =====================================================

busqueda.addEventListener("input", actualizarPanel);
filtroCategoria.addEventListener("change", actualizarPanel);
filtroVereda.addEventListener("change", actualizarPanel);

btnRestablecer.addEventListener("click", function () {
  busqueda.value = "";
  filtroCategoria.value = "todas";
  filtroVereda.value = "todas";
  actualizarPanel();
});

iniciarAplicacion();

// =====================================================
// 4. FLUJO PRINCIPAL
// =====================================================

function iniciarAplicacion() {
  cargarOpcionesDeFiltros();
  actualizarPanel();
}

function actualizarPanel() {
  const datosFiltrados = obtenerDatosFiltrados();
  const metricas = calcularMetricas(datosFiltrados);

  actualizarEstadoFiltros(datosFiltrados.length);
  mostrarKpis(metricas);
  mostrarInsight(metricas);
  mostrarValorPorCategoria(datosFiltrados, metricas.valorTotal);
  mostrarTabla(datosFiltrados);
}

// =====================================================
// 5. FILTROS
// =====================================================

function cargarOpcionesDeFiltros() {
  const categorias = obtenerValoresUnicos("categoria");
  const veredas = obtenerValoresUnicos("vereda");

  filtroCategoria.innerHTML = '<option value="todas">Todas</option>';
  filtroVereda.innerHTML = '<option value="todas">Todas</option>';

  categorias.forEach(function (categoria) {
    const opcion = document.createElement("option");
    opcion.value = categoria;
    opcion.textContent = categoria;
    filtroCategoria.appendChild(opcion);
  });

  veredas.forEach(function (vereda) {
    const opcion = document.createElement("option");
    opcion.value = vereda;
    opcion.textContent = vereda;
    filtroVereda.appendChild(opcion);
  });
}

function obtenerValoresUnicos(campo) {
  const valores = registros.map(function (registro) {
    return registro[campo];
  });

  const unicos = new Set(valores);

  return Array.from(unicos).sort();
}

function obtenerDatosFiltrados() {
  const texto = normalizarTexto(busqueda.value);
  const categoriaSeleccionada = filtroCategoria.value;
  const veredaSeleccionada = filtroVereda.value;

  return registros.filter(function (registro) {
    const textoRegistro = normalizarTexto(
      `${registro.producto} ${registro.productor} ${registro.vereda}`
    );

    const coincideTexto = textoRegistro.includes(texto);

    const coincideCategoria =
      categoriaSeleccionada === "todas" ||
      registro.categoria === categoriaSeleccionada;

    const coincideVereda =
      veredaSeleccionada === "todas" ||
      registro.vereda === veredaSeleccionada;

    return coincideTexto && coincideCategoria && coincideVereda;
  });
}

function normalizarTexto(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

// =====================================================
// 6. MÉTRICAS
// =====================================================

function calcularMetricas(datos) {
  const totalRegistros = datos.length;

  const totalUnidades = datos.reduce(function (acumulado, registro) {
    return acumulado + registro.cantidad;
  }, 0);

  const valorTotal = datos.reduce(function (acumulado, registro) {
    return acumulado + calcularValorRegistro(registro);
  }, 0);

  const precioPromedio =
    totalRegistros === 0
      ? 0
      : datos.reduce(function (acumulado, registro) {
          return acumulado + registro.precioUnitario;
        }, 0) / totalRegistros;

  const categoriaLider = obtenerLiderPorCampo(datos, "categoria");
  const veredaLider = obtenerLiderPorCampo(datos, "vereda");

  return {
    totalRegistros,
    totalUnidades,
    valorTotal,
    precioPromedio,
    categoriaLider,
    veredaLider
  };
}

function obtenerLiderPorCampo(datos, campo) {
  if (datos.length === 0) {
    return null;
  }

  const resumen = {};

  datos.forEach(function (registro) {
    const clave = registro[campo];

    if (!resumen[clave]) {
      resumen[clave] = 0;
    }

    resumen[clave] += calcularValorRegistro(registro);
  });

  let lider = null;

  Object.keys(resumen).forEach(function (clave) {
    if (lider === null || resumen[clave] > lider.valor) {
      lider = {
        nombre: clave,
        valor: resumen[clave]
      };
    }
  });

  return lider;
}

// =====================================================
// 7. PRESENTACIÓN
// =====================================================

function mostrarKpis(metricas) {
  kpiRegistros.textContent = metricas.totalRegistros;
  kpiUnidades.textContent = metricas.totalUnidades;
  kpiValor.textContent = formatearMoneda(metricas.valorTotal);
  kpiPromedio.textContent = formatearMoneda(metricas.precioPromedio);

  kpiCategoria.textContent = metricas.categoriaLider
    ? metricas.categoriaLider.nombre
    : "Sin datos";

  kpiVereda.textContent = metricas.veredaLider
    ? metricas.veredaLider.nombre
    : "Sin datos";
}

function actualizarEstadoFiltros(cantidad) {
  const partes = [];

  if (busqueda.value.trim() !== "") {
    partes.push(`búsqueda: "${busqueda.value.trim()}"`);
  }

  if (filtroCategoria.value !== "todas") {
    partes.push(`categoría: ${filtroCategoria.value}`);
  }

  if (filtroVereda.value !== "todas") {
    partes.push(`vereda: ${filtroVereda.value}`);
  }

  if (partes.length === 0) {
    estadoFiltros.textContent = `Mostrando todos los registros (${cantidad}).`;
  } else {
    estadoFiltros.textContent = `Mostrando ${cantidad} registro(s) con ${partes.join(", ")}.`;
  }
}

function mostrarInsight(metricas) {
  if (metricas.totalRegistros === 0) {
    insightPrincipal.textContent =
      "No hay registros para analizar con los filtros actuales. Restablezca los filtros o pruebe otra búsqueda.";
    return;
  }

  const categoria = metricas.categoriaLider
    ? metricas.categoriaLider.nombre
    : "sin categoría";

  const vereda = metricas.veredaLider
    ? metricas.veredaLider.nombre
    : "sin vereda";

  insightPrincipal.textContent =
    `Se analizaron ${metricas.totalRegistros} registro(s). ` +
    `La categoría con mayor valor estimado es ${categoria} ` +
    `y la vereda con mayor aporte es ${vereda}.`;
}

function mostrarValorPorCategoria(datos, valorTotalGeneral) {
  listaCategorias.innerHTML = "";

  if (datos.length === 0) {
    listaCategorias.innerHTML = "<p>No hay categorías para mostrar.</p>";
    return;
  }

  const resumen = agruparPorCategoria(datos);

  resumen.forEach(function (item) {
    const porcentaje =
      valorTotalGeneral === 0 ? 0 : (item.valor / valorTotalGeneral) * 100;

    const elemento = document.createElement("div");
    elemento.className = "item-analisis";

    elemento.innerHTML = `
      <div class="item-analisis__fila">
        <span>${item.categoria}</span>
        <span>${formatearMoneda(item.valor)}</span>
      </div>
      <div class="barra" aria-hidden="true">
        <span class="barra__relleno" style="width: ${porcentaje}%"></span>
      </div>
    `;

    listaCategorias.appendChild(elemento);
  });
}

function agruparPorCategoria(datos) {
  const resumen = {};

  datos.forEach(function (registro) {
    if (!resumen[registro.categoria]) {
      resumen[registro.categoria] = {
        categoria: registro.categoria,
        valor: 0
      };
    }

    resumen[registro.categoria].valor += calcularValorRegistro(registro);
  });

  return Object.values(resumen).sort(function (a, b) {
    return b.valor - a.valor;
  });
}

function mostrarTabla(datos) {
  tablaDatos.innerHTML = "";

  if (datos.length === 0) {
    tablaDatos.innerHTML = `
      <tr>
        <td colspan="7">No hay registros que coincidan con los filtros aplicados.</td>
      </tr>
    `;
    return;
  }

  datos.forEach(function (registro) {
    const fila = document.createElement("tr");

    fila.innerHTML = `
      <td>${registro.producto}</td>
      <td>${registro.categoria}</td>
      <td>${registro.productor}</td>
      <td>${registro.vereda}</td>
      <td>${registro.cantidad}</td>
      <td>${formatearMoneda(registro.precioUnitario)}</td>
      <td>${formatearMoneda(calcularValorRegistro(registro))}</td>
    `;

    tablaDatos.appendChild(fila);
  });
}

function calcularValorRegistro(registro) {
  return registro.cantidad * registro.precioUnitario;
}

function formatearMoneda(valor) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
  }).format(valor);
}
