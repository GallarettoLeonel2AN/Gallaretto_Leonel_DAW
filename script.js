var botonClima = document.getElementById('btnClima');
var inputCiudad = document.getElementById('ciudad');
var elementoEstado = document.getElementById('estado');
var contenedorClima = document.getElementById('contenedorClima');

botonClima.addEventListener('click', function () {
  consultarClima();
});

async function consultarClima() {
  contenedorClima.innerHTML = '';
  elementoEstado.textContent = 'Consultando...';
  var ciudadIngresada = inputCiudad.value.trim();

  if (ciudadIngresada === '') {
    elementoEstado.textContent = 'Ingresá una ciudad para consultar.';
    return;
  }

  try {
    
    var respuestaGeocodificacion = await fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(ciudadIngresada) + '&count=1');

    if (!respuestaGeocodificacion.ok) {
      elementoEstado.textContent = 'Error en geocodificación: ' + respuestaGeocodificacion.statusText;
      return;
    }

    var datosGeocodificacion = await respuestaGeocodificacion.json();

    if (!datosGeocodificacion.results || datosGeocodificacion.results.length === 0) {
      elementoEstado.textContent = 'Ciudad no encontrada';
      return;
    }

    var ciudadEncontrada = datosGeocodificacion.results[0];
    var latitud = ciudadEncontrada.latitude;
    var longitud = ciudadEncontrada.longitude;
    var nombreCiudad = ciudadEncontrada.name;

    
    var respuestaClima = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + latitud + '&longitude=' + longitud + '&current_weather=true');

    if (!respuestaClima.ok) {
      elementoEstado.textContent = 'Error al obtener clima: ' + respuestaClima.statusText;
      return;
    }

    var datosClima = await respuestaClima.json();
    var climaActual = datosClima.current_weather;

    if (!climaActual) {
      elementoEstado.textContent = 'No se encontró información del clima para esta ubicación.';
      return;
    }

    elementoEstado.textContent = '';
    var tarjeta = document.createElement('div');
    tarjeta.className = 'card-clima';

    var titulo = document.createElement('h2');
    titulo.textContent = 'Clima en ' + nombreCiudad;
    tarjeta.appendChild(titulo);

    var temperatura = document.createElement('p');
    temperatura.textContent = 'Temperatura: ' + climaActual.temperature + ' °C';
    tarjeta.appendChild(temperatura);

    var viento = document.createElement('p');
    viento.textContent = 'Velocidad del viento: ' + climaActual.windspeed + ' km/h';
    tarjeta.appendChild(viento);

    var codigo = document.createElement('p');
    codigo.textContent = 'Código de clima: ' + climaActual.weathercode;
    tarjeta.appendChild(codigo);

    contenedorClima.appendChild(tarjeta);
  } catch (error) {
    elementoEstado.textContent = 'Error de red: ' + error.message;
  }
}
