const $ = (sel, parent = document) => parent.querySelector(sel);
const $$ = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));

function setYear() {
  const el = document.querySelector("[data-year]");
  if (el) el.textContent = String(new Date().getFullYear());
}

function setupMobileNav() {
  const toggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    nav.dataset.open = open ? "true" : "false";
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  };

  setOpen(false);

  toggle.addEventListener("click", () => {
    setOpen(nav.dataset.open !== "true");
  });

  // Cierra al navegar
  $$(".nav a", nav).forEach((a) => {
    a.addEventListener("click", () => setOpen(false));
  });

  // Cierra al click fuera
  document.addEventListener("click", (e) => {
    const clickedInside = nav.contains(e.target) || toggle.contains(e.target);
    if (!clickedInside) setOpen(false);
  });

  // Cierra con Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
}

function setupPackagePrefill() {
  const select = document.querySelector("#paquete");
  if (!select) return;

  $$("[data-package]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pkg = btn.getAttribute("data-package");
      if (!pkg) return;
      select.value = pkg;
    });
  });
}

function isValidEmail(value) {
  // Regla simple y robusta para UI (no pretende ser RFC-perfect)
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(String(value || "").trim());
}

function setupForm() {
  const form = document.querySelector("[data-form]");
  if (!form) return;

  const status = document.querySelector("[data-form-status]");
  const setStatus = (msg, tone = "muted") => {
    if (!status) return;
    status.textContent = msg;
    status.classList.toggle("ok", tone === "ok");
    status.classList.toggle("warn", tone === "warn");
  };

  const setError = (name, msg) => {
    const el = document.querySelector(`[data-error-for="${name}"]`);
    if (el) el.textContent = msg || "";
  };

  const getField = (name) => form.elements.namedItem(name);

  const validate = () => {
    let ok = true;

    const empresa = getField("empresa")?.value?.trim() || "";
    const nombre = getField("nombre")?.value?.trim() || "";
    const email = getField("email")?.value?.trim() || "";
    const mensaje = getField("mensaje")?.value?.trim() || "";

    setError("empresa", "");
    setError("nombre", "");
    setError("email", "");
    setError("mensaje", "");

    if (empresa.length < 2) {
      setError("empresa", "Escribe el nombre de tu empresa (mínimo 2 caracteres).");
      ok = false;
    }
    if (nombre.length < 2) {
      setError("nombre", "Escribe tu nombre (mínimo 2 caracteres).");
      ok = false;
    }
    if (!isValidEmail(email)) {
      setError("email", "Escribe un email válido.");
      ok = false;
    }
    if (mensaje.length < 20) {
      setError("mensaje", "Cuéntanos un poco más (mínimo 20 caracteres).");
      ok = false;
    }

    return ok;
  };

  // Validación al salir del campo
  ["empresa", "nombre", "email", "mensaje"].forEach((name) => {
    const field = getField(name);
    if (!field) return;
    field.addEventListener("blur", () => {
      validate();
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    setStatus("", "muted");

    if (!validate()) {
      setStatus("Revisa los campos marcados para poder enviar.", "warn");
      return;
    }

    const data = Object.fromEntries(new FormData(form).entries());

    // En una web estática no hay backend; mostramos confirmación y armamos un mailto opcional.
    const subject = encodeURIComponent(`Solicitud Game Jam — ${data.empresa || "Empresa"}`);
    const body = encodeURIComponent(
      [
        `Empresa: ${data.empresa || ""}`,
        `Nombre: ${data.nombre || ""}`,
        `Email: ${data.email || ""}`,
        `Paquete: ${data.paquete || "Recomendaciones"}`,
        "",
        "Mensaje:",
        String(data.mensaje || ""),
      ].join("\n")
    );

    // Cambia este correo al real cuando lo tengas:
    const to = "contacto@visionarysolutions.com";
    const mailto = `mailto:${to}?subject=${subject}&body=${body}`;

    setStatus("¡Listo! Abriendo tu correo para enviar la solicitud…", "ok");
    window.location.href = mailto;

    // Limpieza ligera
    setTimeout(() => form.reset(), 350);
  });
}

setYear();
setupMobileNav();
setupPackagePrefill();
setupForm();

