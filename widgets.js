function actualizarReloj() {
  const ahora = new Date();
  const horas = String(ahora.getHours()).padStart(2, '0');
  const minutos = String(ahora.getMinutes()).padStart(2, '0');
  const segundos = String(ahora.getSeconds()).padStart(2, '0');
  const elemento = document.getElementById('reloj-display');
  if (elemento) elemento.textContent = `${horas}:${minutos}:${segundos}`;
}

async function obtenerClima() {
  const input = document.getElementById('ciudad-input');
  const resultadoElemento = document.getElementById('clima-resultado');
  const ciudad = (input?.value || '').trim();

  if (!ciudad) {
    alert('Por favor ingresa una ciudad');
    return;
  }

  resultadoElemento.innerHTML = '<p>Cargando...</p>';

  try {
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(ciudad)}&count=1&language=es&format=json`);
    const geoDatos = await geoRes.json();

    if (!geoDatos.results || geoDatos.results.length === 0) {
      resultadoElemento.innerHTML = '<p style="color:#ff9f9f;">❌ Ciudad no encontrada</p>';
      return;
    }

    const { latitude, longitude, name, country } = geoDatos.results[0];
    const climaRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m&timezone=auto`);
    const datosClima = await climaRes.json();
    const clima = datosClima.current;

    let icono = '🌤️';
    if (clima.weather_code === 0) icono = '☀️';
    else if ([1,2].includes(clima.weather_code)) icono = '🌤️';
    else if (clima.weather_code === 3) icono = '☁️';
    else if ([45,48].includes(clima.weather_code)) icono = '🌫️';
    else if (clima.weather_code >= 50 && clima.weather_code <= 67) icono = '🌧️';
    else if (clima.weather_code >= 80 && clima.weather_code <= 82) icono = '⛈️';
    else if (clima.weather_code >= 85) icono = '❄️';

    resultadoElemento.innerHTML = `
      <div class="widget-box">
        <div style="font-size:3rem; text-align:center;">${icono}</div>
        <p style="font-size:2rem; font-weight:800; text-align:center;">${clima.temperature_2m}°C</p>
        <p style="text-align:center; color:#b9c6de; margin-bottom:.7rem;">${name}, ${country || ''}</p>
        <p>Humedad: ${clima.relative_humidity_2m}%</p>
        <p>Viento: ${Number(clima.wind_speed_10m).toFixed(1)} km/h</p>
      </div>`;
  } catch (error) {
    console.error(error);
    resultadoElemento.innerHTML = '<p style="color:#ff9f9f;">❌ Error al obtener el clima</p>';
  }
}

