// Formulario "Sumarse a colaborar" - planilla modelo con validaciones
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
  var GOOGLE_FORM_URL = 'https://forms.gle/577K2gADqrzdQmFE6';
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

  todos.addEventListener('change', function () {
    actualizarTodos();
  });

  contenedorProyectos.addEventListener('change', function (e) {
    if (e.target && e.target.matches('input[data-proyecto]') && e.target.checked) {
      // si el usuario marca uno individual, no forzamos "todos"
    }
  });

  ideas.addEventListener('input', actualizarContador);
  nombre.addEventListener('input', function () { limpiarError(nombre); });
  nombre.addEventListener('blur', function () {
    if (!normalizar(nombre.value)) mostrarError(nombre, 'El nombre y apellido es obligatorio.');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validar()) {
      var primero = form.querySelector('.campo-error');
      if (primero) primero.focus();
      return;
    }

    // Registro real: redirigir al formulario oficial de Google Forms
    setEstado('¡Gracias! Tus datos fueron validados. Te redirigimos al formulario oficial de Google para completar el envío del registro.', 'ok');
    btnEnviar.disabled = true;
    window.open(GOOGLE_FORM_URL, '_blank', 'noopener,noreferrer');
    setTimeout(function () { btnEnviar.disabled = false; }, 1500);
  });

  actualizarContador();
  cargarProyectos();
})();
