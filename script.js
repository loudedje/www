// ============================================================
//  EDITE AQUI: seus dados aparecem automaticamente no site
// ============================================================
const CONFIG = {
  nome: "Loude",
  whatsapp: "5549984245483",           // DDI + DDD + número, só dígitos
  email: "devloude20@gmail.com",
  instagram: "https://instagram.com/seu_usuario",
  github: "https://github.com/loudedje",
  foto: "",                              // ex.: "foto.jpg" (deixe vazio para mostrar a inicial)
};
// ============================================================

const zapLink = (texto) =>
  `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;

// ---------- Idiomas (PT / EN / FR) ----------
// O português vem do próprio HTML: guardamos os textos originais
// para poder voltar a eles depois de trocar para EN ou FR.
const IDIOMAS = ["pt", "en", "fr"];
document.querySelectorAll("[data-i18n]").forEach((el) => {
  TEXTOS.pt[el.dataset.i18n] ??= el.textContent;
});
document.querySelectorAll("[data-i18n-html]").forEach((el) => {
  TEXTOS.pt[el.dataset.i18nHtml] ??= el.innerHTML;
});
document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
  TEXTOS.pt[el.dataset.i18nAria] ??= el.getAttribute("aria-label");
});

let idioma = "pt";
const t = (chave, vars = {}) =>
  (TEXTOS[idioma][chave] ?? TEXTOS.pt[chave] ?? "").replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? "");

function idiomaInicial() {
  const daUrl = new URLSearchParams(location.search).get("lang");
  if (IDIOMAS.includes(daUrl)) return daUrl;
  const salvo = localStorage.getItem("idioma");
  if (IDIOMAS.includes(salvo)) return salvo;
  const doNavegador = (navigator.language || "pt").slice(0, 2).toLowerCase();
  return IDIOMAS.includes(doNavegador) ? doNavegador : "pt";
}

function aplicarIdioma(novo) {
  idioma = novo;
  document.documentElement.lang = { pt: "pt-BR", en: "en", fr: "fr" }[novo];
  document.title = t("meta.title");
  document.querySelector('meta[name="description"]').content = t("meta.desc");
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  document.querySelectorAll("[data-i18n-html]").forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml)));
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
  document.querySelectorAll(".idiomas button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === novo));
  document.querySelectorAll('[data-cfg-href="whatsapp"]').forEach((el) => {
    el.href = zapLink(t("msg.zap", { nome: CONFIG.nome }));
  });
  aplicarTema(janela.dataset.tema, false);
}

document.querySelectorAll(".idiomas button").forEach((b) => {
  b.addEventListener("click", () => {
    localStorage.setItem("idioma", b.dataset.lang);
    aplicarIdioma(b.dataset.lang);
  });
});

// Preenche nome, inicial e links
document.querySelectorAll('[data-cfg="nome"]').forEach((el) => (el.textContent = CONFIG.nome));
document.querySelectorAll('[data-cfg="inicial"]').forEach((el) => (el.textContent = CONFIG.nome.charAt(0)));
document.querySelectorAll("[data-cfg-href]").forEach((el) => {
  const chave = el.dataset.cfgHref;
  if (chave === "whatsapp") {
    el.target = "_blank";
    el.rel = "noopener"; // o href é montado em aplicarIdioma, na língua escolhida
  } else if (chave === "email") {
    el.href = `mailto:${CONFIG.email}`;
  } else {
    el.href = CONFIG[chave];
  }
});
document.getElementById("ano").textContent = new Date().getFullYear();

if (CONFIG.foto) {
  const foto = document.querySelector(".sobre__foto");
  foto.style.backgroundImage = `url("${CONFIG.foto}")`;
  foto.classList.add("tem-foto");
}

// Menu mobile
const menuBtn = document.querySelector(".menu-btn");
const nav = document.getElementById("nav");
menuBtn.addEventListener("click", () => {
  const aberto = nav.classList.toggle("aberto");
  menuBtn.setAttribute("aria-expanded", aberto);
});
nav.addEventListener("click", (e) => {
  if (e.target.closest("a")) {
    nav.classList.remove("aberto");
    menuBtn.setAttribute("aria-expanded", "false");
  }
});

// Prévia interativa do hero (os textos de cada tema estão em i18n.js)
const janela = document.querySelector(".janela");
const botoes = document.querySelectorAll(".previa__tipos button");
const campo = (nome) => janela.querySelector(`[data-p="${nome}"]`);

function aplicarTema(tipo, animar = true) {
  const tema = TEMAS[idioma][tipo];
  janela.dataset.tema = tipo;
  campo("url").textContent = tema.url;
  campo("marca").textContent = tema.marca;
  campo("titulo").textContent = tema.titulo;
  campo("cta").textContent = tema.cta;
  tema.itens.forEach(([nome, valor], i) => {
    campo(`i${i + 1}`).textContent = nome;
    campo(`v${i + 1}`).textContent = valor;
  });
  if (animar) {
    janela.classList.remove("trocando");
    void janela.offsetWidth; // reinicia a animação
    janela.classList.add("trocando");
  }
  botoes.forEach((b) => b.setAttribute("aria-checked", b.dataset.tipo === tipo));
}

botoes.forEach((b) => {
  b.addEventListener("click", () => aplicarTema(b.dataset.tipo));
  b.addEventListener("keydown", (e) => {
    if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
    const lista = [...botoes];
    const i = lista.indexOf(b) + (e.key === "ArrowRight" ? 1 : -1);
    const prox = lista[(i + lista.length) % lista.length];
    prox.focus();
    aplicarTema(prox.dataset.tipo);
  });
});

// Links "quero um site assim" pré-selecionam o serviço no formulário
const form = document.getElementById("form-orcamento");
document.querySelectorAll("[data-servico]").forEach((a) => {
  a.addEventListener("click", () => {
    form.servico.value = a.dataset.servico;
    if (a.dataset.assunto && !form.mensagem.value) form.mensagem.value = t(a.dataset.assunto) + ". ";
  });
});

// Envio do formulário abre o WhatsApp com a mensagem pronta, na língua do site
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const erro = form.querySelector(".form__erro");
  const nome = form.nome.value.trim();
  const msg = form.mensagem.value.trim();
  if (!nome || !msg) {
    erro.hidden = false;
    (!nome ? form.nome : form.mensagem).focus();
    return;
  }
  erro.hidden = true;
  const servico = form.servico.selectedOptions[0].textContent;
  const texto = t("msg.form", { nome: CONFIG.nome, cliente: nome, servico, msg });
  window.open(zapLink(texto), "_blank", "noopener");
});

aplicarIdioma(idiomaInicial());
