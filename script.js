(() => {
  'use strict';

  /* ---------- Dados ---------- */
  const GABARITO = 'ABCDABACBD';
  const LETRAS = ['A', 'B', 'C', 'D'];
  const PERGUNTAS = [
    { q: 'O que é História?', o: ['O estudo do passado da humanidade', 'O estudo dos animais', 'O estudo dos planetas', 'O estudo das plantas'] },
    { q: 'Como são chamados os primeiros seres humanos que viviam mudando de lugar em busca de alimentos?', o: ['Sedentários', 'Nômades', 'Agricultores', 'Comerciantes'] },
    { q: 'Qual foi uma das primeiras atividades desenvolvidas pelos seres humanos para conseguir alimentos?', o: ['Indústria', 'Comércio', 'Caça e coleta', 'Construção de máquinas'] },
    { q: 'Qual povo construiu as famosas pirâmides do Egito?', o: ['Gregos', 'Romanos', 'Fenícios', 'Egípcios'] },
    { q: 'Qual rio foi muito importante para o desenvolvimento da civilização egípcia?', o: ['Rio Nilo', 'Rio Amazonas', 'Rio Tietê', 'Rio Sena'] },
    { q: 'Quem eram os povos indígenas que habitavam o Brasil antes da chegada dos portugueses?', o: ['Apenas os portugueses', 'Diversos povos indígenas', 'Apenas os espanhóis', 'Apenas os africanos'] },
    { q: 'Em que ano os portugueses chegaram ao território que hoje chamamos de Brasil?', o: ['1500', '1822', '1889', '1808'] },
    { q: 'Qual foi uma das principais atividades econômicas do Brasil durante o período colonial?', o: ['Produção de automóveis', 'Produção de computadores', 'Produção de açúcar', 'Produção de aviões'] },
    { q: 'Em que ano aconteceu a Independência do Brasil?', o: ['1500', '1822', '1889', '1922'] },
    { q: 'Qual documento é muito utilizado pelos historiadores para estudar o passado?', o: ['Somente filmes de ficção', 'Apenas jogos eletrônicos', 'Somente desenhos animados', 'Cartas e documentos antigos'] }
  ];
  // Verificação automática: 10 perguntas, 4 alternativas cada, gabarito com 10 letras válidas
  console.assert(PERGUNTAS.length === 10 && GABARITO.length === 10 &&
    PERGUNTAS.every(p => p.o.length === 4) && [...GABARITO].every(l => LETRAS.includes(l)),
    'Dados do quiz inconsistentes');

  const ESCALAS = [100, 115, 130, 150, 175, 200];
  const PADRAO = { contraste: false, escala: 0, espaco: false, auto: false, vel: 1 };
  const $ = id => document.getElementById(id);

  /* ---------- Configurações ---------- */
  let cfg = { ...PADRAO };
  try { Object.assign(cfg, JSON.parse(localStorage.getItem('quiz-a11y') || '{}')); } catch (e) { /* ignora */ }
  cfg.escala = Math.min(Math.max(parseInt(cfg.escala, 10) || 0, 0), ESCALAS.length - 1);
  cfg.vel = [0.7, 1, 1.3].includes(Number(cfg.vel)) ? Number(cfg.vel) : 1;

  function salvar() { try { localStorage.setItem('quiz-a11y', JSON.stringify(cfg)); } catch (e) { /* ignora */ } }
  function aviso(msg) { $('aviso-config').textContent = msg; }

  function setSwitch(id, ligado) {
    const b = $(id);
    b.setAttribute('aria-checked', String(ligado));
    b.querySelector('.estado').textContent = ligado ? 'Ligado' : 'Desligado';
  }

  function aplicar() {
    document.body.classList.toggle('hc', cfg.contraste);
    document.body.classList.toggle('espaco', cfg.espaco);
    document.documentElement.style.fontSize = ESCALAS[cfg.escala] + '%';
    setSwitch('sw-contraste', cfg.contraste);
    setSwitch('sw-espaco', cfg.espaco);
    setSwitch('sw-auto', cfg.auto);
    $('vel').value = String(cfg.vel);
    salvar();
  }

  $('fonte-mais').addEventListener('click', () => {
    if (cfg.escala < ESCALAS.length - 1) cfg.escala++;
    aplicar();
    aviso(cfg.escala === ESCALAS.length - 1 ? 'Tamanho máximo: ' + ESCALAS[cfg.escala] + '%.' : 'Fonte em ' + ESCALAS[cfg.escala] + '%.');
  });
  $('fonte-menos').addEventListener('click', () => {
    if (cfg.escala > 0) cfg.escala--;
    aplicar();
    aviso(cfg.escala === 0 ? 'Tamanho padrão: 100%.' : 'Fonte em ' + ESCALAS[cfg.escala] + '%.');
  });
  $('sw-contraste').addEventListener('click', () => { cfg.contraste = !cfg.contraste; aplicar(); aviso('Alto contraste ' + (cfg.contraste ? 'ligado.' : 'desligado.')); });
  $('sw-espaco').addEventListener('click', () => { cfg.espaco = !cfg.espaco; aplicar(); aviso('Espaço entre linhas ' + (cfg.espaco ? 'aumentado.' : 'normal.')); });
  $('sw-auto').addEventListener('click', () => { cfg.auto = !cfg.auto; aplicar(); aviso('Leitura automática ' + (cfg.auto ? 'ligada.' : 'desligada.')); });
  $('vel').addEventListener('change', e => { cfg.vel = Number(e.target.value); aplicar(); aviso('Velocidade da voz alterada.'); });
  $('restaurar').addEventListener('click', () => { cfg = { ...PADRAO }; aplicar(); aviso('Configurações restauradas para o padrão.'); });

  /* ---------- Leitura por voz (SpeechSynthesis) ---------- */
  const synth = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window ? window.speechSynthesis : null;
  let voz = null;
  let timer = null;

  function escolherVoz() {
    if (!synth) return;
    const todas = synth.getVoices();
    let lista = todas.filter(v => /^pt[-_]BR$/i.test(v.lang));
    if (!lista.length) lista = todas.filter(v => /^pt/i.test(v.lang));
    const nota = v => (/natural|neural|online/i.test(v.name) ? 3 : 0) + (/google/i.test(v.name) ? 2 : 0) +
      (/microsoft|francisca|antonio|thalita/i.test(v.name) ? 2 : 0) + (/luciana|felipe|maria/i.test(v.name) ? 1 : 0) +
      (/^pt[-_]BR$/i.test(v.lang) ? 5 : 0);
    voz = lista.sort((a, b) => nota(b) - nota(a))[0] || null;
  }
  if (synth) {
    escolherVoz();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', escolherVoz);
  }

  function pararVoz(mostrar) {
    clearTimeout(timer);
    if (synth) synth.cancel();
    if (mostrar) $('estado-voz').textContent = 'Leitura parada.';
  }

  function falar(texto, rotulo) {
    if (!synth) return;
    pararVoz(false);
    timer = setTimeout(() => {
      const u = new SpeechSynthesisUtterance(texto);
      u.lang = 'pt-BR';
      if (voz) u.voice = voz;
      u.rate = cfg.vel;
      u.onstart = () => { $('estado-voz').textContent = rotulo || 'Lendo…'; };
      u.onend = () => { $('estado-voz').textContent = ''; };
      u.onerror = () => { $('estado-voz').textContent = ''; };
      synth.speak(u);
    }, 80);
  }

  function textoPergunta() {
    const p = PERGUNTAS[atual];
    return 'Pergunta ' + (atual + 1) + ' de ' + PERGUNTAS.length + '. ' + p.q + ' ' +
      p.o.map((t, i) => 'Alternativa ' + LETRAS[i] + ': ' + t + '.').join(' ');
  }
  function lerPergunta() { falar(textoPergunta(), 'Lendo a pergunta…'); }

  if (!synth) {
    ['btn-ouvir', 'btn-repetir', 'btn-parar'].forEach(id => { $(id).disabled = true; });
    $('estado-voz').textContent = 'Seu navegador não tem leitura por voz. Use um leitor de tela ou outro navegador.';
  }
  $('btn-ouvir').addEventListener('click', lerPergunta);
  $('btn-repetir').addEventListener('click', lerPergunta);
  $('btn-parar').addEventListener('click', () => pararVoz(true));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') pararVoz(true); });
  window.addEventListener('pagehide', () => pararVoz(false));

  /* ---------- Quiz ---------- */
  let atual = 0, acertos = 0, respondida = false;

  function mostrar(tela) {
    ['tela-inicio', 'tela-quiz', 'tela-final'].forEach(id => { $(id).hidden = id !== tela; });
  }

  function iniciar() {
    atual = 0; acertos = 0;
    mostrar('tela-quiz');
    mostrarPergunta();
  }

  function mostrarPergunta() {
    pararVoz(false);
    $('estado-voz').textContent = '';
    respondida = false;
    const p = PERGUNTAS[atual];
    $('progresso').textContent = 'Pergunta ' + (atual + 1) + ' de ' + PERGUNTAS.length;
    $('barra').value = atual + 1;
    $('pergunta').textContent = p.q;
    $('feedback').innerHTML = '';
    $('btn-proxima').hidden = true;
    $('btn-proxima').textContent = atual === PERGUNTAS.length - 1 ? 'Ver resultado' : 'Próxima pergunta';

    const ul = $('alternativas');
    ul.innerHTML = '';
    p.o.forEach((texto, i) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'alt';
      b.dataset.i = i;
      b.innerHTML = '<span class="letra"></span><span class="corpo"><span class="txt"></span><span class="marca"></span></span>';
      b.querySelector('.letra').textContent = LETRAS[i] + ')';
      b.querySelector('.txt').textContent = texto;
      b.addEventListener('click', () => responder(i));
      li.appendChild(b);
      ul.appendChild(li);
    });

    $('pergunta').focus();
    if (cfg.auto) lerPergunta();
  }

  function responder(i) {
    if (respondida) return;
    respondida = true;
    pararVoz(false);
    const certa = LETRAS.indexOf(GABARITO[atual]);
    const botoes = document.querySelectorAll('#alternativas .alt');
    botoes.forEach((b, k) => {
      b.classList.add('travada');
      b.setAttribute('aria-disabled', 'true');
      if (k === certa) {
        b.classList.add('certa');
        b.querySelector('.marca').textContent = k === i ? '✔ Sua resposta: correta' : '✔ Resposta correta';
      } else if (k === i) {
        b.classList.add('errada');
        b.querySelector('.marca').textContent = '✘ Sua resposta: incorreta';
      }
    });

    let msg;
    if (i === certa) {
      acertos++;
      msg = '<div class="caixa ok">✔ Resposta correta! Muito bem.</div>';
    } else {
      msg = '<div class="caixa erro">✘ Resposta incorreta. A resposta certa é a letra ' +
        LETRAS[certa] + ': ' + PERGUNTAS[atual].o[certa] + '.</div>';
    }
    $('feedback').innerHTML = msg;
    $('btn-proxima').hidden = false;
    if (cfg.auto) falar($('feedback').textContent, 'Lendo o resultado…');
  }

  function proxima() {
    pararVoz(false);
    if (atual < PERGUNTAS.length - 1) { atual++; mostrarPergunta(); } else { finalizar(); }
  }

  function finalizar() {
    const erros = PERGUNTAS.length - acertos;
    mostrar('tela-final');
    $('resumo').textContent = acertos >= 8 ? 'Parabéns, você foi muito bem!' :
      acertos >= 5 ? 'Bom trabalho! Você pode melhorar ainda mais.' : 'Continue estudando, você consegue!';
    $('res-acertos').textContent = 'Acertos: ' + acertos + ' de ' + PERGUNTAS.length;
    $('res-erros').textContent = 'Erros: ' + erros + ' de ' + PERGUNTAS.length;
    $('titulo-final').focus();
    if (cfg.auto) falar('Quiz finalizado. ' + $('resumo').textContent + ' Você acertou ' + acertos + ' e errou ' + erros + '.');
  }

  $('btn-iniciar').addEventListener('click', iniciar);
  $('btn-proxima').addEventListener('click', proxima);
  $('btn-refazer').addEventListener('click', iniciar);

  aplicar();
})();
