/* SkinDesk · Inicio de sesión (login.html)
   Vista previa: el formulario solo valida en el navegador.
   No guarda ni envía el correo ni la contraseña a ningún lado. */
(function(){
  var form = document.getElementById('login-form');
  if (!form) return;
  var email = document.getElementById('email');
  var pass = document.getElementById('password');
  var msg = document.getElementById('login-msg');
  var ver = form.querySelector('.ver');

  ver.addEventListener('click', function(){
    var mostrar = pass.type === 'password';
    pass.type = mostrar ? 'text' : 'password';
    ver.textContent = mostrar ? 'Ocultar' : 'Mostrar';
    ver.setAttribute('aria-pressed', mostrar ? 'true' : 'false');
  });

  function aviso(texto, tipo){
    msg.textContent = texto;
    msg.className = 'login-msg ' + (tipo || '');
  }

  [email, pass].forEach(function(campo){
    campo.addEventListener('input', function(){ campo.removeAttribute('aria-invalid'); aviso(''); });
  });

  form.addEventListener('submit', function(e){
    e.preventDefault();
    var correoOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    email.setAttribute('aria-invalid', correoOk ? 'false' : 'true');
    pass.setAttribute('aria-invalid', pass.value ? 'false' : 'true');
    if (!correoOk){ aviso('Escribe un correo electrónico válido.', 'error'); email.focus(); return; }
    if (!pass.value){ aviso('Escribe tu contraseña.', 'error'); pass.focus(); return; }
    aviso('Vista previa: aquí se conectará el acceso a tu cuenta de SkinDesk.', 'ok');
  });
})();
