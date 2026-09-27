// Formulário de contato: abre o app de e-mail do visitante com a mensagem pronta.
const CONTACT_EMAIL = "bereanacupece@gmail.com";

document.getElementById("contactForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const nome = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const cell = document.getElementById("phone").value.trim();
  const assunto = document.getElementById("subject").value.trim();
  const msg = document.getElementById("message").value.trim();

  if (!nome || !msg) {
    Swal.fire({
      icon: "warning",
      title: "Quase lá!",
      text: "Preencha pelo menos seu nome e a mensagem.",
      confirmButtonColor: "#ff4500",
    });
    return;
  }

  const contato = [`Nome: ${nome}`];
  if (email) contato.push(`E-mail: ${email}`);
  if (cell) contato.push(`Celular: ${cell}`);
  const corpo = [msg, "", "---", ...contato].join("\n");

  const titulo = assunto || `Mensagem pelo site - ${nome}`;

  window.location.href =
    `mailto:${CONTACT_EMAIL}` +
    `?subject=${encodeURIComponent(titulo)}` +
    `&body=${encodeURIComponent(corpo)}`;

  Swal.fire({
    icon: "success",
    title: "Abrindo seu e-mail",
    text: `É só enviar a mensagem que já está pronta pra ${CONTACT_EMAIL}.`,
    confirmButtonColor: "#ff4500",
  }).then(() => document.getElementById("contactForm").reset());
});
