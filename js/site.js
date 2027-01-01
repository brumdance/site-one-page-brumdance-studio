/* Funcionamento do site. Não precisa editar: os dados ficam em config.js */
(function () {
  "use strict";
  // Se config.js tiver um erro de digitação, o site continua no ar com os textos e links padrão
  const dados = typeof BRUMDANCE === "undefined" ? null : BRUMDANCE;
  const todos = (seletor) => document.querySelectorAll(seletor);
  const falta = (texto) => !texto || texto.includes("[EDITAR");

  if (dados) {
    /* ---------- WhatsApp ---------- */
    let numero = String(dados.whatsapp).replace(/\D/g, "");
    if (numero.length === 10 || numero.length === 11) numero = "55" + numero; // esqueceu o 55
    const numeroOk = /^55\d{10,11}$/.test(numero);

    todos("[data-whats]").forEach((link) => {
      const danca = link.dataset.whats;
      const texto = dados.mensagem + (danca ? " Tenho interesse em " + danca + "." : "");
      link.href = "https://wa.me/" + (numeroOk ? numero : dados.whatsapp) + "?text=" + encodeURIComponent(texto);
      link.target = "_blank";
      link.rel = "noopener";
      if (!numeroOk) {
        link.addEventListener("click", (evento) => {
          evento.preventDefault();
          avisar("O WhatsApp ainda não foi configurado. Preencha o número no arquivo js/config.js.");
        });
      }
    });

    /* ---------- Endereço, CEP, horário e telefone escritos na página ---------- */
    const visiveis = {
      endereco: dados.endereco,
      cep: dados.cep,
      funcionamento: dados.funcionamento,
      whatsapp: numeroOk
        ? numero.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3")
        : dados.whatsapp
    };
    todos("[data-info]").forEach((el) => {
      const valor = visiveis[el.dataset.info];
      if (valor) el.textContent = (el.dataset.antes || "") + valor;
    });

    /* ---------- Mapa e rota ---------- */
    if (!falta(dados.endereco)) {
      // O número da sala fica fora da busca, para o mapa achar o prédio
      const destino = encodeURIComponent(
        dados.endereco.replace(/,?\s*(sala|sl)\.?\s*\d+/i, "") + ", Cambé - PR" + (falta(dados.cep) ? "" : ", " + dados.cep)
      );
      const mapa = document.querySelector("[data-mapa]");
      mapa.src = "https://www.google.com/maps?q=" + destino + "&z=16&output=embed";
      todos("[data-rota]").forEach((a) => {
        a.href = "https://www.google.com/maps/dir/?api=1&destination=" + destino;
      });
    }

    /* ---------- Dados para o Google (só entra o que já foi preenchido) ---------- */
    const bloco = document.getElementById("dados-google");
    const ficha = JSON.parse(bloco.textContent);
    if (!falta(dados.endereco)) ficha.address.streetAddress = dados.endereco;
    if (!falta(dados.cep)) ficha.address.postalCode = dados.cep;
    if (numeroOk) ficha.telephone = "+" + numero;
    if (dados.funcionamentoGoogle) ficha.openingHours = dados.funcionamentoGoogle;
    if (location.protocol.startsWith("http")) {
      ficha.url = location.origin + location.pathname;
      ficha.image = new URL("img/foto-principal.jpg", ficha.url).href;
    }
    bloco.textContent = JSON.stringify(ficha);
  }

  /* ---------- Destaca na tela o que ainda falta editar ---------- */
  const caminho = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (no) =>
      no.data.includes("[EDITAR") && !no.parentElement.closest("script")
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_SKIP
  });
  const pendentes = [];
  while (caminho.nextNode()) pendentes.push(caminho.currentNode);
  pendentes.forEach((no) => {
    const partes = document.createDocumentFragment();
    no.data.split(/(\[EDITAR[^\]]*\])/).forEach((trecho) => {
      if (trecho.startsWith("[EDITAR")) {
        const marca = document.createElement("mark");
        marca.textContent = trecho;
        partes.append(marca);
      } else if (trecho) partes.append(trecho);
    });
    no.replaceWith(partes);
  });

  /* ---------- Menu no celular ---------- */
  const botao = document.querySelector(".menu-botao");
  const menu = document.getElementById("menu");
  const abrirMenu = (aberto) => {
    botao.setAttribute("aria-expanded", aberto);
    botao.textContent = aberto ? "Fechar" : "Menu";
    menu.classList.toggle("aberto", aberto);
  };
  botao.addEventListener("click", () => abrirMenu(botao.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) abrirMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("aberto")) { abrirMenu(false); botao.focus(); }
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".topo")) abrirMenu(false); });

  /* ---------- Animações leves ao rolar ---------- */
  const animados = todos(".danca, .escola-foto, .passos li, .galeria img");
  if ("IntersectionObserver" in window) {
    const observador = new IntersectionObserver((itens) => {
      itens.forEach((item) => {
        if (!item.isIntersecting) return;
        item.target.classList.add("visto");
        observador.unobserve(item.target);
      });
    }, { threshold: 0.2 });
    animados.forEach((el) => observador.observe(el));
  } else {
    animados.forEach((el) => el.classList.add("visto"));
  }

  /* ---------- Aviso na parte de baixo da tela ---------- */
  let relogio;
  function avisar(texto) {
    const aviso = document.querySelector(".aviso");
    aviso.hidden = false;
    aviso.textContent = texto;
    clearTimeout(relogio);
    relogio = setTimeout(() => { aviso.hidden = true; }, 6000);
  }
})();