async function convertirMoneda() {
  const monto = Number(document.getElementById('monto').value);
  const monedaOrigen = document.getElementById('moneda-origen').value;
  const resultadoElemento = document.getElementById('resultado-moneda');

  if (!monto || monto <= 0) {
    alert('Por favor ingresa un monto válido');
    return;
  }

  resultadoElemento.innerHTML = '<p>Cargando tasas de cambio...</p>';

  try {
    const res = await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(monedaOrigen)}`);
    const datos = await res.json();
    const tasas = datos.rates || {};
    const monedas = ['USD', 'EUR', 'GBP', 'MXN', 'ARS', 'CLP', 'JPY', 'CNY'];

    let html = `<div class="widget-box"><h3 style="margin-bottom:.8rem;">💱 ${monto} ${monedaOrigen} equivale a:</h3>`;
    monedas.forEach(moneda => {
      if (tasas[moneda]) {
        html += `<p><strong>${moneda}:</strong> ${(monto * tasas[moneda]).toFixed(2)}</p>`;
      }
    });
    html += '</div>';
    resultadoElemento.innerHTML = html;
  } catch (error) {
    console.error(error);
    resultadoElemento.innerHTML = '<p style="color:#ff9f9f;">❌ Error al obtener tasas</p>';
  }
}

async function obtenerCita() {
  const textoElemento = document.getElementById('cita-texto');
  const autorElemento = document.getElementById('cita-autor');
  if (!textoElemento || !autorElemento) return;
  textoElemento.textContent = 'Cargando...';
  try {
    const res = await fetch('https://api.adviceslip.com/advice', { cache: 'no-store' });
    const datos = await res.json();
    textoElemento.textContent = datos.slip?.advice ? `"${datos.slip.advice}"` : '❌ Error al cargar la cita';
    autorElemento.textContent = datos.slip?.advice ? '— Consejo del día' : '';
  } catch (error) {
    console.error(error);
    textoElemento.textContent = '❌ Error al cargar la cita';
    autorElemento.textContent = '';
  }
}

async function cargarImagenes() {
  const gridElemento = document.getElementById('imagenes-grid');
  if (!gridElemento) return;
  gridElemento.innerHTML = '<p>Cargando imágenes...</p>';
  try {
    const peticiones = Array.from({ length: 6 }, () => fetch('https://dog.ceo/api/breeds/image/random').then(r => r.json()));
    const respuestas = await Promise.all(peticiones);
    gridElemento.innerHTML = '';
    respuestas.forEach(dato => {
      if (dato.status === 'success') {
        const img = document.createElement('img');
        img.src = dato.message;
        img.alt = 'Imagen aleatoria de perro';
        img.loading = 'lazy';
        gridElemento.appendChild(img);
      }
    });
  } catch (error) {
    console.error(error);
    gridElemento.innerHTML = '<p style="color:#ff9f9f;">❌ Error al cargar imágenes</p>';
  }
}

async function obtenerChiste() {
  const chisteElemento = document.getElementById('chiste-texto');
  if (!chisteElemento) return;
  chisteElemento.textContent = 'Cargando...';
  try {
    const res = await fetch('https://api.chucknorris.io/jokes/random');
    const datos = await res.json();
    chisteElemento.textContent = datos.value || '❌ Error al cargar el chiste';
  } catch (error) {
    console.error(error);
    chisteElemento.textContent = '❌ Error al cargar el chiste';
  }
}

function initWidgetsPage() {
  actualizarReloj();
  setInterval(actualizarReloj, 1000);
  obtenerCita();
  cargarImagenes();
  obtenerChiste();
}

function calcularNota() {
  const notaBach = parseFloat(document.getElementById('nota_bach').value) || 0;
  const lengua = parseFloat(document.getElementById('lengua').value) || 0;
  const valencia = parseFloat(document.getElementById('valencia').value) || 0;
  const idioma = parseFloat(document.getElementById('idioma').value) || 0;
  const historia = parseFloat(document.getElementById('historia').value) || 0;
  const modalidad = parseFloat(document.getElementById('modalidad').value) || 0;
  const esp1 = parseFloat(document.getElementById('especifica1').value) || 0;
  const esp2 = parseFloat(document.getElementById('especifica2').value) || 0;

  const notas = [notaBach, lengua, valencia, idioma, historia, modalidad, esp1, esp2];
  for (let nota of notas) {
    if (nota < 0 || nota > 10) {
      document.getElementById('mensaje').className = 'error-box';
      document.getElementById('mensaje').innerHTML = '⚠️ Las notas deben estar entre 0 y 10';
      document.getElementById('resultado').classList.add('visible');
      return;
    }
  }

  const mediaFase = (lengua + valencia + idioma + historia + modalidad) / 5;
  const aportacionBach = notaBach * 0.6;
  const aportacionFase = mediaFase * 0.4;
  const notaBase = aportacionBach + aportacionFase;
  const puntosEsp1 = esp1 >= 5 ? esp1 * 0.2 : 0;
  const puntosEsp2 = esp2 >= 5 ? esp2 * 0.2 : 0;
  const puntosExtra = puntosEsp1 + puntosEsp2;
  const notaAdmision = notaBase + puntosExtra;

  document.getElementById('nota_final').textContent = notaAdmision.toFixed(3);
  document.getElementById('res_bach').textContent = aportacionBach.toFixed(2);
  document.getElementById('res_fase').textContent = aportacionFase.toFixed(2);
  document.getElementById('res_base').textContent = notaBase.toFixed(3);
  document.getElementById('res_extra').textContent = '+' + puntosExtra.toFixed(2);

  let emoji, msg;
  if (notaAdmision >= 13) {
    emoji = '🏆';
    msg = '¡Excelente! Puedes acceder a casi cualquier carrera.';
  } else if (notaAdmision >= 11) {
    emoji = '🌟';
    msg = '¡Muy bien! Tienes acceso a carreras de nota alta.';
  } else if (notaAdmision >= 9) {
    emoji = '👍';
    msg = 'Buena nota. Muchas opciones disponibles.';
  } else if (notaAdmision >= 7) {
    emoji = '📚';
    msg = 'Nota media. Consulta las notas de corte de tus opciones.';
  } else {
    emoji = '💪';
    msg = 'Sigue trabajando. Revisa carreras con nota de corte baja.';
  }

  document.getElementById('mensaje').className = 'info-box';
  document.getElementById('mensaje').innerHTML = `${emoji} ${msg}`;
  document.getElementById('resultado').classList.add('visible');
}
