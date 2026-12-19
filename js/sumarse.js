// Formulario "Sumarse a colaborar" - planilla modelo con validaciones y registro local
(function () {
  var form = document.getElementById('form-colaborar');
  if (!form) return;

  var nombre = document.getElementById('nombre');
  var grado = document.getElementById('grado-turno');
  var contacto = document.getElementById('contacto');
  var mensaje = document.getElementById('mensaje');
  var ideas = document.getElementById('ideas');
  var todos = document.getElementById('proyecto-todos');
  var contenedorProyectos = document.getElementById('lista-proyectos');
  var estado = document.getElementById('form-estado');
  var contador = document.getElementById('contador-ideas');
  var btnEnviar = document.getElementById('btn-enviar');

  // Pegar aquí la URL de la Web App de Google Apps Script (termina en /exec)
  var GOOGLE_SHEETS_URL = 'https://script.google.com/macros/s/AKfycbx05DVSWhRFWxGLWDFZ7A5iF59pddbJOtO0lcc4WJXmG3wbNBdrOSbS9SmOQj-uqOg/exec';

  var STORAGE_KEY = 'cooperadora_colaboradores_v1';
  var MAX_IDEAS = 2000;

  function setEstado(msg, tipo) {
    estado.textContent = msg;
    estado.className = 'form-estado ' + (tipo || '');
  }

  function normalizar(v) {
    return (v || '').replace(/\s+/g, ' ').trim();
  }

  function proyectosChecks() {
    return Array.prototype.slice.call(contenedorProyectos.querySelectorAll('input[type="checkbox"][data-proyecto]'));
  }

  function actualizarContador() {
    var len = ideas.value.length;
    contador.textContent = len + ' / ' + MAX_IDEAS + ' caracteres';
    contador.classList.toggle('contador-limite', len >= MAX_IDEAS);
  }

  function actualizarTodos() {
    var checks = proyectosChecks();
    var marcado = todos.checked;
    checks.forEach(function (cb) {
      cb.checked = marcado;
      cb.disabled = marcado;
    });
  }

  function cargarProyectos() {
    fetch('data/proyectos.json')
      .then(function (r) { if (!r.ok) throw new Error('no'); return r.json(); })
      .then(function (data) {
        renderProyectos((data && data.proyectos) || []);
      })
      .catch(function () {
        // Respaldo local si se abre sin servidor
        renderProyectos([
          { id: 'galpon-patio', nombre: 'Acondicionamiento del galpón del patio' },
          { id: 'placita-nivel-inicial', nombre: 'Placita para nivel inicial' }
        ]);
      });
  }

  function renderProyectos(proyectos) {
    contenedorProyectos.innerHTML = '';
    proyectos.forEach(function (p) {
      var id = 'proyecto-' + p.id;
      var label = document.createElement('label');
      label.className = 'check-item';
      label.setAttribute('for', id);
      var input = document.createElement('input');
      input.type = 'checkbox';
      input.id = id;
      input.name = 'proyectos';
      input.value = p.nombre;
      input.setAttribute('data-proyecto', '1');
      var span = document.createElement('span');
      span.textContent = p.nombre;
      label.appendChild(input);
      label.appendChild(span);
      contenedorProyectos.appendChild(label);
    });
    if (todos.checked) actualizarTodos();
  }

  function hayOtroDato() {
    var algunProyecto = proyectosChecks().some(function (cb) { return cb.checked; });
    var cualquiera = todos.checked;
    var tieneIdeas = normalizar(ideas.value).length > 0;
    var tieneGrado = normalizar(grado.value).length > 0;
    var tieneContacto = normalizar(contacto.value).length > 0;
    var tieneMensaje = normalizar(mensaje.value).length > 0;
    return algunProyecto || cualquiera || tieneIdeas || tieneGrado || tieneContacto || tieneMensaje;
  }

  function limpiarError(campo) {
    campo.classList.remove('campo-error');
    var err = document.getElementById(campo.id + '-error');
    if (err) err.textContent = '';
  }

  function mostrarError(campo, msg) {
    campo.classList.add('campo-error');
    var err = document.getElementById(campo.id + '-error');
    if (err) err.textContent = msg;
  }

  function validar() {
    var ok = true;
    limpiarError(nombre);
    setEstado('', '');

    var nombreVal = normalizar(nombre.value);
    if (!nombreVal) {
      mostrarError(nombre, 'El nombre y apellido es obligatorio.');
      ok = false;
    } else if (nombreVal.length < 4) {
      mostrarError(nombre, 'Por favor, ingresá tu nombre y apellido completo.');
      ok = false;
    }

    if (ideas.value.length > MAX_IDEAS) {
      mostrarError(ideas, 'El texto de ideas/propuestas no puede superar los 2000 caracteres.');
      ok = false;
    } else {
      limpiarError(ideas);
    }

    if (nombreVal && !hayOtroDato()) {
      setEstado('Además de tu nombre, por favor seleccioná un proyecto o completá algún otro dato (grado y turno, contacto, propuesta o en qué te gustaría colaborar). Así podemos registrar tu interés correctamente.', 'error');
      ok = false;
    }

    return ok;
  }

  function leerRegistros() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var data = raw ? JSON.parse(raw) : [];
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function guardarRegistros(registros) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(registros));
  }

  function csvEscape(value) {
    var s = String(value == null ? '' : value);
    if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function descargarCSV(registros) {
    var headers = ['fecha_hora', 'nombre_apellido', 'grado_turno_nino', 'telefono_o_correo', 'proyectos_seleccionados', 'cualquiera_todos', 'ideas_propuestas_otros', 'texto_colaboracion'];
    var lines = [headers.join(',')];
    registros.forEach(function (r) {
      lines.push(headers.map(function (h) { return csvEscape(r[h]); }).join(','));
    });
    var bom = '\uFEFF';
    var blob = new Blob([bom + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'registro-colaboradores.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function obtenerRegistro() {
    var seleccionados = proyectosChecks().filter(function (cb) { return cb.checked; }).map(function (cb) { return cb.value; });
    return {
      fecha_hora: new Date().toLocaleString('es-AR'),
      nombre_apellido: normalizar(nombre.value),
      grado_turno_nino: normalizar(grado.value),
      telefono_o_correo: normalizar(contacto.value),
      proyectos_seleccionados: seleccionados.join(' | '),
      cualquiera_todos: todos.checked ? 'Sí' : 'No',
      ideas_propuestas_otros: normalizar(ideas.value),
      texto_colaboracion: normalizar(mensaje.value)
    };
  }

  function actualizarDescarga() {
    var link = document.getElementById('descargar-registros');
    if (!link) return;
    var registros = leerRegistros();
    link.textContent = 'Descargar planilla de colaboradores (CSV) - ' + registros.length + ' registro(s)';
  }

  function urlConfigurada() {
    return GOOGLE_SHEETS_URL && GOOGLE_SHEETS_URL.indexOf('PEGAR_AQUI') === -1 && GOOGLE_SHEETS_URL.indexOf('https://') === 0;
  }

  function enviarAGoogleSheets(registro) {
    if (!urlConfigurada()) {
      return Promise.resolve({ omitido: true });
    }
    return fetch(GOOGLE_SHEETS_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(registro)
    }).then(function () {
      return { enviado: true };
    }).catch(function () {
      return { enviado: false };
    });
  }

  todos.addEventListener('change', function () {
    actualizarTodos();
  });

  contenedorProyectos.addEventListener('change', function () { /* reservado */ });

  ideas.addEventListener('input', actualizarContador);
  nombre.addEventListener('input', function () { limpiarError(nombre); });
  nombre.addEventListener('blur', function () {
    if (!normalizar(nombre.value)) mostrarError(nombre, 'El nombre y apellido es obligatorio.');
  });

  var btnDescargar = document.getElementById('descargar-registros');
  if (btnDescargar) {
    btnDescargar.addEventListener('click', function (e) {
      e.preventDefault();
      var registros = leerRegistros();
      if (!registros.length) {
        setEstado('Todavía no hay registros guardados en este navegador.', 'error');
        return;
      }
      descargarCSV(registros);
      setEstado('Se descargó la planilla con ' + registros.length + ' registro(s). Guardala en la carpeta "Colaboradores" del proyecto.', 'ok');
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validar()) {
      var primero = form.querySelector('.campo-error');
      if (primero) primero.focus();
      return;
    }

    var registro = obtenerRegistro();
    var registros = leerRegistros();
    registros.push(registro);
    guardarRegistros(registros);
    actualizarDescarga();

    btnEnviar.disabled = true;
    setEstado('Enviando registro...', '');

    enviarAGoogleSheets(registro).then(function (resultado) {
      if (resultado.omitido) {
        setEstado('¡Gracias, ' + registro.nombre_apellido + '! Tu registro fue guardado en esta planilla (en este navegador). Para enviarlo automáticamente a Google Sheets, falta configurar la URL del script en js/sumarse.js.', 'ok');
      } else {
        setEstado('¡Gracias, ' + registro.nombre_apellido + '! Tu registro fue enviado. También quedó guardada una copia en este navegador.', 'ok');
      }
      form.reset();
      actualizarContador();
      actualizarTodos();
      btnEnviar.disabled = false;
    });
  });

  actualizarContador();
  cargarProyectos();
  actualizarDescarga();
})();

