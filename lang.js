/* Smart Results · Language Center. Bilingual courses in 10 languages, explained in the student's native language.
   Teacher assigns LANG:xx codes (en es fr ja de ko it zh pt hi). Content lives in lang-*.js files (window.LC_DATA), added day by day. */
(function () {
  "use strict";
  const L = {
    en: { e: "English", n: "English", f: "🇬🇧", tts: "en-US" }, es: { e: "Spanish", n: "Español", f: "🇲🇽", tts: "es-MX" },
    fr: { e: "French", n: "Français", f: "🇫🇷", tts: "fr-FR" }, ja: { e: "Japanese", n: "日本語", f: "🇯🇵", tts: "ja-JP" },
    de: { e: "German", n: "Deutsch", f: "🇩🇪", tts: "de-DE" }, ko: { e: "Korean", n: "한국어", f: "🇰🇷", tts: "ko-KR" },
    it: { e: "Italian", n: "Italiano", f: "🇮🇹", tts: "it-IT" }, zh: { e: "Chinese", n: "中文", f: "🇨🇳", tts: "zh-CN" },
    pt: { e: "Portuguese", n: "Português", f: "🇧🇷", tts: "pt-BR" }, hi: { e: "Hindi", n: "हिन्दी", f: "🇮🇳", tts: "hi-IN" }
  };
  const CODES = Object.keys(L), LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
  window.LC_CODES = CODES;

  /* ---------- interface text in the 10 native languages ---------- */
  const T = {
    en: { title: "Language center", pick: "What is your native language?", pickSub: "We will explain everything in your language.", change: "Change", mine: "My language courses", none: "Your teacher has not assigned a language course yet.", learning: "You are learning", yours: "Your language", unit: "Unit", start: "Start", vocab: "Vocabulary", grammar: "Grammar", practice: "Practice", test: "Unit test", soon: "Coming soon", ok: "Correct!", bad: "Not quite. The answer is:", next: "Next", score: "Score", passed: "Passed", retry: "Try again", back: "Back", meaning: "What does it mean?", say: "How do you say it in", listen: "Listen and choose", passedN: "units passed", missing: "This explanation is not in your language yet. Showing it in English.", finish: "Finish", teacher: "Teacher view: all languages", need: "Pass with 70% or more." },
    es: { title: "Centro de idiomas", pick: "¿Cuál es tu idioma materno?", pickSub: "Te explicaremos todo en tu idioma.", change: "Cambiar", mine: "Mis cursos de idiomas", none: "Tu maestro todavía no te ha asignado un curso de idioma.", learning: "Estás aprendiendo", yours: "Tu idioma", unit: "Unidad", start: "Empezar", vocab: "Vocabulario", grammar: "Gramática", practice: "Práctica", test: "Examen de la unidad", soon: "Próximamente", ok: "¡Correcto!", bad: "Casi. La respuesta es:", next: "Siguiente", score: "Puntuación", passed: "Aprobada", retry: "Intentar de nuevo", back: "Volver", meaning: "¿Qué significa?", say: "¿Cómo se dice en", listen: "Escucha y elige", passedN: "unidades aprobadas", missing: "Esta explicación aún no está en tu idioma. Se muestra en inglés.", finish: "Terminar", teacher: "Vista de maestro: todos los idiomas", need: "Apruebas con 70% o más." },
    fr: { title: "Centre de langues", pick: "Quelle est ta langue maternelle ?", pickSub: "Nous t'expliquerons tout dans ta langue.", change: "Changer", mine: "Mes cours de langues", none: "Ton professeur ne t'a pas encore attribué de cours de langue.", learning: "Tu apprends", yours: "Ta langue", unit: "Unité", start: "Commencer", vocab: "Vocabulaire", grammar: "Grammaire", practice: "Entraînement", test: "Test de l'unité", soon: "Bientôt", ok: "Correct !", bad: "Pas tout à fait. La réponse est :", next: "Suivant", score: "Score", passed: "Réussie", retry: "Réessayer", back: "Retour", meaning: "Qu'est-ce que ça veut dire ?", say: "Comment dit-on en", listen: "Écoute et choisis", passedN: "unités réussies", missing: "Cette explication n'existe pas encore dans ta langue. Elle est affichée en anglais.", finish: "Terminer", teacher: "Vue professeur : toutes les langues", need: "Réussi avec 70 % ou plus." },
    ja: { title: "語学センター", pick: "あなたの母語は何ですか？", pickSub: "すべてあなたの言語で説明します。", change: "変更", mine: "私の語学コース", none: "先生はまだ語学コースを割り当てていません。", learning: "学習中の言語", yours: "あなたの言語", unit: "ユニット", start: "始める", vocab: "語彙", grammar: "文法", practice: "練習", test: "ユニットテスト", soon: "近日公開", ok: "正解！", bad: "おしい。答えは：", next: "次へ", score: "スコア", passed: "合格", retry: "もう一度", back: "戻る", meaning: "どういう意味ですか？", say: "これを言うと", listen: "聞いて選ぶ", passedN: "ユニット合格", missing: "この説明はまだあなたの言語にありません。英語で表示します。", finish: "終了", teacher: "先生用表示：すべての言語", need: "70％以上で合格です。" },
    de: { title: "Sprachzentrum", pick: "Was ist deine Muttersprache?", pickSub: "Wir erklären dir alles in deiner Sprache.", change: "Ändern", mine: "Meine Sprachkurse", none: "Deine Lehrkraft hat dir noch keinen Sprachkurs zugewiesen.", learning: "Du lernst", yours: "Deine Sprache", unit: "Lektion", start: "Starten", vocab: "Wortschatz", grammar: "Grammatik", practice: "Übung", test: "Lektionstest", soon: "Demnächst", ok: "Richtig!", bad: "Nicht ganz. Die Antwort ist:", next: "Weiter", score: "Punkte", passed: "Bestanden", retry: "Nochmal versuchen", back: "Zurück", meaning: "Was bedeutet das?", say: "Wie sagt man auf", listen: "Hör zu und wähle", passedN: "Lektionen bestanden", missing: "Diese Erklärung gibt es noch nicht in deiner Sprache. Sie wird auf Englisch angezeigt.", finish: "Beenden", teacher: "Lehreransicht: alle Sprachen", need: "Bestanden ab 70 %." },
    ko: { title: "언어 센터", pick: "모국어가 무엇인가요?", pickSub: "모든 것을 당신의 언어로 설명해 드립니다.", change: "변경", mine: "내 언어 강좌", none: "선생님이 아직 언어 강좌를 배정하지 않았습니다.", learning: "배우는 언어", yours: "당신의 언어", unit: "단원", start: "시작", vocab: "어휘", grammar: "문법", practice: "연습", test: "단원 시험", soon: "곧 제공", ok: "정답!", bad: "아쉬워요. 정답은:", next: "다음", score: "점수", passed: "통과", retry: "다시 하기", back: "뒤로", meaning: "무슨 뜻인가요?", say: "이 언어로 어떻게 말하나요:", listen: "듣고 고르세요", passedN: "단원 통과", missing: "이 설명은 아직 당신의 언어로 제공되지 않습니다. 영어로 보여 드립니다.", finish: "마치기", teacher: "선생님 보기: 모든 언어", need: "70% 이상이면 통과입니다." },
    it: { title: "Centro linguistico", pick: "Qual è la tua lingua madre?", pickSub: "Ti spiegheremo tutto nella tua lingua.", change: "Cambia", mine: "I miei corsi di lingua", none: "Il tuo insegnante non ti ha ancora assegnato un corso di lingua.", learning: "Stai imparando", yours: "La tua lingua", unit: "Unità", start: "Inizia", vocab: "Vocabolario", grammar: "Grammatica", practice: "Esercizi", test: "Test dell'unità", soon: "Prossimamente", ok: "Giusto!", bad: "Quasi. La risposta è:", next: "Avanti", score: "Punteggio", passed: "Superata", retry: "Riprova", back: "Indietro", meaning: "Che cosa significa?", say: "Come si dice in", listen: "Ascolta e scegli", passedN: "unità superate", missing: "Questa spiegazione non è ancora nella tua lingua. La mostriamo in inglese.", finish: "Fine", teacher: "Vista insegnante: tutte le lingue", need: "Si supera con il 70% o più." },
    zh: { title: "语言中心", pick: "你的母语是什么？", pickSub: "我们会用你的语言讲解一切。", change: "更改", mine: "我的语言课程", none: "老师还没有给你分配语言课程。", learning: "你正在学习", yours: "你的语言", unit: "单元", start: "开始", vocab: "词汇", grammar: "语法", practice: "练习", test: "单元测试", soon: "即将推出", ok: "正确！", bad: "差一点。答案是：", next: "下一题", score: "得分", passed: "已通过", retry: "再试一次", back: "返回", meaning: "这是什么意思？", say: "用这种语言怎么说：", listen: "听一听，选一选", passedN: "个单元已通过", missing: "这部分讲解还没有你的语言版本，暂时显示英文。", finish: "完成", teacher: "教师视图：所有语言", need: "70%或以上即通过。" },
    pt: { title: "Centro de idiomas", pick: "Qual é a sua língua materna?", pickSub: "Vamos explicar tudo no seu idioma.", change: "Mudar", mine: "Meus cursos de idiomas", none: "Seu professor ainda não atribuiu um curso de idioma.", learning: "Você está aprendendo", yours: "Seu idioma", unit: "Unidade", start: "Começar", vocab: "Vocabulário", grammar: "Gramática", practice: "Prática", test: "Teste da unidade", soon: "Em breve", ok: "Correto!", bad: "Quase. A resposta é:", next: "Próxima", score: "Pontuação", passed: "Aprovada", retry: "Tentar de novo", back: "Voltar", meaning: "O que significa?", say: "Como se diz em", listen: "Ouça e escolha", passedN: "unidades aprovadas", missing: "Esta explicação ainda não está no seu idioma. Mostrando em inglês.", finish: "Terminar", teacher: "Visão do professor: todos os idiomas", need: "Aprovado com 70% ou mais." },
    hi: { title: "भाषा केंद्र", pick: "आपकी मातृभाषा क्या है?", pickSub: "हम सब कुछ आपकी भाषा में समझाएँगे।", change: "बदलें", mine: "मेरे भाषा कोर्स", none: "आपके शिक्षक ने अभी तक कोई भाषा कोर्स नहीं दिया है।", learning: "आप सीख रहे हैं", yours: "आपकी भाषा", unit: "इकाई", start: "शुरू करें", vocab: "शब्दावली", grammar: "व्याकरण", practice: "अभ्यास", test: "इकाई परीक्षा", soon: "जल्द आ रहा है", ok: "सही!", bad: "लगभग। सही उत्तर है:", next: "अगला", score: "अंक", passed: "पास", retry: "फिर से कोशिश करें", back: "वापस", meaning: "इसका मतलब क्या है?", say: "इसे इस भाषा में कैसे कहते हैं:", listen: "सुनें और चुनें", passedN: "इकाइयाँ पास", missing: "यह व्याख्या अभी आपकी भाषा में नहीं है। अंग्रेज़ी में दिखा रहे हैं।", finish: "समाप्त", teacher: "शिक्षक दृश्य: सभी भाषाएँ", need: "70% या उससे अधिक पर पास।" }
  };

  /* ---------- course map: the same path for every language; units fill in as content is added ---------- */
  const TOPICS = {
    A1: [
      { en: "Greetings", es: "Saludos", fr: "Salutations", ja: "あいさつ", de: "Begrüßungen", ko: "인사", it: "Saluti", zh: "问候", pt: "Cumprimentos", hi: "अभिवादन" },
      { en: "Numbers", es: "Números", fr: "Les nombres", ja: "数字", de: "Zahlen", ko: "숫자", it: "Numeri", zh: "数字", pt: "Números", hi: "संख्याएँ" },
      { en: "Family", es: "Familia", fr: "La famille", ja: "家族", de: "Familie", ko: "가족", it: "Famiglia", zh: "家庭", pt: "Família", hi: "परिवार" },
      { en: "Food and drink", es: "Comida y bebida", fr: "Nourriture et boissons", ja: "食べ物と飲み物", de: "Essen und Trinken", ko: "음식과 음료", it: "Cibo e bevande", zh: "食物和饮料", pt: "Comida e bebida", hi: "खाना और पीना" },
      { en: "My home", es: "Mi casa", fr: "Ma maison", ja: "私の家", de: "Mein Zuhause", ko: "우리 집", it: "La mia casa", zh: "我的家", pt: "Minha casa", hi: "मेरा घर" },
      { en: "Daily routine", es: "Rutina diaria", fr: "La routine quotidienne", ja: "毎日の生活", de: "Tagesablauf", ko: "하루 일과", it: "Routine quotidiana", zh: "日常生活", pt: "Rotina diária", hi: "दिनचर्या" },
      { en: "Time and days", es: "La hora y los días", fr: "L'heure et les jours", ja: "時間と曜日", de: "Uhrzeit und Tage", ko: "시간과 요일", it: "L'ora e i giorni", zh: "时间和星期", pt: "Horas e dias", hi: "समय और दिन" },
      { en: "Shopping", es: "De compras", fr: "Les courses", ja: "買い物", de: "Einkaufen", ko: "쇼핑", it: "Fare spese", zh: "购物", pt: "Compras", hi: "ख़रीदारी" },
      { en: "Places in town", es: "Lugares de la ciudad", fr: "Les lieux en ville", ja: "町の場所", de: "Orte in der Stadt", ko: "동네의 장소", it: "Luoghi in città", zh: "城市里的地方", pt: "Lugares na cidade", hi: "शहर की जगहें" },
      { en: "Free time", es: "Tiempo libre", fr: "Le temps libre", ja: "自由時間", de: "Freizeit", ko: "여가 시간", it: "Tempo libero", zh: "业余时间", pt: "Tempo livre", hi: "ख़ाली समय" }
    ]
  };
  const UNITS_PER_LEVEL = 10;
  const DATA = () => window.LC_DATA || { units: {} };

  /* ---------- state (saved with the student's work) ---------- */
  const st = () => { if (typeof S === "undefined") return { native: "", p: {} }; S.lc = S.lc || { native: "", p: {} }; S.lc.p = S.lc.p || {}; return S.lc; };
  const persist = () => { try { if (typeof save === "function") save(); } catch (e) { } };
  const nat = () => st().native || "";
  const tx = k => (T[nat()] || T.es)[k] || T.en[k];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const word = (w, lg) => { const v = w[lg]; return Array.isArray(v) ? v[0] : (v || ""); };
  const rom = (w, lg) => { const v = w[lg]; return Array.isArray(v) ? v[1] : ""; };
  const assigned = () => { if (window.TD_TEACHER || !window.TD_SIGNED) return CODES.slice(); const c = (window.TD_CODES || []).filter(x => /^LANG:/.test(x)).map(x => x.slice(5)); return c.filter(x => CODES.includes(x)); };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const speak = (text, lg) => { try { const s = window.speechSynthesis; if (!s) return; s.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = L[lg].tts; u.rate = .85; const v = s.getVoices().find(v => v.lang && v.lang.replace("_", "-").toLowerCase().startsWith(L[lg].tts.slice(0, 2))); if (v) u.voice = v; s.speak(u); } catch (e) { } };
  const unitId = (lv, n) => lv + "-" + n;
  const unitData = id => DATA().units[id];
  const topic = (lv, n) => (TOPICS[lv] || [])[n - 1];
  const prog = tg => { const p = st().p; p[tg] = p[tg] || {}; return p[tg]; };


  /* ---------- game words (day 4) ---------- */
  const GT = {
    en: ["Games", "Word rain", "Pairs", "Type the word in", "Type it in Latin letters (romanization)", "Lives", "Game over", "Well done!", "Tap a word and its meaning.", "Words fall with their meaning. Type them before they land."],
    es: ["Juegos", "Lluvia de palabras", "Parejas", "Escribe la palabra en", "Escríbela con letras latinas (romanización)", "Vidas", "Fin del juego", "¡Muy bien!", "Toca una palabra y su significado.", "Las palabras caen con su significado. Escríbelas antes de que lleguen abajo."],
    fr: ["Jeux", "Pluie de mots", "Paires", "Écris le mot en", "Écris-le en lettres latines (romanisation)", "Vies", "Partie terminée", "Bravo !", "Touche un mot et son sens.", "Les mots tombent avec leur sens. Écris-les avant qu'ils touchent le sol."],
    ja: ["ゲーム", "ことばの雨", "ペア", "次の言語で書いてください：", "ローマ字で入力してください", "ライフ", "ゲームオーバー", "よくできました！", "単語と意味をタップしてください。", "意味と一緒に単語が落ちてきます。落ちる前に入力しましょう。"],
    de: ["Spiele", "Wörterregen", "Paare", "Schreib das Wort auf", "Schreib es in lateinischen Buchstaben (Umschrift)", "Leben", "Spiel vorbei", "Super!", "Tippe ein Wort und seine Bedeutung an.", "Wörter fallen mit ihrer Bedeutung. Schreib sie, bevor sie unten ankommen."],
    ko: ["게임", "단어 비", "짝 맞추기", "이 언어로 쓰세요:", "로마자로 입력하세요", "생명", "게임 끝", "잘했어요!", "단어와 뜻을 누르세요.", "단어가 뜻과 함께 떨어져요. 바닥에 닿기 전에 입력하세요."],
    it: ["Giochi", "Pioggia di parole", "Coppie", "Scrivi la parola in", "Scrivila in lettere latine (traslitterazione)", "Vite", "Fine partita", "Bravo!", "Tocca una parola e il suo significato.", "Le parole cadono con il loro significato. Scrivile prima che tocchino terra."],
    zh: ["游戏", "单词雨", "配对", "用这种语言写：", "用拉丁字母（拼音/转写）输入", "生命", "游戏结束", "太棒了！", "点一个词和它的意思。", "单词带着意思往下落，在落地前把它们打出来。"],
    pt: ["Jogos", "Chuva de palavras", "Pares", "Escreva a palavra em", "Escreva com letras latinas (romanização)", "Vidas", "Fim de jogo", "Muito bem!", "Toque uma palavra e o significado dela.", "As palavras caem com o significado. Escreva antes que cheguem ao chão."],
    hi: ["खेल", "शब्दों की बारिश", "जोड़ियाँ", "इस भाषा में लिखें:", "लैटिन अक्षरों में लिखें (रोमन लिपि)", "जीवन", "खेल ख़त्म", "बहुत बढ़िया!", "एक शब्द और उसका अर्थ छुएँ।", "शब्द अपने अर्थ के साथ गिरते हैं। नीचे पहुँचने से पहले उन्हें लिखें।"]
  };
  const GK = ["games", "rain", "pairs", "typeW", "typeR", "lives", "over", "win", "pairsHelp", "rainHelp"];
  CODES.forEach(c => GK.forEach((k, i) => { T[c][k] = GT[c][i]; }));
  const NONLAT = ["ja", "ko", "zh", "hi"];
  const LN = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ou/g, "o").replace(/uu/g, "u").replace(/[^a-z0-9ßæœ]/g, "");
  const ansOf = (w, tg) => NONLAT.includes(tg) ? rom(w, tg) : word(w, tg);

  function gamesHTML(d, tg) {
    const g = V.g;
    if (!g) return `<div class="lc-games"><button class="card lc-gcard" data-lc="g" data-v="rain"><span class="lc-bigf">🌧️</span><span><b>${esc(tx("rain"))}</b><small>${esc(tx("rainHelp"))}</small></span></button><button class="card lc-gcard" data-lc="g" data-v="pairs"><span class="lc-bigf">🃏</span><span><b>${esc(tx("pairs"))}</b><small>${esc(tx("pairsHelp"))}</small></span></button></div>`;
    if (g.over) return `<div class="card lc-done"><div class="lc-score">${g.score}</div><p>${esc(g.k === "pairs" ? tx("win") : g.lives > 0 ? tx("win") : tx("over"))}${g.best ? ` · 🏆 ${g.best}` : ""}</p><button class="btn primary" data-lc="g" data-v="${g.k}">${esc(tx("retry"))}</button> <button class="btn ghost" data-lc="gback">${esc(tx("back"))}</button></div>`;
    if (g.k === "pairs") return `<p class="sub">${esc(tx("pairsHelp"))} · ⭐ ${g.score}</p><div class="lc-pairs">${g.cards.map((c, i) => `<button class="lc-pc${c.done ? " ok" : ""}${g.sel === i ? " sel" : ""}${g.bad && g.bad.includes(i) ? " bad" : ""}" data-lc="pc" data-v="${i}" ${c.done ? "disabled" : ""} lang="${c.t ? tg : nat()}">${esc(c.label)}${c.r ? `<small>${esc(c.r)}</small>` : ""}</button>`).join("")}</div>`;
    return `<div class="lc-rhead"><span>${"❤️".repeat(g.lives)}</span><span>⭐ <b id="lc-rs">${g.score}</b></span></div><div class="lc-rain" id="lc-rain"></div>
      <input id="lc-rin" class="lc-rin" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${esc(NONLAT.includes(tg) ? tx("typeR") : tx("typeW") + " " + L[tg].n)}" aria-label="${esc(tx("typeW"))}">`;
  }
  function stopGame() { if (V.g && V.g.raf) cancelAnimationFrame(V.g.raf); }
  function startGame(k) {
    stopGame(); const d = unitData(unitId(V.lv, V.u)), tg = V.tg, ws = shuffle(d.words.filter(w => w[tg] && w[nat()]));
    const best = (prog(tg)["g:" + k] || 0);
    if (k === "pairs") { const pick = ws.slice(0, 6), cards = []; pick.forEach((w, i) => { cards.push({ id: i, t: 1, label: word(w, tg), r: rom(w, tg), w }); cards.push({ id: i, t: 0, label: word(w, nat()), w }); });
      V.g = { k, cards: shuffle(cards), sel: null, score: 0, left: pick.length, best, tries: 0 }; return; }
    V.g = { k, pool: ws, items: [], lives: 3, score: 0, done: 0, goal: Math.min(15, ws.length * 2), t: 0, next: 0, best, last: 0 };
  }
  function rainLoop(ts) {
    const g = V.g, box = document.getElementById("lc-rain"); if (!g || g.k !== "rain" || g.over || !box) return;
    const dt = g.last ? Math.min(.05, (ts - g.last) / 1000) : 0; g.last = ts; g.t += dt; const H = box.clientHeight, tg = V.tg;
    if (g.t >= g.next && g.items.length < 4 && g.done + g.items.length < g.goal) {
      const used = new Set(g.items.map(i => i.w)); const w = g.pool.find(x => !used.has(x)) || g.pool[0]; g.pool.push(g.pool.shift());
      const el = document.createElement("div"); el.className = "lc-drop"; const a = ansOf(w, tg);
      el.innerHTML = `<b lang="${nat()}">${esc(word(w, nat()))}</b>${NONLAT.includes(tg) ? `<span lang="${tg}">${esc(word(w, tg))}</span>` : ""}<small>${esc(a.slice(0, 1))}${"·".repeat(Math.max(0, Math.min(14, a.replace(/\s/g, "").length - 1)))}</small>`;
      el.style.left = (6 + Math.random() * 58) + "%"; box.appendChild(el);
      g.items.push({ w, a: LN(a), el, y: -10, sp: 28 + g.done * 2.2 + Math.random() * 10 }); g.next = g.t + Math.max(1.3, 2.6 - g.done * .08);
    }
    for (const it of g.items.slice()) { it.y += it.sp * dt; it.el.style.transform = `translateY(${it.y}px)`;
      if (it.y > H - 54) { it.el.remove(); g.items.splice(g.items.indexOf(it), 1); g.lives--; box.classList.add("hurt"); setTimeout(() => box.classList.remove("hurt"), 250);
        const h = document.querySelector(".lc-rhead span"); if (h) h.textContent = "❤️".repeat(Math.max(0, g.lives)) || "💔"; speak(word(it.w, tg), tg);
        if (g.lives <= 0) return endGame(); } }
    if (g.done >= g.goal && !g.items.length) return endGame();
    g.raf = requestAnimationFrame(rainLoop);
  }
  function endGame() { const g = V.g; g.over = true; stopGame(); const p = prog(V.tg), k = "g:" + g.k; if (g.score > (p[k] || 0)) { p[k] = g.score; persist(); } g.best = p[k]; draw(); }
  document.addEventListener("input", e => { if (!e.target || e.target.id !== "lc-rin") return; const g = V.g; if (!g || g.k !== "rain" || g.over) return;
    const v = LN(e.target.value); if (!v) return; const it = g.items.find(x => x.a === v);
    if (it) { e.target.value = ""; it.el.classList.add("pop"); setTimeout(() => it.el.remove(), 250); g.items.splice(g.items.indexOf(it), 1); g.done++; g.score += 10 + g.done; const sc = document.getElementById("lc-rs"); if (sc) sc.textContent = g.score; speak(word(it.w, V.tg), V.tg); } });
  /* ---------- view state ---------- */
  const V = { scr: "home", tg: "", lv: "A1", u: 0, tab: "vocab", q: null };

  function pickerHTML(modal) {
    const cur = nat();
    return `<div class="lc-pick${modal ? " lc-modal-in" : ""}"><h2>${modal ? "🌍 " : ""}${esc((T[cur] || T.en).pick)}</h2><p class="sub">${cur ? esc(tx("pickSub")) : ["es", "fr", "pt", "ja"].map(c => esc(T[c].pick)).join(" · ")}</p>
      <div class="lc-grid">${CODES.map(c => `<button class="lc-lang${c === cur ? " on" : ""}" data-lc="native" data-v="${c}"><span class="lc-f">${L[c].f}</span><span class="lc-nm"><b>${esc(L[c].n)}</b>${L[c].e !== L[c].n ? `<small>${L[c].e}</small>` : ""}</span></button>`).join("")}</div></div>`;
  }

  function home() {
    const mine = assigned();
    const head = `<div class="head"><h1>🌍 ${esc(tx("title"))}</h1><span class="sub">${esc(tx("yours"))}: ${L[nat()].f} ${esc(L[nat()].n)} · <button class="lc-link" data-lc="repick">${esc(tx("change"))}</button></span></div>`;
    if (!mine.length) return head + `<div class="card lc-empty"><p>${esc(tx("none"))}</p></div>`;
    return head + (window.TD_TEACHER ? `<p class="sub lc-note">👩‍🏫 ${esc(tx("teacher"))}</p>` : "") + `<h2 class="lc-h2">${esc(tx("mine"))}</h2><div class="lc-courses">${mine.filter(c => c !== nat()).map(c => {
      const p = prog(c), done = Object.values(p).filter(x => x && x.pass).length;
      return `<button class="card lc-course" data-lc="course" data-v="${c}"><span class="lc-bigf">${L[c].f}</span><span><b>${esc(L[c].n)}</b>${L[c].e !== L[c].n ? `<span class="lc-en lc-en2">${L[c].e}</span>` : ""}<small>${done} / ${LEVELS.length * UNITS_PER_LEVEL} ${esc(tx("passedN"))}</small></span></button>`;
    }).join("")}</div>`;
  }

  function course() {
    const tg = V.tg, p = prog(tg);
    const lvTabs = LEVELS.map(l => `<button class="chip" data-lc="lv" data-v="${l}" aria-pressed="${V.lv === l}">${l}</button>`).join("");
    const units = Array.from({ length: UNITS_PER_LEVEL }, (_, i) => {
      const n = i + 1, id = unitId(V.lv, n), d = unitData(id), tp = topic(V.lv, n), pr = p[id];
      const tn = tp ? (tp[nat()] || tp.en) : "", tt = tp ? (tp[tg] || tp.en) : "";
      return `<button class="card lc-unit${d ? "" : " off"}" ${d ? `data-lc="unit" data-v="${n}"` : "disabled"}><span class="lc-n">${n}</span><span class="lc-ut"><b>${esc(tn || tx("unit") + " " + n)}</b>${tt && tt !== tn ? `<small>${esc(tt)}</small>` : ""}</span><span class="lc-st">${pr && pr.pass ? `✅ ${pr.best}%` : d ? "▶" : `<small>${esc(tx("soon"))}</small>`}</span></button>`;
    }).join("");
    return `<button class="btn ghost lc-back" data-lc="home">← ${esc(tx("back"))}</button>
      <div class="head"><h1>${L[tg].f} ${esc(L[tg].n)}${L[tg].e !== L[tg].n ? ` <span class="lc-en">· ${L[tg].e}</span>` : ""}</h1><span class="sub">${esc(tx("learning"))} ${esc(L[tg].n)} · ${esc(tx("yours"))}: ${esc(L[nat()].n)}</span></div>
      <div class="filters"><div class="fl">${lvTabs}</div></div><div class="lc-units">${units}</div>`;
  }

  function wordRow(w, tg) {
    const nt = nat(), t = word(w, tg), r = rom(w, tg), m = word(w, nt), mr = rom(w, nt);
    return `<div class="lc-w"><button class="lc-say" data-lc="say" data-t="${esc(t)}" aria-label="${esc(tx("listen"))}">🔊</button><div class="lc-wt"><b lang="${tg}">${esc(t)}</b>${r ? `<small>${esc(r)}</small>` : ""}</div><div class="lc-wm" lang="${nt}">${esc(m)}${mr && nt !== tg ? "" : ""}</div></div>`;
  }

  function gramHTML(d, tg) {
    const g = (d.gram || {})[tg] || {}; const nt = nat();
    if (g[nt]) return `<div class="card lc-gram">${g[nt]}</div>`;
    if (g.en) return `<p class="sub lc-note">ℹ️ ${esc(tx("missing"))}</p><div class="card lc-gram" lang="en">${g.en}</div>`;
    return `<div class="card lc-empty">${esc(tx("soon"))}</div>`;
  }

  function makeQs(d, tg, n) {
    const ws = d.words.filter(w => w[tg] && w[nat()]); const nt = nat(); const qs = [];
    const pool = shuffle(ws).slice(0, n);
    pool.forEach((w, i) => {
      const kind = ["meaning", "say", "listen"][i % 3];
      const others = shuffle(ws.filter(x => x !== w)).slice(0, 3);
      if (kind === "say") qs.push({ k: kind, prompt: word(w, nt), ans: word(w, tg), opts: shuffle([w, ...others]).map(x => word(x, tg)), w });
      else qs.push({ k: kind, prompt: word(w, tg), ans: word(w, nt), opts: shuffle([w, ...others]).map(x => word(x, nt)), w });
    });
    return qs;
  }

  function quizHTML(isTest) {
    const q = V.q, tg = V.tg; if (!q) return "";
    if (q.i >= q.list.length) {
      const pct = Math.round(q.ok * 100 / q.list.length), pass = pct >= 70;
      if (isTest) { const id = unitId(V.lv, V.u), p = prog(tg); const old = p[id] || {}; p[id] = { best: Math.max(old.best || 0, pct), pass: old.pass || pass, at: Date.now() }; persist(); }
      return `<div class="card lc-done"><div class="lc-score">${pct}%</div><p>${esc(tx("score"))}: ${q.ok} / ${q.list.length}${isTest ? ` · ${pass ? "✅ " + esc(tx("passed")) : esc(tx("need"))}` : ""}</p><button class="btn primary" data-lc="${isTest ? "test" : "practice"}">${esc(tx("retry"))}</button> <button class="btn ghost" data-lc="course" data-v="${tg}">${esc(tx("finish"))}</button></div>`;
    }
    const it = q.list[q.i], r = it.k === "say" ? "" : rom(it.w, tg);
    const ask = it.k === "say" ? `${esc(tx("say"))} ${esc(L[tg].n)}${/[?:：]$/.test(tx("say")) ? "" : "?"}` : it.k === "listen" ? esc(tx("listen")) : esc(tx("meaning"));
    const big = it.k === "listen" ? `<button class="lc-say big" data-lc="say" data-t="${esc(it.prompt)}">🔊</button>` : `<div class="lc-prompt" lang="${it.k === "say" ? nat() : tg}">${esc(it.prompt)}${r ? `<small>${esc(r)}</small>` : ""}</div>`;
    return `<div class="card lc-q"><div class="lc-qn">${q.i + 1} / ${q.list.length}</div><p class="lc-ask">${ask}</p>${big}
      <div class="lc-opts">${it.opts.map((o, i) => `<button class="lc-opt${q.picked != null ? (o === it.ans ? " ok" : i === q.picked ? " bad" : "") : ""}" data-lc="ans" data-v="${i}" ${q.picked != null ? "disabled" : ""} lang="${it.k === "say" ? tg : nat()}">${esc(o)}</button>`).join("")}</div>
      ${q.picked != null ? `<p class="lc-fb ${it.opts[q.picked] === it.ans ? "ok" : "bad"}">${it.opts[q.picked] === it.ans ? esc(tx("ok")) : esc(tx("bad")) + " <b>" + esc(it.ans) + "</b>"}</p><button class="btn primary" data-lc="nextq">${esc(tx("next"))} →</button>` : ""}</div>`;
  }

  function unit() {
    const tg = V.tg, id = unitId(V.lv, V.u), d = unitData(id); if (!d) { V.scr = "course"; return course(); }
    const tp = topic(V.lv, V.u), tn = tp ? (tp[nat()] || tp.en) : "";
    const tabs = [["vocab", tx("vocab")], ["grammar", tx("grammar")], ["practice", tx("practice")], ["games", tx("games")], ["test", tx("test")]].map(([k, l]) => `<button class="chip" data-lc="tab" data-v="${k}" aria-pressed="${V.tab === k}">${esc(l)}</button>`).join("");
    let body = "";
    if (V.tab === "vocab") body = `<div class="card lc-words">${d.words.filter(w => w[tg]).map(w => wordRow(w, tg)).join("")}</div>`;
    else if (V.tab === "grammar") body = gramHTML(d, tg);
    else if (V.tab === "games") body = gamesHTML(d, tg);
    else body = V.q ? quizHTML(V.tab === "test") : `<div class="card lc-empty"><button class="btn primary" data-lc="${V.tab}">${esc(tx("start"))}</button>${V.tab === "test" ? `<p class="sub">${esc(tx("need"))}</p>` : ""}</div>`;
    return `<button class="btn ghost lc-back" data-lc="course" data-v="${tg}">← ${esc(tx("back"))}</button>
      <div class="head"><span class="sub">${L[tg].f} ${esc(L[tg].n)} · ${V.lv} · ${esc(tx("unit"))} ${V.u}</span><h1>${esc(tn)}</h1></div>
      <div class="filters"><div class="fl">${tabs}</div></div>${body}`;
  }

  function draw() {
    const el = document.getElementById("v-langs"); if (!el) return;
    if (!nat()) { el.innerHTML = `<div class="head"><h1>🌍 Language center · Centro de idiomas</h1></div>` + pickerHTML(false); return; }
    if (V.scr === "repick") el.innerHTML = `<button class="btn ghost lc-back" data-lc="home">← ${esc(tx("back"))}</button>` + pickerHTML(false);
    else if (V.scr === "course" && V.tg) el.innerHTML = course();
    else if (V.scr === "unit" && V.tg) el.innerHTML = unit();
    else el.innerHTML = home();
  }

  /* ---------- events ---------- */
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-lc]"); if (!b) return;
    const root = b.closest("#v-langs,#lc-modal"); if (!root) return;
    const a = b.dataset.lc, v = b.dataset.v;
    if (a === "native") { st().native = v; persist(); V.scr = "home"; const m = document.getElementById("lc-modal"); if (m) m.remove(); draw(); return; }
    if (a === "repick") V.scr = "repick";
    else if (a === "home") V.scr = "home";
    else if (a === "course") { V.scr = "course"; V.tg = v || V.tg; V.q = null; stopGame(); V.g = null; }
    else if (a === "lv") V.lv = v;
    else if (a === "unit") { V.scr = "unit"; V.u = +v; V.tab = "vocab"; V.q = null; stopGame(); V.g = null; }
    else if (a === "tab") { V.tab = v; V.q = null; stopGame(); V.g = null; }
    else if (a === "g") { startGame(v); }
    else if (a === "gback") { stopGame(); V.g = null; }
    else if (a === "pc") { const g = V.g, i = +v, c = g.cards[i]; if (!g || c.done) return; if (c.t) speak(c.label, V.tg);
      if (g.sel == null) g.sel = i; else if (g.sel === i) g.sel = null; else { const o = g.cards[g.sel]; g.tries++;
        if (o.id === c.id && o.t !== c.t) { o.done = c.done = true; g.score += 20; g.left--; g.sel = null; if (!g.left) { g.score += Math.max(0, 60 - g.tries * 5); endGame(); return; } }
        else { g.bad = [g.sel, i]; g.sel = null; draw(); setTimeout(() => { if (V.g === g) { g.bad = null; draw(); } }, 600); return; } } }
    else if (a === "say") { speak(b.dataset.t, V.tg); return; }
    else if (a === "practice" || a === "test") { const d = unitData(unitId(V.lv, V.u)); V.tab = a; V.q = { list: makeQs(d, V.tg, a === "test" ? 10 : 8), i: 0, ok: 0, picked: null }; }
    else if (a === "ans") { const q = V.q; if (!q || q.picked != null) return; q.picked = +v; const it = q.list[q.i]; if (it.opts[q.picked] === it.ans) q.ok++; if (it.k !== "say") speak(word(it.w, V.tg), V.tg); else speak(it.ans, V.tg); }
    else if (a === "nextq") { V.q.i++; V.q.picked = null; }
    draw(); if (a !== "ans" && a !== "nextq" && a !== "pc") window.scrollTo(0, 0);
    if (a === "g" && V.g && V.g.k === "rain") { const inp = document.getElementById("lc-rin"); if (inp) inp.focus(); V.g.raf = requestAnimationFrame(rainLoop); }
    if (a === "nextq" && V.q && V.q.i < V.q.list.length) { const it = V.q.list[V.q.i]; if (it.k === "listen") speak(it.prompt, V.tg); }
    if ((a === "practice" || a === "test") && V.q) { const it = V.q.list[0]; if (it && it.k === "listen") speak(it.prompt, V.tg); }
  });

  /* ---------- ask the native language right after sign in ---------- */
  function askNative() {
    if (!window.TD_SIGNED || nat() || document.getElementById("lc-modal")) return;
    if (window.TD_TEACHER || !assigned().length) return;  // teachers choose inside the Languages view
    const m = document.createElement("div"); m.id = "lc-modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.innerHTML = `<div class="lc-box">${pickerHTML(true)}</div>`; document.body.appendChild(m);
  }
  let tries = 0; const iv = setInterval(() => { tries++; if (window.TD_SIGNED && typeof S !== "undefined" && S && S.p) { askNative(); clearInterval(iv); } if (tries > 120) clearInterval(iv); }, 1000);

  /* ---------- styles ---------- */
  const css = document.createElement("style");
  css.textContent = `
#v-langs .head{flex-direction:column;align-items:flex-start;gap:4px}
#v-langs .lc-h2{font-size:18px;line-height:28px;margin:24px 0 12px}
.lc-pick h2{font-size:24px;line-height:32px;margin:0 0 4px}.lc-pick .sub{margin:0 0 16px}
.lc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.lc-lang{display:flex;align-items:center;gap:12px;padding:12px 16px;border:1px solid var(--line);border-radius:16px;background:var(--surface);color:var(--ink);font:inherit;cursor:pointer;transition:transform 300ms var(--ease),border-color 300ms var(--ease)}
.lc-lang:hover{transform:translateY(-1px);border-color:#c7cbd6}.lc-lang.on{border-color:var(--accent);background:var(--accent-soft)}.lc-lang b{font-weight:600}
.lc-f{font-size:24px;line-height:1}.lc-nm{display:flex;flex-direction:column;text-align:left}.lc-nm small{color:var(--muted);font-size:12px;line-height:16px}.lc-en2{display:block;font-size:14px;line-height:20px}.lc-en{font-style:normal;font-weight:500;color:var(--muted)}
#lc-modal{position:fixed;inset:0;z-index:100;background:rgba(15,23,42,.45);display:grid;place-items:center;padding:16px}
#lc-modal .lc-box{background:var(--surface);border-radius:24px;padding:32px;max-width:720px;width:100%;max-height:90vh;overflow:auto;box-shadow:0 24px 48px rgba(15,23,42,.25)}
.lc-link{background:none;border:0;color:var(--accent);font:inherit;font-weight:600;cursor:pointer;padding:0;text-decoration:underline}
.lc-courses{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.lc-course{display:flex;align-items:center;gap:16px;padding:16px;text-align:left;cursor:pointer;font:inherit;color:var(--ink);background:var(--surface)}
.lc-course b{display:block;font-size:18px;line-height:28px;font-weight:600}.lc-course small{color:var(--muted)}
.lc-bigf{font-size:40px;line-height:1}
.lc-units{display:grid;gap:8px}
.lc-unit{display:flex;align-items:center;gap:16px;padding:12px 16px;text-align:left;font:inherit;color:var(--ink);background:var(--surface);cursor:pointer;width:100%}
.lc-unit.off{opacity:.55;cursor:default}.lc-unit.off:hover{transform:none}
.lc-n{width:40px;height:40px;border-radius:12px;background:var(--accent-soft);color:var(--accent);display:grid;place-items:center;font-weight:700;flex:0 0 40px}
.lc-ut{flex:1}.lc-ut b{display:block;font-weight:600}.lc-ut small,.lc-st small{color:var(--muted)}
.lc-back{margin:0 0 8px}
.lc-words{padding:8px 16px}
.lc-w{display:grid;grid-template-columns:44px 1fr 1fr;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}.lc-w:last-child{border-bottom:0}
.lc-wt b{font-size:18px;line-height:28px;font-weight:600}.lc-wt small{display:block;color:var(--muted)}.lc-wm{color:var(--muted)}
.lc-say{width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:var(--surface);cursor:pointer;font-size:18px}
.lc-say:hover{border-color:var(--accent)}.lc-say.big{width:80px;height:80px;border-radius:24px;font-size:36px;margin:8px auto 16px;display:block}
.lc-gram{padding:24px;line-height:26px}.lc-gram h3{margin:16px 0 8px}.lc-gram ul{padding-left:20px}.lc-gram li{margin:4px 0}
.lc-empty{padding:32px;text-align:center}
.lc-q{padding:24px;max-width:640px}.lc-qn{color:var(--muted);font-size:14px}.lc-ask{font-weight:600;margin:8px 0}
.lc-prompt{font-size:30px;line-height:36px;font-weight:600;margin:8px 0 24px}.lc-prompt small{display:block;font-size:16px;line-height:24px;color:var(--muted);font-weight:400}
.lc-opts{display:grid;gap:8px}
.lc-opt{text-align:left;padding:12px 16px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:16px;cursor:pointer;transition:border-color 300ms var(--ease),background-color 300ms var(--ease)}
.lc-opt:hover:not([disabled]){border-color:var(--accent)}.lc-opt.ok{border-color:#15803d;background:#e8f6ee}.lc-opt.bad{border-color:#b42318;background:#fdecea}
.lc-fb{font-weight:600;margin:16px 0 12px}.lc-fb.ok{color:#15803d}.lc-fb.bad{color:#b42318}
.lc-done{padding:32px;text-align:center}.lc-score{font-size:48px;line-height:48px;font-weight:700;color:var(--accent)}
.lc-note{margin:8px 0}
.lc-games{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}.lc-gcard{display:flex;gap:16px;align-items:center;padding:16px;text-align:left;font:inherit;color:var(--ink);background:var(--surface);cursor:pointer}.lc-gcard b{display:block;font-size:18px;line-height:28px}.lc-gcard small{color:var(--muted)}
.lc-pairs{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}.lc-pc{min-height:72px;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:16px;font-weight:600;cursor:pointer;transition:transform 300ms var(--ease),border-color 300ms var(--ease),background-color 300ms var(--ease)}.lc-pc small{display:block;font-weight:400;color:var(--muted);font-size:12px}.lc-pc.sel{border-color:var(--accent);background:var(--accent-soft)}.lc-pc.ok{border-color:#15803d;background:#e8f6ee;opacity:.7}.lc-pc.bad{border-color:#b42318;background:#fdecea}
.lc-rhead{display:flex;justify-content:space-between;font-weight:600;margin-bottom:8px}.lc-rain{position:relative;height:min(340px,42vh);border-radius:16px;overflow:hidden;background:#0f1b3d;transition:background-color 200ms}.lc-rain.hurt{background:#5a1820}
.lc-drop{position:absolute;top:0;max-width:44%;padding:8px 12px;border-radius:12px;background:#fff;color:#0f172a;text-align:center;box-shadow:0 6px 16px rgba(0,0,0,.25);transition:opacity 250ms,transform 250ms}.lc-drop b{display:block;font-size:15px;line-height:20px}.lc-drop span{display:block;font-size:14px;color:#1f4e9c}.lc-drop small{display:block;font-family:ui-monospace,monospace;color:#5b6474;letter-spacing:2px}.lc-drop.pop{opacity:0}
.lc-rin{margin-top:8px;width:100%;font-size:18px;padding:12px 16px;border-radius:12px;border:2px solid var(--accent)}

@media(max-width:600px){.lc-w{grid-template-columns:44px 1fr}.lc-wm{grid-column:2}#lc-modal .lc-box{padding:24px}}`;
  document.head.appendChild(css);

  /* ---------- register the view ---------- */
  if (typeof VIEWS !== "undefined" && !VIEWS.some(x => x[0] === "langs")) {
    VIEWS.push(["langs", "Languages", '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>']);
    const lib = document.getElementById("v-library"); if (lib && !document.getElementById("v-langs")) { const sec = document.createElement("section"); sec.className = "view"; sec.id = "v-langs"; sec.setAttribute("aria-label", "Language center"); lib.parentNode.insertBefore(sec, lib); }
    if (typeof render === "function") { const base = render; render = function () { base.apply(this, arguments); if (location.hash.slice(1) === "langs") draw(); }; }
  }
  window.addEventListener("hashchange", () => { if (location.hash.slice(1) === "langs") draw(); });
  window.LANGCENTER = { draw, L, T, TOPICS, askNative };
})();
