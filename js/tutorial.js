// Guia do PZ Full NPC: tema, indice, busca e cenas. Sem JavaScript a pagina continua legivel, so com fotos paradas.
{
  const raiz = document.documentElement;
  const $ = (s, de = document) => de.querySelector(s);
  const $$ = (s, de = document) => [...de.querySelectorAll(s)];
  raiz.classList.add("com-js");

  // ---------- textos do script, no idioma da pagina (<html lang>) ----------
  const T = {
    pt: {
      temas: { auto: "auto", light: "claro", dark: "escuro" },
      parar: "Parar", tocar: "Tocar", pararCena: "Parar a cena: ", tocarCena: "Tocar a cena: ",
      lados: ["para cima", "para cima e à direita", "para a direita", "para baixo e à direita", "para baixo", "para baixo e à esquerda", "para a esquerda", "para cima e à esquerda"],
      empurre: (lado, roda) => "Empurre o mouse " + lado + (roda ? ", na roda “" + roda + "”." : "."),
      aperto: "No aperto. ", quando: "Quando usar. ", voltar: "Voltar uma roda", abrir: "Abrir esta roda",
      roda: (nome) => "Roda de ordens: " + nome + ". Use as setas para girar e Enter para abrir outra roda.",
      soUm: "A quem: só Ebony. Trocar para todos", aTodos: "A quem: todos. Trocar para uma pessoa só", todos: "Todos (3)", trocar: "trocar",
      nada: (t) => "Nada encontrado para “" + t + "”. Tente uma palavra só, como “rádio” ou “preso”.",
      achados: (n, t) => (n === 1 ? "1 assunto" : n + " assuntos") + " para “" + t + "”.", spoiler: " Há resultado dentro do aviso de spoiler.",
    },
    en: {
      temas: { auto: "auto", light: "light", dark: "dark" },
      parar: "Stop", tocar: "Play", pararCena: "Stop the scene: ", tocarCena: "Play the scene: ",
      lados: ["up", "up and to the right", "to the right", "down and to the right", "down", "down and to the left", "to the left", "up and to the left"],
      empurre: (lado, roda) => "Push the mouse " + lado + (roda ? ", on the “" + roda + "” wheel." : "."),
      aperto: "In a tight spot. ", quando: "When to use it. ", voltar: "Go back one wheel", abrir: "Open this wheel",
      roda: (nome) => "Order wheel: " + nome + ". Use the arrow keys to turn it and Enter to open another wheel.",
      soUm: "Who: only Ebony. Switch to everyone", aTodos: "Who: everyone. Switch to one person", todos: "Everyone (3)", trocar: "switch",
      nada: (t) => "Nothing found for “" + t + "”. Try a single word, like “radio” or “prisoner”.",
      achados: (n, t) => (n === 1 ? "1 topic" : n + " topics") + " for “" + t + "”.", spoiler: " There is a match inside the spoiler warning.",
    },
    es: {
      temas: { auto: "auto", light: "claro", dark: "oscuro" },
      parar: "Parar", tocar: "Reproducir", pararCena: "Parar la escena: ", tocarCena: "Reproducir la escena: ",
      lados: ["hacia arriba", "hacia arriba y a la derecha", "hacia la derecha", "hacia abajo y a la derecha", "hacia abajo", "hacia abajo y a la izquierda", "hacia la izquierda", "hacia arriba y a la izquierda"],
      empurre: (lado, roda) => "Mueve el ratón " + lado + (roda ? ", en la rueda “" + roda + "”." : "."),
      aperto: "En un apuro. ", quando: "Cuándo usarla. ", voltar: "Volver una rueda", abrir: "Abrir esta rueda",
      roda: (nome) => "Rueda de órdenes: " + nome + ". Usa las flechas para girar y Enter para abrir otra rueda.",
      soUm: "A quién: solo Ebony. Cambiar a todos", aTodos: "A quién: todos. Cambiar a una sola persona", todos: "Todos (3)", trocar: "cambiar",
      nada: (t) => "No se encontró nada para “" + t + "”. Prueba con una sola palabra, como “radio” o “prisionero”.",
      achados: (n, t) => (n === 1 ? "1 tema" : n + " temas") + " para “" + t + "”.", spoiler: " Hay un resultado dentro del aviso de spoiler.",
    },
  }[["en", "es"].find((l) => raiz.lang.startsWith(l)) || "pt"];

  // ---------- tema: automatico, claro, escuro ----------
  const TEMAS = ["auto", "light", "dark"];
  const original = raiz.getAttribute("data-theme");       // quem hospeda a pagina pode ja ter escolhido um
  const guardado = () => { try { return localStorage.getItem("pzfn-guia-tema"); } catch { return null; } };
  let tema = TEMAS.includes(guardado()) ? guardado() : "auto";
  const pintar = () => {
    if (tema !== "auto") raiz.setAttribute("data-theme", tema);
    else if (original) raiz.setAttribute("data-theme", original);
    else raiz.removeAttribute("data-theme");
    $("#tema-nome").textContent = T.temas[tema];
  };
  $("#tema").addEventListener("click", () => {
    tema = TEMAS[(TEMAS.indexOf(tema) + 1) % TEMAS.length];
    try { localStorage.setItem("pzfn-guia-tema", tema); } catch { /* sem armazenamento, vale so agora */ }
    pintar();
  });
  pintar();

  // ---------- cenas: tocam quando aparecem; com movimento reduzido, so ao clicar ----------
  const reduzido = matchMedia("(prefers-reduced-motion: reduce)");
  // No arquivo unico (tools/tutorial_cenas.py arquivo) a cena vem como video, bem menor que o gif.
  const filmar = (figura, img, falhou) => {
    const [inicio, dados] = figura.dataset.gif.split(",");
    const bytes = Uint8Array.from(atob(dados), (c) => c.charCodeAt(0));
    const video = document.createElement("video");
    video.muted = video.loop = video.playsInline = true;
    video.width = img.getAttribute("width");
    video.height = img.getAttribute("height");
    video.setAttribute("aria-label", img.alt);
    video.poster = img.src;
    video.addEventListener("error", falhou);
    video.src = URL.createObjectURL(new Blob([bytes], { type: inicio.slice(5).split(";")[0] }));
    return video;
  };
  const cenas = $$(".cena[data-gif]").map((figura) => {
    const img = $("img", figura), parado = img.getAttribute("src");
    const filme = figura.dataset.gif.startsWith("data:video/");
    let video = null;
    const falhou = () => { cena.escolha = false; cena.tocar(false); };
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "tocar";
    figura.append(botao);
    const cena = { figura, tocando: false, escolha: null };
    cena.tocar = (sim) => {
      cena.tocando = sim;
      if (!filme) img.src = sim ? figura.dataset.gif : parado;
      else if (sim) {
        video ??= filmar(figura, img, falhou);
        img.replaceWith(video);
        video.play().catch((erro) => { if (erro.name === "NotAllowedError") falhou(); });
      } else if (video) {
        video.pause();
        video.replaceWith(img);
      }
      botao.textContent = sim ? T.parar : T.tocar;
      botao.setAttribute("aria-label", (sim ? T.pararCena : T.tocarCena) + img.alt);
    };
    botao.addEventListener("click", () => { cena.escolha = !cena.tocando; cena.tocar(cena.escolha); });
    cena.tocar(false);
    return cena;
  });
  const porFigura = new Map(cenas.map((c) => [c.figura, c]));
  const olho = new IntersectionObserver((vistas) => {
    for (const v of vistas) {
      const cena = porFigura.get(v.target);
      const deve = v.intersectionRatio >= 0.35 && (cena.escolha ?? !reduzido.matches);
      if (deve !== cena.tocando) cena.tocar(deve);
    }
  }, { threshold: [0, 0.35] });
  cenas.forEach((c) => olho.observe(c.figura));
  reduzido.addEventListener("change", () => { if (reduzido.matches) cenas.forEach((c) => { c.escolha = null; if (c.tocando) c.tocar(false); }); });

  // ---------- roda de ordens ----------
  // Lida da lista #roda-lista, que e o texto de quem nao usa JavaScript. Lugares: 1 em cima, no sentido do relogio, como no jogo.
  {
    const SVG = "http://www.w3.org/2000/svg", FORA = 166, DENTRO = 58, TEXTO = 120, LARGO = 84;
    const desenho = $(".roda-desenho"), texto = $(".roda-texto");
    const niveis = {};
    for (const lista of $$("#roda-lista .fatias")) {
      const fatias = [];
      for (const li of lista.children) fatias[li.dataset.lugar - 1] = {
        nome: $("strong", li).textContent, faz: $(".faz", li).textContent, aperto: $(".aperto", li).textContent, ir: li.dataset.ir, grupo: li.dataset.grupo };
      niveis[lista.dataset.nivel] = { nome: lista.dataset.nome, fatias };
    }
    const novo = (tag, atributos, pai) => {
      const el = document.createElementNS(SVG, tag);
      for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, v);
      pai.append(el);
      return el;
    };
    const ponto = (graus, raio) => [Math.sin(graus * Math.PI / 180) * raio, -Math.cos(graus * Math.PI / 180) * raio].map((n) => n.toFixed(1)).join(" ");
    const escrever = (pai, frase, x, y) => {
      const linhas = [];
      for (const palavra of frase.split(" ")) {
        const fim = linhas.length - 1;
        if (fim >= 0 && (linhas[fim] + " " + palavra).length <= 10) linhas[fim] += " " + palavra; else linhas.push(palavra);
      }
      linhas.forEach((linha, i) => {
        const t = novo("text", { x, y: y + (i - (linhas.length - 1) / 2) * 17 }, pai);
        t.textContent = linha;
        // Sem a letra estreita no aparelho, aperta a palavra comprida para caber na fatia.
        if (t.getComputedTextLength() > LARGO) { t.setAttribute("textLength", LARGO); t.setAttribute("lengthAdjust", "spacingAndGlyphs"); }
      });
    };
    let nivel = "main", lugar = 0, sozinha = false;
    const vale = (i) => { const f = niveis[nivel].fatias[i]; return f && !(sozinha && f.grupo) ? f : null; };
    const primeira = () => { let i = 0; while (!vale(i)) i++; return i; };       // o lugar de cima pode estar vazio
    const botao = (pai, rotulo, aoEscolher) => {
      const g = novo("g", { role: "button", "aria-label": rotulo }, pai);
      g.addEventListener("click", aoEscolher);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); aoEscolher(); } });
      return g;
    };
    const contar = () => {
      const f = vale(lugar);
      texto.replaceChildren();
      const por = (tag, conteudo) => { const el = document.createElement(tag); el.append(...conteudo); texto.append(el); return el; };
      const forte = (t) => { const el = document.createElement("strong"); el.textContent = t; return el; };
      por("h5", [f.nome]);
      por("p", [T.empurre(T.lados[lugar], nivel === "main" ? "" : niveis[nivel].nome)]);
      por("p", [f.faz]);
      por("p", [forte(nivel === "main" || nivel === "more" ? T.aperto : T.quando), f.aperto]);
      if (f.ir) {
        const b = por("button", [f.ir === "main" || (nivel !== "main" && nivel !== "more" && f.ir === "more") ? T.voltar : T.abrir]);
        b.type = "button";
        b.className = "botao";
        b.addEventListener("click", () => entrar(f.ir));
      }
    };
    const marcar = (foco) => {
      $$(".ordem", desenho).forEach((g) => {
        const sim = Number(g.dataset.i) === lugar;
        g.classList.toggle("escolhida", sim);
        g.setAttribute("tabindex", sim ? "0" : "-1");
        g.setAttribute("aria-pressed", String(sim));
        if (sim && foco) g.focus();
      });
      contar();
    };
    const entrar = (outro) => { nivel = outro; lugar = primeira(); montar(); marcar(true); };
    const montar = () => {
      desenho.replaceChildren();
      const svg = novo("svg", { viewBox: "-170 -170 340 340", role: "group", "aria-label": T.roda(niveis[nivel].nome) }, desenho);
      for (let i = 0; i < 8; i++) {
        const a = i * 45 - 22.5, b = a + 45, f = vale(i);
        const d = `M${ponto(a, FORA)} A${FORA} ${FORA} 0 0 1 ${ponto(b, FORA)} L${ponto(b, DENTRO)} A${DENTRO} ${DENTRO} 0 0 0 ${ponto(a, DENTRO)} Z`;
        if (!f) { novo("path", { d, class: "vazia" }, svg); continue; }
        const g = botao(svg, f.nome + ", " + T.lados[i], () => { if (f.ir && lugar === i) entrar(f.ir); else { lugar = i; marcar(true); } });
        g.classList.add("ordem");
        g.dataset.i = i;
        novo("path", { d, class: "fatia" }, g);
        const [x, y] = ponto(i * 45, TEXTO).split(" ").map(Number);
        escrever(g, f.nome, x, y);
      }
      const meio = botao(svg, sozinha ? T.soUm : T.aTodos, () => {
        sozinha = !sozinha;
        if (!vale(lugar)) lugar = primeira();
        montar();
        contar();
        $(".meio-botao", desenho).focus();
      });
      meio.classList.add("meio-botao");
      meio.setAttribute("tabindex", "0");
      novo("circle", { r: DENTRO - 6, class: "fatia meio" }, meio);
      novo("text", { x: 0, y: -9 }, meio).textContent = sozinha ? "Ebony" : T.todos;
      novo("text", { x: 0, y: 11, class: "menor" }, meio).textContent = T.trocar;
      marcar(false);
    };
    desenho.addEventListener("keydown", (e) => {
      const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (passo) {
        e.preventDefault();
        do lugar = (lugar + passo + 8) % 8; while (!vale(lugar));
        marcar(true);
      } else if (e.key === "Escape" && nivel !== "main") entrar("main");
    });
    desenho.hidden = false;
    montar();
  }

  // ---------- indice ----------
  const indice = $("#indice"), abre = $("#abre-indice");
  const mostrar = (sim) => {
    // O indice comeca embaixo da barra: ela precisa estar presa no alto.
    const falta = $("#barra").getBoundingClientRect().top;
    if (sim && falta > 0) scrollBy({ top: falta, behavior: "instant" });
    indice.classList.toggle("mostra", sim); abre.setAttribute("aria-expanded", String(sim));
  };
  abre.addEventListener("click", () => mostrar(!indice.classList.contains("mostra")));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && indice.classList.contains("mostra")) { mostrar(false); abre.focus(); }
  });
  const elos = new Map($$("a", indice).map((a) => [a.getAttribute("href").slice(1), a]));
  indice.addEventListener("click", (e) => { if (e.target.closest("a")) mostrar(false); });
  const alvos = $$(".parte, .mec");
  let atual = null;
  const seguir = () => {
    const linha = $("#barra").getBoundingClientRect().bottom + 40;
    let achado = null;
    for (const alvo of alvos) if (!alvo.hidden && alvo.getBoundingClientRect().top <= linha) achado = alvo.id;
    if (achado === atual) return;
    atual = achado;
    for (const [id, a] of elos) if (id === atual) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    const topo = atual && elos.get(atual).closest("#indice > ul > li");
    $$("#indice > ul > li").forEach((li) => li.classList.toggle("aberta", li === topo));
  };
  // Trocar de idioma mantem o assunto que se estava lendo.
  for (const ligacao of $$("#idioma a")) ligacao.addEventListener("click", () => { ligacao.hash = atual || ""; });
  let pedido = 0;
  addEventListener("scroll", () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; seguir(); }); }, { passive: true });
  seguir();

  // ---------- busca ----------
  const simples = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const artigos = $$(".mec").map((el) => {
    const segredo = $(".spoiler > div", el);
    const texto = el.textContent + " " + el.dataset.busca;
    return { el, texto: simples(segredo ? texto.replace(segredo.textContent, " ") : texto), segredo: segredo ? simples(segredo.textContent) : "" };
  });
  const campo = $("#busca"), resultado = $("#resultado");
  const buscar = () => {
    const termos = simples(campo.value).split(/\s+/).filter(Boolean);
    let n = 0, escondido = false;
    for (const a of artigos) {
      const aberto = termos.every((t) => a.texto.includes(t));
      const secreto = !aberto && a.segredo !== "" && termos.every((t) => a.texto.includes(t) || a.segredo.includes(t));
      a.el.hidden = !(aberto || secreto);
      elos.get(a.el.id).parentElement.hidden = a.el.hidden;
      if (!a.el.hidden) n++;
      escondido ||= secreto;
    }
    for (const parte of $$(".parte")) {
      parte.hidden = $$(".mec", parte).every((m) => m.hidden);
      elos.get(parte.id).parentElement.hidden = parte.hidden;
    }
    indice.classList.toggle("buscando", termos.length > 0);
    resultado.textContent = termos.length === 0 ? ""
      : n === 0 ? T.nada(campo.value.trim())
      : T.achados(n, campo.value.trim()) + (escondido ? T.spoiler : "");
    seguir();
  };
  campo.addEventListener("input", () => {
    buscar();
    const topo = $(".folha").getBoundingClientRect().top + scrollY - $("#barra").offsetHeight;
    if (scrollY > topo) scrollTo({ top: topo, behavior: "instant" });
  });
  // Um elo para algo que a busca escondeu limpa a busca antes de ir.
  document.addEventListener("click", (e) => {
    const elo = e.target.closest('a[href^="#"]');
    const alvo = elo && document.getElementById(elo.getAttribute("href").slice(1));
    if (alvo && alvo.closest("[hidden]")) { campo.value = ""; buscar(); }
  });
  if (campo.value) buscar();       // o navegador pode devolver o texto ao voltar para a pagina
}
