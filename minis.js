/* Special lessons ("mini lessons") that the teacher can assign as tasks. Created by Teacher Dario. */
(function () {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const hasS = () => typeof S !== "undefined" && S;
  const doSave = () => { try { if (window.save) window.save(); else if (typeof save === "function") save(); } catch (e) { } };
  const norm = s => String(s || "").toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, " ").replace(/\s*([?.!,])\s*/g, "$1").replace(/[.!]+$/, "").trim();
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const say = t => { try { if (window.SAY) return SAY(t); speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = .9; speechSynthesis.speak(u); } catch (e) { } };

  /* ---------------- lesson content ---------------- */
  const B = (en, es) => `<div class="mn-bi"><div class="mn-en">${en}</div><div class="mn-es">🇲🇽 ${es}</div></div>`;
  const T = (head, rows) => `<div class="mn-tw"><table class="mn-t"><thead><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const EX = list => `<ul class="mn-ex">${list.map(x => `<li><span>${x[0]}</span>${x[1] ? `<em>${x[1]}</em>` : ""}<button type="button" class="mn-say" data-say="${esc(x[0].replace(/<[^>]+>/g, ""))}" aria-label="Listen">🔊</button></li>`).join("")}</ul>`;
  const TIP = (en, es) => `<div class="mn-tip">💡 <b>${en}</b><br><span>${es}</span></div>`;

  const PS = {
    id: "ps", em: "⏰", level: "A1",
    title: "The Present Simple: my daily routine", es: "El presente simple: mi rutina diaria",
    intro: ["Learn to talk about your routine, your likes, and to ask and answer questions with the present simple.", "Aprende a hablar de tu rutina y de lo que te gusta, y a hacer y contestar preguntas con el presente simple."],
    sections: [
      { h: "1. What is the present simple?", hes: "¿Qué es el presente simple?", body:
        B("We use the present simple for <b>routines and habits</b> (things we do every day), <b>facts</b> (things that are always true) and <b>likes and dislikes</b>.", "Usamos el presente simple para <b>rutinas y hábitos</b> (lo que hacemos todos los días), <b>hechos</b> (cosas que siempre son verdad) y <b>gustos</b>.") +
        EX([["I <b>get up</b> at 7:00 every day.", "Me levanto a las 7:00 todos los días. (rutina)"], ["Water <b>boils</b> at 100 °C.", "El agua hierve a 100 °C. (hecho)"], ["Tom <b>loves</b> pizza.", "A Tom le encanta la pizza. (gusto)"]]) },
      { h: "2. Affirmative sentences", hes: "Oraciones afirmativas", body:
        B("With <b>I, you, we, they</b> the verb doesn't change. With <b>he, she, it</b> (one person or thing) we add <b>-s</b> or <b>-es</b> to the verb.", "Con <b>I, you, we, they</b> el verbo no cambia. Con <b>he, she, it</b> (una persona o cosa) agregamos <b>-s</b> o <b>-es</b> al verbo.") +
        T(["Subject · Sujeto", "Verb · Verbo", "Example · Ejemplo"], [["I / You / We / They", "work", "I <b>work</b> in an office."], ["He / She / It", "work<b>s</b>", "She <b>works</b> in a hospital."], ["My mom (= she)", "cook<b>s</b>", "My mom <b>cooks</b> dinner."], ["My friends (= they)", "play", "My friends <b>play</b> soccer."]]) +
        TIP("He, she, it → add -s. This is the most important rule!", "He, she, it → agrega -s. ¡Es la regla más importante!") },
      { h: "3. Spelling rules for he / she / it", hes: "Reglas de ortografía con he / she / it", body:
        B("How do we add the -s? It depends on how the verb ends.", "¿Cómo agregamos la -s? Depende de cómo termina el verbo.") +
        T(["Rule · Regla", "Examples · Ejemplos"], [
          ["Most verbs: <b>+ s</b><br><small>La mayoría: + s</small>", "work → work<b>s</b>, eat → eat<b>s</b>, read → read<b>s</b>, live → live<b>s</b>"],
          ["Verbs ending in <b>-s, -ss, -sh, -ch, -x, -o</b>: <b>+ es</b><br><small>Terminan en -s, -ss, -sh, -ch, -x, -o: + es</small>", "watch → watch<b>es</b>, wash → wash<b>es</b>, kiss → kiss<b>es</b>, fix → fix<b>es</b>, go → go<b>es</b>, do → do<b>es</b>"],
          ["Consonant + <b>y</b>: change y → <b>ies</b><br><small>Consonante + y: cambia y → ies</small>", "study → stud<b>ies</b>, cry → cr<b>ies</b>, fly → fl<b>ies</b>"],
          ["Vowel + <b>y</b>: <b>+ s</b><br><small>Vocal + y: + s</small>", "play → play<b>s</b>, buy → buy<b>s</b>, enjoy → enjoy<b>s</b>"],
          ["Irregular: <b>have → has</b><br><small>Irregular: have → has</small>", "I <b>have</b> breakfast. → She <b>has</b> breakfast."]]) +
        TIP("Say it: watches /ɪz/, studies /iz/, goes /oʊz/, does /dʌz/, has /hæz/.", "Pronunciación: watches /ɪz/, studies /iz/, goes /oʊz/, does /dʌz/, has /hæz/.") },
      { h: "4. Negative sentences", hes: "Oraciones negativas", body:
        B("Use <b>don't</b> (do not) with I, you, we, they and <b>doesn't</b> (does not) with he, she, it. After don't/doesn't the verb has <b>no -s</b>.", "Usa <b>don't</b> (do not) con I, you, we, they y <b>doesn't</b> (does not) con he, she, it. Después de don't/doesn't el verbo va <b>sin -s</b>.") +
        T(["Subject", "", "Verb", "Example"], [["I / You / We / They", "<b>don't</b>", "work", "We <b>don't work</b> on Sundays."], ["He / She / It", "<b>doesn't</b>", "work", "He <b>doesn't work</b> on Sundays."]]) +
        TIP("✗ She doesn't works. → ✓ She doesn't work.", "La -s ya está en doesn't, ¡no la repitas en el verbo!") },
      { h: "5. Questions and short answers", hes: "Preguntas y respuestas cortas", body:
        B("Put <b>Do</b> or <b>Does</b> at the start. The verb has no -s. Answer with <b>Yes, I do / No, I don't</b> or <b>Yes, she does / No, she doesn't</b>.", "Pon <b>Do</b> o <b>Does</b> al inicio. El verbo va sin -s. Contesta con <b>Yes, I do / No, I don't</b> o <b>Yes, she does / No, she doesn't</b>.") +
        T(["Question · Pregunta", "Yes", "No"], [["<b>Do</b> you like milk?", "Yes, I <b>do</b>.", "No, I <b>don't</b>."], ["<b>Do</b> they walk to school?", "Yes, they <b>do</b>.", "No, they <b>don't</b>."], ["<b>Does</b> he play soccer?", "Yes, he <b>does</b>.", "No, he <b>doesn't</b>."], ["<b>Does</b> your mom work?", "Yes, she <b>does</b>.", "No, she <b>doesn't</b>."]]) },
      { h: "6. Question words", hes: "Palabras para preguntar", body:
        B("Wh- questions: <b>question word + do/does + subject + verb</b>. With the verb <b>be</b> we don't use do/does: <i>What <b>is</b> your favorite fruit?</i>", "Preguntas con Wh-: <b>palabra interrogativa + do/does + sujeto + verbo</b>. Con el verbo <b>be</b> no usamos do/does: <i>What <b>is</b> your favorite fruit?</i>") +
        T(["Word · Palabra", "Asks about · Pregunta por", "Example → Answer"], [
          ["What", "qué / cuál", "What <b>do</b> you do on Saturdays? → I play soccer."],
          ["What time", "a qué hora", "What time <b>does</b> she go to bed? → At 10:00 p.m."],
          ["When", "cuándo", "When <b>do</b> you study? → In the afternoon."],
          ["Where", "dónde", "Where <b>does</b> your mom go shopping? → At the market."],
          ["Who", "quién", "Who <b>do</b> you live with? → With my parents."],
          ["How", "cómo", "How <b>do</b> you get to school? → By bus."],
          ["How often", "con qué frecuencia", "How often <b>do</b> you see your friends? → Sometimes."],
          ["How many", "cuántos (se cuentan)", "How many T-shirts <b>do</b> you want? → Three."],
          ["How much", "cuánto (precio / no se cuenta)", "How much <b>is</b> the jacket? → 300 pesos."],
          ["What size", "qué talla", "What size <b>do</b> you need? → Medium."]]) },
      { h: "7. Frequency: how often?", hes: "Frecuencia: ¿qué tan seguido?", body:
        B("Adverbs of frequency go <b>before</b> the main verb, but <b>after</b> the verb <b>be</b>.", "Los adverbios de frecuencia van <b>antes</b> del verbo principal, pero <b>después</b> del verbo <b>be</b>.") +
        T(["Adverb", "%", "Example"], [["always · siempre", "100%", "I <b>always</b> have breakfast."], ["usually · normalmente", "80%", "She <b>usually</b> walks to school."], ["often · a menudo", "60%", "We <b>often</b> watch movies."], ["sometimes · a veces", "40%", "He <b>sometimes</b> plays video games."], ["rarely · casi nunca", "10%", "I <b>rarely</b> eat fast food."], ["never · nunca", "0%", "They <b>never</b> drink coffee."]]) +
        EX([["I am <b>never</b> late.", "Nunca llego tarde. (después de be)"], ["She <b>always</b> gets up early.", "Ella siempre se levanta temprano. (antes del verbo)"]]) +
        B("Other expressions go at the <b>end</b>: <i>every day, every Monday, once a week, twice a week, three times a month, on weekends</i>.", "Otras expresiones van al <b>final</b>: <i>every day (todos los días), once a week (una vez a la semana), twice a week (dos veces), on weekends (los fines de semana)</i>.") },
      { h: "8. Time and days of the week", hes: "La hora y los días de la semana", body:
        T(["Preposition", "Use · Uso", "Example"], [["<b>at</b>", "hours · horas, night", "<b>at</b> 7:00, <b>at</b> half past six, <b>at</b> night"], ["<b>on</b>", "days · días", "<b>on</b> Monday, <b>on</b> Saturdays, <b>on</b> weekends"], ["<b>in</b>", "parts of the day · partes del día", "<b>in</b> the morning, <b>in</b> the afternoon, <b>in</b> the evening"]]) +
        B("Days of the week always start with a <b>capital letter</b>: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday.", "Los días de la semana siempre empiezan con <b>mayúscula</b> en inglés: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday.") +
        EX([["It's seven o'clock. (7:00)", ""], ["It's half past seven. (7:30)", ""], ["It's a quarter past seven. (7:15)", ""], ["It's a quarter to eight. (7:45)", ""]]) },
      { h: "9. Likes and dislikes", hes: "Gustos", body:
        B("Use <b>love, like, don't like, hate</b> + a noun or a verb with <b>-ing</b>. With he/she/it: <b>loves, likes, doesn't like, hates</b>.", "Usa <b>love, like, don't like, hate</b> + un sustantivo o un verbo con <b>-ing</b>. Con he/she/it: <b>loves, likes, doesn't like, hates</b>.") +
        T(["😍", "🙂", "😕", "😖"], [["love · me encanta", "like · me gusta", "don't like · no me gusta", "hate · odio"], ["Tom <b>loves</b> pizza.", "Tom <b>likes</b> bananas.", "Tom <b>doesn't like</b> milk.", "Tom <b>hates</b> onions."]]) +
        EX([["I love <b>playing</b> soccer.", "Me encanta jugar fútbol."], ["She doesn't like <b>cooking</b>.", "A ella no le gusta cocinar."]]) },
      { h: "10. My daily routine", hes: "Mi rutina diaria", body:
        B("Useful routine verbs:", "Verbos útiles para la rutina:") +
        T(["English", "Español", "English", "Español"], [["get up", "levantarse", "have lunch", "comer"], ["take a shower", "bañarse", "do homework", "hacer la tarea"], ["get dressed", "vestirse", "go shopping", "ir de compras"], ["have breakfast", "desayunar", "watch TV", "ver la tele"], ["go to school", "ir a la escuela", "have dinner", "cenar"], ["brush my teeth", "lavarme los dientes", "go to bed", "acostarse"]]) +
        B("A complete sentence about your routine has: <b>activity + frequency + hour + day(s)</b>.", "Una oración completa sobre tu rutina tiene: <b>actividad + frecuencia + hora + día(s)</b>.") +
        EX([["I <b>always</b> <b>get up</b> <b>at 6:30</b> <b>from Monday to Friday</b>.", "Siempre me levanto a las 6:30 de lunes a viernes."], ["I <b>usually</b> <b>go shopping</b> <b>at 5:00</b> <b>on Saturdays</b>.", "Normalmente voy de compras a las 5:00 los sábados."]]) +
        TIP("Answer questions with a complete (long) answer: How do you get to school? → I get to school by bus.", "Contesta con una respuesta completa (larga): How do you get to school? → I get to school by bus.") }
    ],
    sets: [
      { n: 1, t: "Spelling: he / she / it", es: "Ortografía: he / she / it", kind: "type", ins: ["Write the verb for he / she / it.", "Escribe el verbo para he / she / it."], q: [
        ["I play → She ___", ["plays"], "Vowel + y: + s."], ["I watch → He ___", ["watches"], "-ch: + es."], ["I study → She ___", ["studies"], "Consonant + y: y → ies."], ["I go → He ___", ["goes"], "-o: + es."], ["I have → She ___", ["has"], "Irregular: have → has."], ["I wash → He ___", ["washes"], "-sh: + es."],
        ["I fix → She ___", ["fixes"], "-x: + es."], ["I do → He ___", ["does"], "-o: + es."], ["I cry → The baby ___", ["cries"], "Consonant + y: y → ies."], ["I eat → My dog ___", ["eats"], "Most verbs: + s."], ["I kiss → She ___", ["kisses"], "-ss: + es."], ["I buy → My dad ___", ["buys"], "Vowel + y: + s."]] },
      { n: 2, t: "Choose the correct option", es: "Elige la opción correcta", kind: "mc", ins: ["Choose the correct word.", "Elige la palabra correcta."], q: [
        ["My sister ___ coffee every morning.", ["drink", "drinks", "drinking"], 1, "My sister = she → drinks."], ["They ___ to school by bus.", ["go", "goes", "going"], 0, "They → go (no -s)."], ["He ___ like vegetables.", ["don't", "doesn't", "isn't"], 1, "He → doesn't."],
        ["___ you get up at 7:00?", ["Do", "Does", "Are"], 0, "You → Do."], ["___ your mom work on Saturdays?", ["Do", "Does", "Is"], 1, "Your mom = she → Does."], ["We ___ watch TV in the morning.", ["doesn't", "don't", "not"], 1, "We → don't."],
        ["Does Ana play soccer? — Yes, she ___.", ["does", "do", "plays"], 0, "Short answer: Yes, she does."], ["I ___ late. (never)", ["never am", "am never", "never be"], 1, "With be, the adverb goes after: I am never late."], ["She ___ breakfast at 7:00. (always)", ["always has", "has always", "always have"], 0, "Adverb before the verb, and she → has."],
        ["My class starts ___ 8:00.", ["on", "in", "at"], 2, "Hours: at."], ["We have English ___ Mondays.", ["in", "on", "at"], 1, "Days: on."], ["I do my homework ___ the afternoon.", ["at", "on", "in"], 2, "Parts of the day: in."]] },
      { n: 3, t: "Complete with only one word", es: "Completa con una sola palabra", kind: "type", ins: ["Write only ONE word in each blank. Read the answer to help you.", "Escribe solo UNA palabra en cada espacio. Lee la respuesta para ayudarte."], q: [
        ["How ___ T-shirts do you want? — I want three T-shirts.", ["many"], "Things we count: How many."], ["What ___ does your friend have breakfast? — At 7:30.", ["time"], "Hours: What time."], ["___ do you go to school? — From Monday to Friday.", ["when"], "Days / moment: When."],
        ["What ___ you usually do on Saturdays? — I play soccer.", ["do"], "You → do."], ["How ___ do you see your friends? — Sometimes.", ["often"], "Frequency: How often."], ["What ___ your favorite fruit? — Bananas.", ["is"], "With be: What is…?"],
        ["How ___ you go to school? — By bus.", ["do"], "You → do."], ["What time ___ your brother go to bed? — At 10:00 p.m.", ["does"], "Your brother = he → does."], ["___ does your mother go shopping? — At the supermarket.", ["where"], "Places: Where."],
        ["What ___ of jacket do you need? — Medium.", ["size"], "Small, medium, large: What size."], ["How ___ is the jacket? — It's 300 pesos.", ["much"], "Price: How much."], ["___ do you live with? — With my parents.", ["who"], "People: Who."]] },
      { n: 4, t: "Likes and dislikes", es: "Gustos", kind: "mc", ins: ["Look at the face and choose. 😍 love · 🙂 like · 😕 don't like · 😖 hate", "Mira la carita y elige. 😍 love · 🙂 like · 😕 don't like · 😖 hate"], q: [
        ["Tom 😍 🍕 → Tom ___ pizza.", ["loves", "likes", "doesn't like", "hates"], 0, "😍 = loves (he → -s)."], ["Tom 😖 🧅 → Tom ___ onions.", ["loves", "like", "doesn't like", "hates"], 3, "😖 = hates."], ["Tom 🙂 🍌 → Tom ___ bananas.", ["love", "likes", "doesn't likes", "hate"], 1, "🙂 = likes."],
        ["Tom 😕 🥛 → Tom ___ milk.", ["don't like", "doesn't like", "doesn't likes", "not like"], 1, "He → doesn't like (no -s on like)."], ["Tom 😍 🍦 → Tom ___ ice cream.", ["love", "loves", "loving", "is love"], 1, "He → loves."], ["Tom 😕 ☕ → Tom ___ coffee.", ["likes", "hates", "doesn't like", "don't like"], 2, "😕 = doesn't like."],
        ["I 😖 🐟 → I ___ fish.", ["hate", "hates", "hating", "don't hate"], 0, "I → hate (no -s)."], ["We 🙂 🍎 → We ___ apples.", ["likes", "like", "liking", "doesn't like"], 1, "We → like."], ["My sisters 😍 🍫 → They ___ chocolate.", ["loves", "love", "doesn't love", "is love"], 1, "They → love."],
        ["She 😍 (cook) → She loves ___.", ["cook", "cooks", "cooking", "to cooks"], 2, "love + verb-ing: cooking."], ["Do you like orange juice? 🙂 → Yes, I ___.", ["like", "do", "does", "am"], 1, "Short answer: Yes, I do."], ["Does Tom like milk? 😕 → No, he ___.", ["don't", "doesn't", "isn't", "not"], 1, "Short answer: No, he doesn't."]] },
      { n: 5, t: "Build the sentence + write your routine", es: "Arma la oración + escribe tu rutina", kind: "build", ins: ["Tap the words in the correct order. Then write about your routine.", "Toca las palabras en el orden correcto. Después escribe sobre tu rutina."], q: [
        [["I", "always", "get up", "at 6:30."], ["I always get up at 6:30."], "Adverb before the verb; time at the end."],
        [["What time", "does", "she", "go to bed?"], ["What time does she go to bed?"], "Question word + does + subject + verb."],
        [["He", "never", "drinks", "coffee."], ["He never drinks coffee."], "Never before the verb."],
        [["I", "get to school", "by bus."], ["I get to school by bus."], "Long answer to: How do you get to school?"],
        [["My mother", "goes", "shopping", "once a week."], ["My mother goes shopping once a week."], "Once a week goes at the end."],
        [["We", "don't", "study", "on Sundays."], ["We don't study on Sundays.", "On Sundays we don't study."], "We → don't + verb."],
        [["Does", "your brother", "play", "video games?"], ["Does your brother play video games?"], "Does + subject + verb (no -s)."],
        [["I", "usually", "clean", "my room", "on Saturdays."], ["I usually clean my room on Saturdays.", "On Saturdays I usually clean my room."], "Adverb before the verb; day at the end."]],
        write: ["Write 4 sentences about your daily routine. Mention: activity, frequency, hour and day(s) of the week.", "Escribe 4 oraciones sobre tu rutina diaria. Menciona: actividad, frecuencia, hora y día(s) de la semana.", "I always get up at 6:30 from Monday to Friday."] }
    ]
  };
  const LIST = [PS];

  /* ---------------- styles ---------------- */
  const css = `#mn{position:fixed;inset:0;z-index:55;background:var(--bg,#f5f7fb);overflow:auto;-webkit-overflow-scrolling:touch}
#mn .mn-in{max-width:880px;margin:0 auto;padding:14px 14px 90px}
#mn .mn-top{position:sticky;top:0;z-index:2;background:var(--bg,#f5f7fb);display:flex;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line,#e3e7ee);margin-bottom:12px}
#mn .mn-top b{margin-right:auto;font-size:1rem}
#mn h1{font-size:1.6rem;line-height:1.2;margin:4px 0}#mn h2{font-size:1.25rem;margin:0 0 8px}#mn .mn-sub{color:var(--muted,#5d6779);margin:0 0 10px}
#mn .mn-card{background:var(--surface,#fff);border:1px solid var(--line,#e3e7ee);border-radius:14px;padding:16px;margin:0 0 14px}
#mn .mn-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 14px}#mn .mn-tabs button{border:1px solid var(--line,#e3e7ee);background:var(--surface,#fff);border-radius:999px;padding:8px 12px;font:inherit;font-weight:600;cursor:pointer}
#mn .mn-tabs button[aria-pressed=true]{background:#2f5bea;color:#fff;border-color:#2f5bea}#mn .mn-tabs .ok{background:#e6f6ec;border-color:#9bd8b0}
#mn .mn-bi{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:8px 0}#mn .mn-es{color:#5a4a00;background:#fff8dd;border-radius:10px;padding:8px 10px;font-size:.95rem}
@media(max-width:640px){#mn .mn-bi{grid-template-columns:1fr}}
#mn .mn-tw{overflow-x:auto}#mn .mn-t{border-collapse:collapse;width:100%;margin:8px 0;font-size:.94rem}#mn .mn-t th,#mn .mn-t td{border:1px solid var(--line,#e3e7ee);padding:7px 9px;text-align:left;vertical-align:top}#mn .mn-t th{background:#eef2ff}
#mn .mn-ex{list-style:none;padding:0;margin:8px 0}#mn .mn-ex li{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;padding:6px 0;border-bottom:1px dashed var(--line,#e3e7ee)}#mn .mn-ex em{color:var(--muted,#5d6779);font-size:.9rem}
#mn .mn-say{border:0;background:#eef2ff;border-radius:8px;cursor:pointer;padding:2px 7px;margin-left:auto}
#mn .mn-tip{background:#eaf7ff;border-left:4px solid #2f8fea;border-radius:0 10px 10px 0;padding:9px 12px;margin:10px 0}#mn .mn-tip span{color:#36506b}
#mn .mn-q{border:1px solid var(--line,#e3e7ee);border-radius:12px;padding:12px;margin:0 0 10px;background:var(--surface,#fff)}
#mn .mn-q.r{border-color:#1f9d55;background:#f6fdf8}#mn .mn-q.w{border-color:#d64545;background:#fff8f8}
#mn .mn-qt{font-weight:600;margin-bottom:8px}#mn .mn-n{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#eef2ff;color:#2f5bea;font-size:.85rem;margin-right:6px}
#mn .mn-op{display:flex;flex-wrap:wrap;gap:8px}#mn .mn-op label{border:1.5px solid var(--line,#e3e7ee);border-radius:10px;padding:8px 12px;cursor:pointer}#mn .mn-op input{position:absolute;opacity:0;width:1px}#mn .mn-op label:has(input:checked){border-color:#2f5bea;background:#eef2ff;font-weight:700}
#mn input.mn-in2,#mn textarea{font:inherit;padding:9px 11px;border:1.5px solid var(--line,#e3e7ee);border-radius:10px;width:100%;max-width:340px;background:#fff;color:inherit}#mn textarea{max-width:none;min-height:130px}
#mn .mn-fb{margin-top:8px;font-size:.93rem}#mn .mn-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#mn .mn-chips button{border:1.5px solid #c9d3ff;background:#f3f6ff;border-radius:9px;padding:6px 10px;font:inherit;cursor:pointer}
#mn .mn-line{min-height:42px;border:1.5px dashed #9fb0ff;border-radius:10px;padding:5px;display:flex;flex-wrap:wrap;gap:6px;background:#fff}#mn .mn-line button{border:0;background:#2f5bea;color:#fff;border-radius:9px;padding:6px 10px;font:inherit;cursor:pointer}
#mn .mn-btn{display:inline-block;border:0;background:#2f5bea;color:#fff;border-radius:10px;padding:11px 18px;font:inherit;font-weight:700;cursor:pointer}#mn .mn-btn.g{background:#eef2ff;color:#2f5bea}
#mn .mn-res{display:flex;gap:16px;align-items:center;flex-wrap:wrap;border:2px solid #2f5bea;border-radius:14px;padding:14px;background:#fff;margin-top:10px}#mn .mn-big{font-size:2.3rem;font-weight:800}
#mn .mn-sets{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}#mn .mn-set{border:1px solid var(--line,#e3e7ee);border-radius:12px;padding:12px;background:var(--surface,#fff)}
#mn .good{color:#1f9d55}#mn .ok{color:#c98a00}#mn .low{color:#d64545}`;

  /* ---------------- state ---------------- */
  let L = null, tab = "learn", preview = false, root = null;
  const store = () => { if (!hasS()) return null; S.mini = S.mini || {}; S.mini[L.id] = S.mini[L.id] || { r: {}, w: "" }; return S.mini[L.id]; };
  const cls = p => p >= 80 ? "good" : p >= 60 ? "ok" : "low";
  function setAct(l) { window.TD_ACT = l ? { v: "mini", l } : null; try { window.TRACK && TRACK.bump(); } catch (e) { } }

  function open(id, opt) {
    L = LIST.find(x => x.id === id) || LIST[0]; preview = !!(opt && opt.preview) || !!window.TD_TEACHER; tab = "learn";
    if (!document.getElementById("mn-css")) { const st = document.createElement("style"); st.id = "mn-css"; st.textContent = css; document.head.appendChild(st); }
    root = document.getElementById("mn"); if (!root) { root = document.createElement("div"); root.id = "mn"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); document.body.appendChild(root); root.addEventListener("click", onClick); }
    document.body.style.overflow = "hidden"; draw(); setAct(L.title.split(":")[0] + " · Lesson");
  }
  function close() { if (root) root.remove(); root = null; document.body.style.overflow = ""; if (window.__prevPop) { window.__prevPop = false; const pp = document.getElementById("pop"); if (pp) pp.hidden = false; } setAct(null); }
  function draw() {
    const R = (store() || { r: {} }).r;
    const tabs = [["learn", "📖 Lesson · Lección"]].concat(L.sets.map(s => ["s" + s.n, (R[s.n] ? "✅ " : "✏️ ") + "Set " + s.n]));
    let body = "";
    if (tab === "learn") body = `<div class="mn-card"><h1>${L.em} ${esc(L.title)}</h1><p class="mn-sub">${esc(L.es)} · Level ${L.level}</p>${B(L.intro[0], L.intro[1])}${preview ? `<p class="mn-sub">👀 Teacher preview: answers are not saved.</p>` : ""}</div>` +
      L.sections.map(s => `<div class="mn-card"><h2>${s.h} <span class="mn-sub" style="font-weight:500">· ${s.hes}</span></h2>${s.body}</div>`).join("") +
      `<div class="mn-card"><h2>✏️ Practice · Práctica</h2><p class="mn-sub">Do the 5 sets. Your teacher sees your scores. · Haz los 5 ejercicios. Tu maestro ve tus calificaciones.</p><div class="mn-sets">${L.sets.map(s => { const r = R[s.n]; return `<div class="mn-set"><b>Set ${s.n} · ${esc(s.t)}</b><br><span class="mn-sub">${esc(s.es)}</span><p>${r ? `Best: <b class="${cls(r.best)}">${r.best}%</b> · ${r.tries} ${r.tries === 1 ? "try" : "tries"}` : "Not done yet · Sin hacer"}</p><button class="mn-btn ${r ? "g" : ""}" type="button" data-mn="tab" data-v="s${s.n}">${r ? "Try again · Otra vez" : "Start · Empezar"}</button></div>`; }).join("")}</div></div>`;
    else body = setHtml(L.sets.find(s => "s" + s.n === tab));
    root.innerHTML = `<div class="mn-in"><div class="mn-top"><b>${L.em} ${esc(L.title.split(":")[0])}</b><button class="mn-btn g" type="button" data-mn="close">✕ Close · Cerrar</button></div>
      <div class="mn-tabs">${tabs.map(t => `<button type="button" data-mn="tab" data-v="${t[0]}" aria-pressed="${t[0] === tab}" class="${t[1].startsWith("✅") ? "ok" : ""}">${t[1]}</button>`).join("")}</div>${body}</div>`;
    root.scrollTop = 0; if (tab !== "learn") { setAct(L.title.split(":")[0] + " · Set " + tab.slice(1)); wireBuild(); }
  }
  let CUR = null;
  function setHtml(s) {
    CUR = { s, order: s.kind === "build" ? s.q.map(q => shuffle(q[0].map((w, i) => i))) : null, picked: s.kind === "build" ? s.q.map(() => []) : null };
    const qh = s.q.map((q, i) => {
      if (s.kind === "type") return `<div class="mn-q" data-i="${i}"><div class="mn-qt"><span class="mn-n">${i + 1}</span>${esc(q[0]).replace("___", "<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>")}</div><input class="mn-in2" name="q${i}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Type your answer · Escribe"><div class="mn-fb" hidden></div></div>`;
      if (s.kind === "mc") return `<div class="mn-q" data-i="${i}"><div class="mn-qt"><span class="mn-n">${i + 1}</span>${esc(q[0]).replace("___", "<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>")}</div><div class="mn-op">${q[1].map((o, j) => `<label><input type="radio" name="q${i}" value="${j}">${esc(o)}</label>`).join("")}</div><div class="mn-fb" hidden></div></div>`;
      return `<div class="mn-q" data-i="${i}"><div class="mn-qt"><span class="mn-n">${i + 1}</span>Build the sentence · Arma la oración</div><div class="mn-line" data-line="${i}"></div><div class="mn-chips" data-chips="${i}"></div><div class="mn-fb" hidden></div></div>`;
    }).join("");
    const w = s.write ? `<div class="mn-card"><h2>✍️ ${esc(s.write[0])}</h2><p class="mn-sub">${esc(s.write[1])}</p><p class="mn-sub">Example · Ejemplo: <i>${esc(s.write[2])}</i></p><textarea id="mn-w" placeholder="1. ...&#10;2. ...&#10;3. ...&#10;4. ...">${esc((store() || {}).w || "")}</textarea></div>` : "";
    return `<div class="mn-card"><h2>Set ${s.n} · ${esc(s.t)}</h2><p class="mn-sub">${esc(s.es)}</p>${B(s.ins[0], s.ins[1])}</div><div id="mn-qs">${qh}</div>${w}<p class="mn-sub" id="mn-err"></p><button class="mn-btn" type="button" data-mn="check" id="mn-go" style="width:100%;font-size:1.05rem">Check my answers · Revisar</button><div id="mn-res"></div>`;
  }
  function wireBuild() {
    if (!CUR || CUR.s.kind !== "build") return;
    CUR.s.q.forEach((q, i) => {
      const line = root.querySelector(`[data-line="${i}"]`), chips = root.querySelector(`[data-chips="${i}"]`); if (!line) return;
      line.innerHTML = CUR.picked[i].map((k, p) => `<button type="button" data-mn="un" data-i="${i}" data-p="${p}">${esc(q[0][k])}</button>`).join("");
      chips.innerHTML = CUR.order[i].filter(k => !CUR.picked[i].includes(k)).map(k => `<button type="button" data-mn="pick" data-i="${i}" data-k="${k}">${esc(q[0][k])}</button>`).join("");
    });
  }
  function check() {
    const s = CUR.s, f = root.querySelector("#mn-qs"); let score = 0, empty = 0; const wrong = [];
    s.q.forEach((q, i) => {
      const box = f.querySelector(`[data-i="${i}"]`); let ok = false, given = "", right = "";
      if (s.kind === "type") { given = box.querySelector("input").value; ok = q[1].map(norm).includes(norm(given)); right = q[1][0]; if (!given.trim()) empty++; }
      else if (s.kind === "mc") { const r = box.querySelector("input:checked"); given = r ? q[1][+r.value] : ""; ok = !!r && +r.value === q[2]; right = q[1][q[2]]; if (!r) empty++; }
      else { given = CUR.picked[i].map(k => q[0][k]).join(" "); ok = q[1].map(norm).includes(norm(given)); right = q[1][0]; if (!CUR.picked[i].length) empty++; }
      box.dataset.ok = ok ? "1" : "0"; box.dataset.given = given; box.dataset.right = right;
    });
    if (empty && !confirm(empty + " unanswered. Check anyway? · Faltan " + empty + ". ¿Revisar de todos modos?")) return;
    s.q.forEach((q, i) => {
      const box = f.querySelector(`[data-i="${i}"]`), ok = box.dataset.ok === "1"; box.classList.add(ok ? "r" : "w"); box.querySelectorAll("input,button").forEach(x => x.disabled = true);
      const why = s.kind === "mc" ? q[3] : q[2]; const fb = box.querySelector(".mn-fb"); fb.hidden = false;
      fb.innerHTML = (ok ? "✅ Correct! · ¡Correcto! " : "❌ Answer · Respuesta: <b>" + esc(box.dataset.right) + "</b>. ") + esc(why);
      if (ok) score++; else wrong.push({ q: s.kind === "build" ? q[1][0] : q[0], g: box.dataset.given, a: box.dataset.right });
    });
    const total = s.q.length, pct = Math.round(100 * score / total), wtxt = s.write ? (root.querySelector("#mn-w").value || "").trim() : "";
    const st = store(); let rec = null;
    if (st && !preview) {
      const prev = st.r[s.n]; rec = { score, total, pct, best: Math.max(pct, prev ? prev.best : 0), tries: (prev ? prev.tries : 0) + 1, at: Date.now(), wrong: wrong.slice(0, 12) };
      st.r[s.n] = rec; if (s.write) { st.w = wtxt; st.wAt = Date.now(); }
      const allDone = L.sets.every(x => st.r[x.n]);
      if (allDone && !st.doneAt) st.doneAt = Date.now();
      if (allDone) { S.taskDone = S.taskDone || {}; (window.TD_TASKS || []).filter(t => t.k === "mini" && t.v === L.id && !S.taskDone[t.id]).forEach(t => S.taskDone[t.id] = Date.now()); }
      doSave();
      try { window.TRACK && TRACK.done && TRACK.done("✏️", L.title.split(":")[0] + " · Set " + s.n + ": " + score + "/" + total + " (" + pct + "%)"); } catch (e) { }
      try { window.CHARMS && CHARMS.check && CHARMS.check(); } catch (e) { }
    }
    root.querySelector("#mn-go").remove();
    const st2 = store(), left = st2 ? L.sets.filter(x => !st2.r[x.n]).length : L.sets.length;
    root.querySelector("#mn-res").innerHTML = `<div class="mn-res"><div class="mn-big ${cls(pct)}">${score}/${total}</div><div><b>${pct}% · ${(score / total * 10).toFixed(1)}/10</b><br><span class="mn-sub">${preview ? "Preview · not saved" : "✓ Saved. Your teacher can see it. · Guardado. Tu maestro lo puede ver."}${!preview && s.write && wtxt ? " ✍️ Writing sent · Escrito enviado." : ""}${!preview ? (left ? ` · ${left} set${left > 1 ? "s" : ""} left · Faltan ${left}` : " · 🎉 All 5 sets done! Task completed. · ¡Terminaste los 5! Tarea completa.") : ""}</span></div>
      <div style="margin-left:auto;display:flex;gap:8px;flex-wrap:wrap"><button class="mn-btn" type="button" data-mn="tab" data-v="${tab}">↻ Try again · Otra vez</button>${s.n < L.sets.length ? `<button class="mn-btn g" type="button" data-mn="tab" data-v="s${s.n + 1}">Next set · Siguiente →</button>` : `<button class="mn-btn g" type="button" data-mn="tab" data-v="learn">📖 Lesson</button>`}</div></div>`;
    root.querySelector("#mn-res").scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function onClick(e) {
    const sb = e.target.closest("[data-say]"); if (sb) { say(sb.dataset.say); return; }
    const b = e.target.closest("[data-mn]"); if (!b) return; const a = b.dataset.mn;
    if (a === "close") close();
    if (a === "tab") { tab = b.dataset.v; draw(); }
    if (a === "check") check();
    if (a === "pick") { const i = +b.dataset.i; CUR.picked[i].push(+b.dataset.k); wireBuild(); }
    if (a === "un") { const i = +b.dataset.i; CUR.picked[i].splice(+b.dataset.p, 1); wireBuild(); }
  }
  /* teacher summary for the Progress window */
  function summary(st) {
    const M = (st && st.mini) || {}; return LIST.filter(l => M[l.id]).map(l => { const m = M[l.id]; const n = l.sets.filter(s => m.r[s.n]).length;
      return `<h3 style="margin-top:14px">${l.em} ${esc(l.title.split(":")[0])}: ${n}/${l.sets.length} sets${m.doneAt ? " · ✅ completed" : ""}</h3><div class="tl">${l.sets.map(s => { const r = m.r[s.n]; return `<div><span>Set ${s.n}</span><span>${esc(s.t)}</span><span>${r ? `best ${r.best}% · last ${r.score}/${r.total} · ${r.tries} ${r.tries === 1 ? "try" : "tries"}` : "not done"}</span></div>`; }).join("")}</div>${m.w ? `<p class="sub" style="margin-top:8px">✍️ <b>Writing:</b></p><p style="white-space:pre-wrap;background:#fff8dd;border-radius:10px;padding:10px">${esc(m.w)}</p>` : ""}`; }).join("");
  }
  window.MINI = { data: LIST, list: LIST.map(l => [l.id, l.level + " · " + l.title]), open, close, summary };
})();
