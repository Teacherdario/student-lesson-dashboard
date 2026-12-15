/* Teacher Dario · English 1 course · Unit 1: Myself (3 lessons). Original texts and exercises following the English 1 programme. */
(window.EN1_UNITS = window.EN1_UNITS || []).push({
  n: 1, en: "Myself", es: "Yo mismo", em: "🙋", c: "#3b5bdb",
  goal: ["Introduce yourself, talk about your family and describe your things.", "Presentarte, hablar de tu familia y describir tus cosas."],
  can: [
    ["I can greet people and say goodbye.", "Puedo saludar y despedirme."],
    ["I can say my name, age, nationality, job and phone number.", "Puedo decir mi nombre, edad, nacionalidad, trabajo y teléfono."],
    ["I can spell words and use numbers 0–100.", "Puedo deletrear palabras y usar los números del 0 al 100."],
    ["I can use the verb BE in affirmative, negative and questions.", "Puedo usar el verbo BE en afirmativo, negativo y preguntas."],
    ["I can talk about my family with possessive adjectives and 's.", "Puedo hablar de mi familia con adjetivos posesivos y 's."],
    ["I can use HAVE / HAS.", "Puedo usar HAVE / HAS."],
    ["I can describe objects with colors and adjectives.", "Puedo describir objetos con colores y adjetivos."],
    ["I can use this, that, these, those and possessive pronouns.", "Puedo usar this, that, these, those y los pronombres posesivos."]
  ],
  lessons: [
  /* ============================== 1.1 THIS IS ME ============================== */
  {
    id: "1.1", en: "This is me", es: "Este soy yo", em: "👋",
    topics: [
      ["Classroom language", "Lenguaje del salón", "Useful sentences to ask for help in class. Use them in English every day.", "Frases útiles para pedir ayuda en clase. Úsalas en inglés todos los días.",
        ["Can you repeat that, please? = ¿Puede repetirlo, por favor?", "How do you spell 'teacher'? = ¿Cómo se deletrea 'teacher'?", "How do you say 'mesa' in English? = ¿Cómo se dice 'mesa' en inglés?", "What does 'busy' mean? = ¿Qué significa 'busy'?", "May I come in? / May I go out? = ¿Puedo pasar? / ¿Puedo salir?"]],
      ["Hello and goodbye", "Saludos y despedidas", "Greetings change with the time of day: good morning (until 12), good afternoon (12–6 p.m.), good evening (after 6 p.m.). 'Good night' is only to say goodbye or before bed.", "Los saludos cambian con la hora: good morning (hasta las 12), good afternoon (12–6 p.m.), good evening (después de las 6 p.m.). 'Good night' solo es para despedirse o antes de dormir.",
        ["Hi! How are you? — I'm fine, thanks. And you?", "How's it going? — Not bad. / So-so.", "See you later! / See you tomorrow! / Take care!", "Have a nice day! — Thanks, you too."]],
      ["Meeting people", "Conocer gente", "To introduce someone say 'This is…'. The answer is 'Nice to meet you' and the reply is 'Nice to meet you too'.", "Para presentar a alguien di 'This is…'. Se responde 'Nice to meet you' y la otra persona dice 'Nice to meet you too'.",
        ["Ana, this is Mario. — Hi Mario, nice to meet you.", "Nice to meet you too."]],
      ["Names and the alphabet", "Nombres y el alfabeto", "First name = nombre, last name / surname = apellido. Practise the letters that are different in Spanish: A (ei), E (i), I (ai), G (yi), J (yei), H (eich), R (ar), W (dabliu), Y (uai).", "First name = nombre, last name / surname = apellido. Practica las letras que suenan diferente al español: A (ei), E (i), I (ai), G (yi), J (yei), H (eich), R (ar), W (dabliu), Y (uai).",
        ["What's your name? — My name is Laura.", "What's your last name? — Ortiz. O-R-T-I-Z.", "Sorry? How do you spell it?"]],
      ["Titles", "Títulos", "Mr. = man. Mrs. = married woman. Miss = single woman. Ms. = any woman (safe choice). Use titles with the LAST name: Mr. López, not Mr. Juan.", "Mr. = hombre. Mrs. = mujer casada. Miss = mujer soltera. Ms. = cualquier mujer (la opción segura). Se usan con el APELLIDO: Mr. López, no Mr. Juan.",
        ["Good morning, Mrs. Ramos.", "Are you married or single? — I'm single."]],
      ["Numbers 0–100", "Números 0–100", "13–19 end in -teen (stress at the end: thirTEEN). 20, 30… end in -ty (stress at the start: THIRty). Write a hyphen in 21–99: twenty-one.", "13–19 terminan en -teen (acento al final: thirTEEN). 20, 30… terminan en -ty (acento al inicio: THIRty). Escribe guion del 21 al 99: twenty-one.",
        ["13 thirteen ≠ 30 thirty", "45 = forty-five (not fourty)", "100 = one hundred"]],
      ["Personal information", "Información personal", "Say phone numbers one digit at a time; 0 = 'oh' or 'zero'. In e-mails: @ = at, . = dot, - = dash, _ = underscore, / = slash.", "Los teléfonos se dicen dígito por dígito; 0 = 'oh' o 'zero'. En correos: @ = at, . = dot, - = dash, _ = guion bajo (underscore), / = slash.",
        ["What's your phone number? — It's 444 812 0573.", "What's your e-mail address? — It's ana_ruiz@mail.com (ana underscore ruiz at mail dot com).", "How old are you? — I'm 19 (years old)."]],
      ["Where are you from?", "¿De dónde eres?", "Country (México) is a noun; nationality (Mexican) is an adjective. Both start with a capital letter in English.", "El país (México) es sustantivo; la nacionalidad (Mexican) es adjetivo. Los dos se escriben con mayúscula en inglés.",
        ["Where are you from? — I'm from Mexico. I'm Mexican.", "Is she from Brazil? — Yes, she's Brazilian."]],
      ["Jobs and A / AN", "Trabajos y A / AN", "In English you need a / an before a job: I'm a teacher (not 'I'm teacher'). Use AN before a vowel SOUND: an actor, an engineer, an hour.", "En inglés se necesita a / an antes de un trabajo: I'm a teacher (no 'I'm teacher'). Usa AN antes de SONIDO vocal: an actor, an engineer, an hour.",
        ["What do you do? — I'm a student.", "She's an artist. He's a police officer."]]
    ],
    grammar: [
      { t: "Verb BE (am / is / are)", es: "Verbo BE (ser / estar)", en: "BE means 'ser' and 'estar'. I → am · he / she / it → is · you / we / they → are. Use contractions when you speak.", ex: "BE significa 'ser' y 'estar'. I → am · he / she / it → is · you / we / they → are. Usa contracciones al hablar.",
        tbl: [["I", "am", "I'm", "I'm not"], ["You", "are", "You're", "You aren't"], ["He / She / It", "is", "He's / She's / It's", "He isn't"], ["We / They", "are", "We're / They're", "They aren't"]],
        eg: ["I'm a student. = Soy estudiante.", "She isn't from Peru. = Ella no es de Perú.", "We're 20. = Tenemos 20 años. (age uses BE!)"] },
      { t: "Questions with BE", es: "Preguntas con BE", en: "Put BE before the subject. Short answers repeat BE: Yes, I am. / No, I'm not. Never contract in a short 'yes' answer (Yes, I am — not Yes, I'm).", ex: "Pon BE antes del sujeto. Las respuestas cortas repiten BE: Yes, I am. / No, I'm not. No contraigas en un 'yes' corto (Yes, I am — no Yes, I'm).",
        tbl: [["Are you Mexican?", "Yes, I am.", "No, I'm not."], ["Is he a doctor?", "Yes, he is.", "No, he isn't."], ["Are they students?", "Yes, they are.", "No, they aren't."]],
        eg: ["Is your teacher from the US? = ¿Tu maestro es de EE. UU.?"] },
      { t: "Question words", es: "Palabras interrogativas", en: "What (qué / cuál) · Where (dónde) · Who (quién) · How (cómo) · How old (qué edad). Question word + BE + subject.", ex: "What (qué / cuál) · Where (dónde) · Who (quién) · How (cómo) · How old (qué edad). Palabra interrogativa + BE + sujeto.",
        tbl: [["What", "is", "your name?"], ["Where", "are", "you from?"], ["Who", "is", "she?"], ["How old", "are", "you?"], ["How", "are", "you?"]],
        eg: ["What's your nationality? = ¿Cuál es tu nacionalidad?"] },
      { t: "A / AN", es: "Artículo indefinido A / AN", en: "A before consonant sounds, AN before vowel sounds. It's about the sound, not the letter: a university (yu-), an hour (silent h).", ex: "A antes de sonido consonante, AN antes de sonido vocal. Importa el sonido, no la letra: a university (yu-), an hour (h muda).",
        tbl: [["a", "doctor, waiter, mechanic, university"], ["an", "actor, artist, engineer, hour"]], eg: ["He's an engineer. = Él es ingeniero."] }
    ],
    vocab: [
      ["Greetings and farewells", "Saludos y despedidas", [["Hello / Hi", "Hola", "👋"], ["Good morning", "Buenos días", "🌅"], ["Good afternoon", "Buenas tardes", "🌤️"], ["Good evening", "Buenas noches (al llegar)", "🌆"], ["Good night", "Buenas noches (al irse)", "🌙"], ["Goodbye / Bye", "Adiós", "🙋"], ["See you later", "Nos vemos luego", "⏳"], ["See you tomorrow", "Nos vemos mañana", "📅"], ["Take care", "Cuídate", "🤗"], ["Nice to meet you", "Mucho gusto", "🤝"], ["How are you?", "¿Cómo estás?", "🙂"], ["I'm fine, thanks", "Estoy bien, gracias", "😊"], ["Not bad", "Nada mal", "👌"], ["So-so", "Más o menos", "😐"], ["Thank you", "Gracias", "🙏"], ["You're welcome", "De nada", "😇"]]],
      ["Countries and nationalities", "Países y nacionalidades", [["Mexico – Mexican", "México – mexicano", "🇲🇽"], ["the US – American", "EE. UU. – estadounidense", "🇺🇸"], ["Canada – Canadian", "Canadá – canadiense", "🇨🇦"], ["Brazil – Brazilian", "Brasil – brasileño", "🇧🇷"], ["Peru – Peruvian", "Perú – peruano", "🇵🇪"], ["Spain – Spanish", "España – español", "🇪🇸"], ["France – French", "Francia – francés", "🇫🇷"], ["Germany – German", "Alemania – alemán", "🇩🇪"], ["Italy – Italian", "Italia – italiano", "🇮🇹"], ["the UK – British", "Reino Unido – británico", "🇬🇧"], ["Ireland – Irish", "Irlanda – irlandés", "🇮🇪"], ["China – Chinese", "China – chino", "🇨🇳"], ["Japan – Japanese", "Japón – japonés", "🇯🇵"], ["Russia – Russian", "Rusia – ruso", "🇷🇺"], ["Poland – Polish", "Polonia – polaco", "🇵🇱"], ["Turkey – Turkish", "Turquía – turco", "🇹🇷"], ["Australia – Australian", "Australia – australiano", "🇦🇺"]]],
      ["Jobs", "Trabajos", [["teacher", "maestro(a)", "🧑‍🏫"], ["student", "estudiante", "🎒"], ["doctor", "médico(a)", "🩺"], ["dentist", "dentista", "🦷"], ["actor / actress", "actor / actriz", "🎭"], ["artist", "artista", "🎨"], ["driver", "conductor(a)", "🚕"], ["farmer", "agricultor(a)", "🚜"], ["firefighter", "bombero(a)", "🧑‍🚒"], ["mechanic", "mecánico(a)", "🔧"], ["police officer", "policía", "👮"], ["sales assistant", "vendedor(a)", "🛍️"], ["secretary", "secretario(a)", "🗂️"], ["waiter / waitress", "mesero / mesera", "🍽️"], ["engineer", "ingeniero(a)", "👷"]]],
      ["Numbers", "Números", [["zero", "cero", "0️⃣"], ["eleven", "once", "11"], ["twelve", "doce", "12"], ["thirteen", "trece", "13"], ["fifteen", "quince", "15"], ["twenty", "veinte", "20"], ["twenty-one", "veintiuno", "21"], ["thirty", "treinta", "30"], ["forty", "cuarenta", "40"], ["fifty", "cincuenta", "50"], ["sixty", "sesenta", "60"], ["seventy", "setenta", "70"], ["eighty", "ochenta", "80"], ["ninety", "noventa", "90"], ["one hundred", "cien", "💯"]]],
      ["Personal information", "Información personal", [["first name", "nombre", "🪪"], ["last name", "apellido", "📛"], ["address", "dirección", "🏠"], ["phone number", "número de teléfono", "📱"], ["e-mail address", "correo electrónico", "📧"], ["age", "edad", "🎂"], ["single", "soltero(a)", "🧍"], ["married", "casado(a)", "💍"], ["at (@)", "arroba", "@"], ["dot (.)", "punto", "⚫"], ["underscore (_)", "guion bajo", "➖"]]],
      ["Classroom verbs", "Verbos del salón", [["listen", "escuchar", "👂"], ["read", "leer", "📖"], ["write", "escribir", "✍️"], ["open", "abrir", "📂"], ["close", "cerrar", "📕"], ["answer", "responder", "💬"], ["ask", "preguntar", "❓"], ["choose", "elegir", "☑️"], ["repeat", "repetir", "🔁"], ["spell", "deletrear", "🔤"]]]
    ],
    gq: [
      ["c", "I ___ a student.", ["am", "is", "are"], 0, "Con I siempre va AM."],
      ["c", "She ___ from Brazil.", ["am", "is", "are"], 1, "He / she / it → IS."],
      ["c", "They ___ my friends.", ["is", "am", "are"], 2, "We / you / they → ARE."],
      ["g", "We ___ (not / be) from Canada.", "aren't|are not|'re not", "Negativo: are not = aren't."],
      ["g", "___ you married? — No, I'm not.", "Are", "Pregunta: BE va antes del sujeto."],
      ["c", "Is he a doctor? — Yes, ___", ["he's.", "he is.", "is he."], 1, "En respuestas cortas con 'yes' no se contrae."],
      ["c", "___ old are you? — I'm 21.", ["What", "How", "Who"], 1, "La edad se pregunta con HOW OLD."],
      ["c", "___ is your teacher? — Mr. Smith.", ["Who", "Where", "How"], 0, "Para personas: WHO."],
      ["c", "___ are you from? — Peru.", ["What", "Where", "Who"], 1, "Lugar: WHERE."],
      ["c", "He's ___ engineer.", ["a", "an", "—"], 1, "Engineer empieza con sonido vocal → AN."],
      ["c", "My father is ___ farmer.", ["a", "an", "—"], 0, "Farmer empieza con consonante → A."],
      ["c", "I'm ___ 20 years old.", ["—", "have", "a"], 0, "La edad usa BE: I'm 20 (no 'I have 20')."],
      ["g", "My name ___ Andrea.", "is|'s", "My name = it → IS."],
      ["o", "from / you / are / where", "Where are you from?", "Palabra interrogativa + BE + sujeto + resto."],
      ["o", "is / last name / your / what", "What is your last name?", "What + is + your last name."],
      ["o", "not / I / married / am", "I am not married.", "Negativo: sujeto + am + not."],
      ["c", "Mrs. Lopez is ___.", ["single", "married", "a boy"], 1, "Mrs. = mujer casada."],
      ["c", "She is ___. (Japan)", ["Japan", "Japanese", "Japanish"], 1, "La nacionalidad de Japan es Japanese."]
    ],
    read: {
      t: "A new student", es: "Una nueva estudiante",
      text: ["Hi! My name is Valeria Cruz. I'm nineteen years old and I'm from San Luis Potosí, Mexico. I'm a student at the university and I'm in English 1. My e-mail address is vale_cruz@mail.com.", "My best friend in class is Kenji. He isn't Mexican, he's Japanese, but he lives in Mexico now. He's twenty-two. He's an engineer and he works in a car factory. Our teacher is Mrs. Bennett. She's American and she's very friendly."],
      tr: ["¡Hola! Me llamo Valeria Cruz. Tengo diecinueve años y soy de San Luis Potosí, México. Soy estudiante en la universidad y estoy en Inglés 1. Mi correo es vale_cruz@mail.com.", "Mi mejor amigo en clase es Kenji. No es mexicano, es japonés, pero ahora vive en México. Tiene veintidós años. Es ingeniero y trabaja en una fábrica de autos. Nuestra maestra es la Sra. Bennett. Es estadounidense y es muy amable."],
      q: [["tf", "Valeria is 19 years old.", true], ["tf", "Kenji is Mexican.", false], ["c", "What does Kenji do?", ["He's a student.", "He's an engineer.", "He's a teacher."], 1], ["c", "Where is Mrs. Bennett from?", ["the US", "Japan", "Mexico"], 0], ["tf", "Valeria's e-mail has an underscore.", true]]
    },
    listen: {
      t: "Nice to meet you", es: "Mucho gusto",
      lines: [["A", "Good morning! Are you in English 1?"], ["B", "Yes, I am. I'm Diego. Diego Herrera."], ["A", "Nice to meet you, Diego. I'm Sara. Sorry, how do you spell your last name?"], ["B", "H-E-R-R-E-R-A."], ["A", "Thanks. Where are you from?"], ["B", "I'm from Monterrey. And you?"], ["A", "I'm from Lima, Peru. I'm Peruvian."], ["B", "Cool! How old are you?"], ["A", "I'm twenty. What's your phone number?"], ["B", "It's 811 405 2370."]],
      q: [["c", "What is the boy's last name?", ["Herrera", "Ferrera", "Herrero"], 0], ["c", "Where is Sara from?", ["Monterrey", "Peru", "Spain"], 1], ["c", "How old is Sara?", ["12", "20", "22"], 1], ["c", "Diego's phone number ends in…", ["2370", "2307", "3270"], 0]]
    },
    speak: ["Hi, my name is …", "Nice to meet you.", "I'm from Mexico. I'm Mexican.", "I'm a student.", "How do you spell your name?", "What's your phone number?", "Can you repeat that, please?", "See you tomorrow!"],
    sprompt: ["Introduce yourself: name, age, city, nationality and job.", "Preséntate: nombre, edad, ciudad, nacionalidad y trabajo."],
    write: { en: "Write an e-mail to a new classmate. Say your name, age, where you are from, what you do and your e-mail address.", es: "Escribe un correo a un compañero nuevo. Di tu nombre, edad, de dónde eres, a qué te dedicas y tu correo.", model: "Hi Tom,\nMy name is Luis Medina. I'm 23 years old and I'm from Querétaro, Mexico. I'm a student and a waiter. My e-mail address is luis.medina@mail.com. Nice to meet you!\nLuis", words: ["name", "I'm", "from", "years old"], min: 30 }
  },
  /* ============================== 1.2 FAMILY LIFE ============================== */
  {
    id: "1.2", en: "Family life", es: "Vida familiar", em: "👨‍👩‍👧",
    topics: [
      ["Family members", "Miembros de la familia", "Many family words come in pairs (man / woman). 'Parents' = father + mother (NOT 'relatives'). 'Relatives' = all your family.", "Muchas palabras van en pares (hombre / mujer). 'Parents' = papá + mamá (no 'parientes'). 'Relatives' = todos tus parientes.",
        ["father – mother · brother – sister · son – daughter", "uncle – aunt · nephew – niece · grandfather – grandmother", "cousin = primo / prima (same word)"]],
      ["Subject pronouns", "Pronombres personales", "Subject pronouns go before the verb. In English the subject is ALWAYS needed: 'He is tall', not 'Is tall'.", "Los pronombres van antes del verbo. En inglés el sujeto SIEMPRE es necesario: 'He is tall', no 'Is tall'.",
        ["I, you, he, she, it, we, they", "Carlos is my uncle. He is a mechanic."]],
      ["Possessive adjectives", "Adjetivos posesivos", "my, your, his, her, its, our, their. They never change for plural: my brothers (not mys). HIS = de él, HER = de ella.", "my, your, his, her, its, our, their. No cambian en plural: my brothers (no 'mys'). HIS = de él, HER = de ella.",
        ["This is my sister. Her name is Ana.", "That's my grandfather. His name is José."]],
      ["Possessive 's", "Posesivo 's", "To say 'el auto de Pedro' say Pedro's car. Owner + 's + thing. For regular plurals add only ' : my parents' house.", "Para decir 'el auto de Pedro' di Pedro's car. Dueño + 's + cosa. En plurales regulares solo agrega ' : my parents' house.",
        ["Laura's brother = el hermano de Laura", "My cousin's name is Iván.", "Who's Rosa? — She's my mother's sister."]],
      ["Have / has", "Have / has", "HAVE = tener (possession, family). I / you / we / they have · he / she / it has. Negative: don't have / doesn't have. Question: Do you have…? / Does she have…?", "HAVE = tener (posesión, familia). I / you / we / they have · he / she / it has. Negativo: don't have / doesn't have. Pregunta: Do you have…? / Does she have…?",
        ["I have two brothers.", "She doesn't have children.", "Do you have a big family? — Yes, I do."]],
      ["And / but", "And / but", "AND adds information (y). BUT shows contrast (pero).", "AND agrega información (y). BUT muestra contraste (pero).",
        ["I have a sister and a brother.", "I have cousins, but I don't have nephews."]]
    ],
    grammar: [
      { t: "Possessive adjectives", es: "Adjetivos posesivos", en: "Each subject pronoun has a possessive adjective. It goes before a noun.", ex: "Cada pronombre tiene su adjetivo posesivo. Va antes de un sustantivo.",
        tbl: [["I", "my", "mi / mis"], ["you", "your", "tu / tus / su"], ["he", "his", "su (de él)"], ["she", "her", "su (de ella)"], ["it", "its", "su (de una cosa / animal)"], ["we", "our", "nuestro(a)"], ["they", "their", "su (de ellos)"]],
        eg: ["Their children are 5 and 8. = Sus hijos (de ellos) tienen 5 y 8.", "It's = it is ≠ its = su"] },
      { t: "Possessive case ('s)", es: "Caso posesivo ('s)", en: "Person + 's + thing. Plural ending in s: s' (the boys' room). Irregular plural: children's toys.", ex: "Persona + 's + cosa. Plural que termina en s: s' (el cuarto de los niños). Plural irregular: children's toys.",
        tbl: [["Ana's mother", "la mamá de Ana"], ["my parents' car", "el auto de mis papás"], ["the children's room", "el cuarto de los niños"]], eg: ["Who's Marta? — She's Luis's wife."] },
      { t: "HAVE / HAS", es: "HAVE / HAS (tener)", en: "Affirmative: have / has. Negative: don't / doesn't + have. Question: Do / Does + subject + have…?  After doesn't / does, ALWAYS 'have' (never 'has').", ex: "Afirmativo: have / has. Negativo: don't / doesn't + have. Pregunta: Do / Does + sujeto + have…? Después de doesn't / does SIEMPRE 'have' (nunca 'has').",
        tbl: [["I / you / we / they", "have", "don't have", "Do you have…?"], ["he / she / it", "has", "doesn't have", "Does she have…?"]], eg: ["My grandma has ten grandchildren.", "Does he have a sister? — No, he doesn't."] }
    ],
    vocab: [
      ["Family", "Familia", [["father / dad", "padre / papá", "👨"], ["mother / mom", "madre / mamá", "👩"], ["parents", "padres (papá y mamá)", "👫"], ["brother", "hermano", "👦"], ["sister", "hermana", "👧"], ["son", "hijo", "🧒"], ["daughter", "hija", "👧"], ["child / children", "niño / niños, hijo(s)", "🧒"], ["husband", "esposo", "🤵"], ["wife", "esposa", "👰"], ["grandfather", "abuelo", "👴"], ["grandmother", "abuela", "👵"], ["grandparents", "abuelos", "👴👵"], ["grandson", "nieto", "👶"], ["granddaughter", "nieta", "👶"], ["grandchildren", "nietos", "👶👶"], ["uncle", "tío", "🧔"], ["aunt", "tía", "👩‍🦱"], ["cousin", "primo / prima", "🧑‍🤝‍🧑"], ["nephew", "sobrino", "👦"], ["niece", "sobrina", "👧"], ["boy", "niño / muchacho", "👦"], ["girl", "niña / muchacha", "👧"], ["kid / kids", "niño(s) (informal)", "🧒"]]],
      ["Pronouns and possessives", "Pronombres y posesivos", [["I – my", "yo – mi", "🙋"], ["you – your", "tú – tu", "👉"], ["he – his", "él – su (de él)", "👨"], ["she – her", "ella – su (de ella)", "👩"], ["it – its", "eso – su (cosa)", "📦"], ["we – our", "nosotros – nuestro", "👥"], ["they – their", "ellos – su (de ellos)", "👪"]]],
      ["Connectors and verbs", "Conectores y verbos", [["and", "y", "➕"], ["but", "pero", "↔️"], ["have / has", "tener / tiene", "🤲"], ["live", "vivir", "🏡"], ["work", "trabajar", "💼"], ["housewife", "ama de casa", "🏠"], ["only child", "hijo(a) único(a)", "☝️"], ["twins", "gemelos", "👯"]]]
    ],
    gq: [
      ["c", "This is my sister. ___ name is Rosa.", ["His", "Her", "Their"], 1, "De ella → HER."],
      ["c", "Look at my grandfather. ___ name is Pablo.", ["His", "Her", "Its"], 0, "De él → HIS."],
      ["c", "We love ___ parents.", ["our", "we", "us"], 0, "Nosotros → OUR."],
      ["c", "My cousins live in Texas. ___ house is big.", ["There", "They're", "Their"], 2, "De ellos → THEIR (there = allí, they're = they are)."],
      ["g", "That is the car of Pedro. = That is ___ car.", "Pedro's", "Dueño + 's."],
      ["g", "the house of my parents = my ___ house", "parents'", "Plural con s: solo apóstrofe."],
      ["c", "the toys of the children = the ___ toys", ["childrens'", "children's", "childs'"], 1, "Plural irregular: children's."],
      ["c", "I ___ two sisters.", ["have", "has", "haves"], 0, "I → HAVE."],
      ["c", "My aunt ___ three children.", ["have", "has", "is"], 1, "She → HAS."],
      ["g", "He ___ (not / have) a brother.", "doesn't have|does not have", "He → doesn't have."],
      ["c", "___ you have cousins?", ["Are", "Do", "Does"], 1, "You → DO."],
      ["c", "Does she ___ a husband?", ["has", "have", "having"], 1, "Después de DOES → have."],
      ["c", "Does your father work? — Yes, he ___.", ["is", "do", "does"], 2, "Respuesta corta: Yes, he does."],
      ["c", "I have a brother ___ I don't have a sister.", ["and", "but", "or"], 1, "Contraste → BUT."],
      ["o", "name / mother's / my / is / Sofía", "My mother's name is Sofía.", "Dueño + 's + cosa + is."],
      ["o", "have / do / children / you", "Do you have children?", "Do + sujeto + have + cosa."],
      ["c", "My mother's brother is my ___.", ["cousin", "uncle", "nephew"], 1, "El hermano de tu mamá = tu tío."],
      ["c", "My sister's daughter is my ___.", ["niece", "nephew", "aunt"], 0, "La hija de tu hermana = tu sobrina."]
    ],
    read: {
      t: "Marco's family", es: "La familia de Marco",
      text: ["Hello, I'm Marco. I have a small family. My father's name is Rafael. He's a bus driver. My mother's name is Elena and she's a nurse at a hospital. I have one sister, Paula. She's sixteen and she's a high school student. I don't have brothers.", "My grandparents live with us. My grandmother has a little shop, but my grandfather doesn't work now. My uncle Tomás is my father's brother. He has twins, Leo and Lia. They're my cousins and they're six years old. Their dog is Max. Its name is on its collar!"],
      tr: ["Hola, soy Marco. Tengo una familia pequeña. Mi papá se llama Rafael. Es chofer de autobús. Mi mamá se llama Elena y es enfermera en un hospital. Tengo una hermana, Paula. Tiene dieciséis años y estudia la preparatoria. No tengo hermanos.", "Mis abuelos viven con nosotros. Mi abuela tiene una tiendita, pero mi abuelo ya no trabaja. Mi tío Tomás es hermano de mi papá. Tiene gemelos, Leo y Lia. Son mis primos y tienen seis años. Su perro es Max. ¡Su nombre está en su collar!"],
      q: [["c", "What does Marco's father do?", ["He's a nurse.", "He's a bus driver.", "He has a shop."], 1], ["tf", "Marco has two brothers.", false], ["c", "Who is Tomás?", ["Marco's uncle", "Marco's cousin", "Marco's brother"], 0], ["tf", "Leo and Lia are twins.", true], ["c", "Who has a shop?", ["Marco's mother", "Marco's grandmother", "Marco's aunt"], 1]]
    },
    listen: {
      t: "A family photo", es: "Una foto familiar",
      lines: [["A", "Nice photo! Who's this?"], ["B", "That's my brother, Andrés. He's twenty-five."], ["A", "And who's the woman next to him?"], ["B", "That's his wife, Karla. She's a dentist."], ["A", "Do they have children?"], ["B", "Yes, they do. They have a daughter. Her name is Mia. She's three."], ["A", "So Mia is your niece. Is this your mother?"], ["B", "No, that's my aunt Julia, my mother's sister."]],
      q: [["c", "Who is Andrés?", ["B's brother", "B's cousin", "B's father"], 0], ["c", "What does Karla do?", ["She's a doctor.", "She's a dentist.", "She's a teacher."], 1], ["c", "How old is Mia?", ["2", "3", "5"], 1], ["c", "Who is Julia?", ["B's mother", "B's aunt", "B's niece"], 1]]
    },
    speak: ["This is my mother. Her name is …", "I have two brothers and a sister.", "My father's name is …", "I don't have children.", "Do you have a big family?", "My cousins are very funny."],
    sprompt: ["Show a photo (real or imaginary) and describe your family: names, ages and jobs.", "Muestra una foto (real o imaginaria) y describe a tu familia: nombres, edades y trabajos."],
    write: { en: "Write about your family. Use possessive adjectives, 's and have / has.", es: "Escribe sobre tu familia. Usa adjetivos posesivos, 's y have / has.", model: "I have a big family. My parents are Jorge and Laura. My father is a mechanic. His car is old and blue. My mother is a teacher and her school is near our house. I have two sisters. Their names are Lucy and Carla. My grandmother has eight grandchildren! My uncle's name is Beto. He doesn't have children, but he has a cat.", words: ["have", "has", "his", "her", "'s"], min: 45 }
  },
  /* ============================== 1.3 MY BELONGINGS ============================== */
  {
    id: "1.3", en: "My belongings", es: "Mis pertenencias", em: "🎒",
    topics: [
      ["Personal items", "Objetos personales", "Things you carry every day. Remember 'a / an' with singular things: a pen, an eraser, an umbrella.", "Cosas que llevas todos los días. Recuerda 'a / an' con cosas en singular: a pen, an eraser, an umbrella.",
        ["What's this? — It's a wallet.", "What are these? — They're keys."]],
      ["Singular and plural", "Singular y plural", "Most nouns: + s (books). After s, sh, ch, x: + es (watches, glasses). Consonant + y → ies (dictionaries). Irregular: man → men, woman → women, child → children, person → people, foot → feet, tooth → teeth. Some words are always plural: glasses, sunglasses, scissors, jeans.", "La mayoría: + s (books). Después de s, sh, ch, x: + es (watches, glasses). Consonante + y → ies (dictionaries). Irregulares: man → men, woman → women, child → children, person → people, foot → feet, tooth → teeth. Algunas siempre son plurales: glasses, sunglasses, scissors, jeans.",
        ["one watch → two watches", "one dictionary → three dictionaries", "My scissors are new. (not 'is')"]],
      ["Colors and adjectives", "Colores y adjetivos", "Adjectives go BEFORE the noun and never take -s: a red bag, two red bags (not 'reds bags'). Order: opinion – size – age – color + noun: a pretty small old blue box.", "Los adjetivos van ANTES del sustantivo y nunca llevan -s: a red bag, two red bags (no 'reds bags'). Orden: opinión – tamaño – edad – color + sustantivo: a pretty small old blue box.",
        ["What color is it? — It's black.", "a big new car (size → age)", "a beautiful old brown table (opinion → age → color)", "My backpack is old and dirty."]],
      ["This, that, these, those", "This, that, these, those", "Near you: this (1) / these (2+). Far from you: that (1) / those (2+). Answer with it (1) or they (2+).", "Cerca de ti: this (1) / these (2+). Lejos: that (1) / those (2+). Responde con it (1) o they (2+).",
        ["What's this? — It's a pencil case.", "Are those your keys? — Yes, they are."]],
      ["Whose? and possessive pronouns", "Whose? y pronombres posesivos", "WHOSE asks for the owner (¿de quién?). Possessive pronouns replace possessive adjective + noun: mine, yours, his, hers, ours, theirs.", "WHOSE pregunta por el dueño (¿de quién?). Los pronombres posesivos reemplazan adjetivo posesivo + sustantivo: mine, yours, his, hers, ours, theirs.",
        ["Whose bag is this? — It's Robert's. / It's his.", "Is this your phone? — No, it isn't mine. Mine is white."]],
      ["Pets", "Mascotas", "Talk about pets with have: Do you have a pet? — Yes, I have a dog and two fish. (fish = same in plural)", "Habla de mascotas con have: Do you have a pet? — Yes, I have a dog and two fish. (fish no cambia en plural)",
        ["My cat is black and white. Its name is Luna."]]
    ],
    grammar: [
      { t: "Plural nouns", es: "Sustantivos en plural", en: "Add -s, -es or -ies; learn the irregular ones by heart.", ex: "Agrega -s, -es o -ies; aprende de memoria los irregulares.",
        tbl: [["+ s", "pen → pens, key → keys"], ["+ es (s, sh, ch, x)", "glass → glasses, watch → watches, box → boxes"], ["y → ies", "dictionary → dictionaries"], ["irregular", "man → men, woman → women, child → children, person → people, foot → feet, tooth → teeth, mouse → mice"]], eg: ["Two people, three children. = Dos personas, tres niños."] },
      { t: "Demonstratives", es: "Demostrativos", en: "this / that + singular (is) · these / those + plural (are).", ex: "this / that + singular (is) · these / those + plural (are).",
        tbl: [["", "near · cerca", "far · lejos"], ["singular", "this book", "that book"], ["plural", "these books", "those books"]], eg: ["Those sunglasses are expensive. = Esos lentes de sol son caros."] },
      { t: "Possessive pronouns", es: "Pronombres posesivos", en: "Use them alone, without a noun after them. No apostrophe in yours, hers, ours, theirs!", ex: "Se usan solos, sin sustantivo después. ¡Sin apóstrofo en yours, hers, ours, theirs!",
        tbl: [["my bag", "mine", "mío(a)"], ["your bag", "yours", "tuyo(a)"], ["his bag", "his", "de él"], ["her bag", "hers", "de ella"], ["our bag", "ours", "nuestro(a)"], ["their bag", "theirs", "de ellos"]], eg: ["Whose keys are these? — They're mine."] }
    ],
    vocab: [
      ["Personal items", "Objetos personales", [["backpack", "mochila", "🎒"], ["bag", "bolsa", "👜"], ["book", "libro", "📕"], ["notebook", "cuaderno", "📓"], ["dictionary", "diccionario", "📚"], ["pen", "pluma", "🖊️"], ["pencil", "lápiz", "✏️"], ["eraser", "borrador / goma", "🧽"], ["sharpener", "sacapuntas", "🔪"], ["pencil case", "estuche", "👝"], ["scissors", "tijeras", "✂️"], ["cell phone", "celular", "📱"], ["earphones", "audífonos", "🎧"], ["glasses", "lentes", "👓"], ["sunglasses", "lentes de sol", "🕶️"], ["keys", "llaves", "🔑"], ["wallet", "cartera", "👛"], ["purse", "bolso / monedero", "👛"], ["umbrella", "paraguas", "☂️"], ["watch", "reloj de pulsera", "⌚"]]],
      ["Colors", "Colores", [["black", "negro", "⚫"], ["white", "blanco", "⚪"], ["red", "rojo", "🔴"], ["blue", "azul", "🔵"], ["green", "verde", "🟢"], ["yellow", "amarillo", "🟡"], ["orange", "naranja", "🟠"], ["purple", "morado", "🟣"], ["pink", "rosa", "🩷"], ["brown", "café", "🟤"], ["gray", "gris", "🩶"]]],
      ["Adjectives", "Adjetivos", [["big", "grande", "🐘"], ["small", "pequeño", "🐭"], ["new", "nuevo", "✨"], ["old", "viejo", "🏚️"], ["cheap", "barato", "🏷️"], ["expensive", "caro", "💎"], ["clean", "limpio", "🧼"], ["dirty", "sucio", "🦠"], ["long", "largo", "📏"], ["short", "corto", "✂️"], ["pretty", "bonito", "🌸"], ["ugly", "feo", "👹"]]],
      ["Pets", "Mascotas", [["dog", "perro", "🐕"], ["cat", "gato", "🐈"], ["bird", "pájaro", "🐦"], ["fish", "pez / peces", "🐟"], ["hamster", "hámster", "🐹"], ["rabbit", "conejo", "🐇"], ["turtle", "tortuga", "🐢"]]]
    ],
    gq: [
      ["c", "one watch → two ___", ["watchs", "watches", "watchies"], 1, "Termina en ch → + es."],
      ["c", "one dictionary → three ___", ["dictionarys", "dictionaries", "dictionaryes"], 1, "Consonante + y → ies."],
      ["c", "one child → two ___", ["childs", "children", "childrens"], 1, "Plural irregular."],
      ["g", "one woman → two ___", "women", "Plural irregular: woman → women."],
      ["c", "I have two ___ bags.", ["blues", "blue", "a blue"], 1, "Los adjetivos no llevan -s."],
      ["c", "She has a ___ .", ["car red", "red car", "reds car"], 1, "Adjetivo antes del sustantivo."],
      ["c", "Choose the correct order:", ["a new small phone", "a small new phone", "a phone small new"], 1, "Tamaño antes de edad."],
      ["c", "___ is my pen (here, in my hand).", ["This", "These", "Those"], 0, "Cerca y singular → THIS."],
      ["c", "___ are my keys (over there).", ["That", "These", "Those"], 2, "Lejos y plural → THOSE."],
      ["c", "What are these? — ___ earphones.", ["It's", "They're", "This is"], 1, "Plural → THEY'RE."],
      ["g", "___ umbrella is this? — It's Ana's.", "Whose", "Dueño → WHOSE."],
      ["c", "Is this your notebook? — Yes, it's ___.", ["my", "mine", "me"], 1, "Sin sustantivo después → MINE."],
      ["c", "This is Carmen's wallet. It's ___.", ["her", "hers", "her's"], 1, "De ella, solo → HERS (sin apóstrofo)."],
      ["c", "These bags are ___ (of my parents).", ["their", "theirs", "they"], 1, "Sin sustantivo → THEIRS."],
      ["c", "My scissors ___ new.", ["is", "are", "am"], 1, "Scissors siempre es plural."],
      ["o", "is / bag / whose / this", "Whose bag is this?", "Whose + sustantivo + is + this."],
      ["o", "mine / aren't / those / keys", "Those keys aren't mine.", "Those + sustantivo + aren't + mine."],
      ["c", "Do you have a pet? — Yes, I have three ___.", ["fishes", "fish", "fishs"], 1, "Fish es igual en plural."]
    ],
    read: {
      t: "Lost and found", es: "Objetos perdidos",
      text: ["The Lost and Found office at the university has a lot of things today. There is a black backpack with two notebooks and a pencil case in it. The pencil case is purple and it has three pens, an eraser and a small sharpener.", "There are also some sunglasses. They are brown and very expensive. There is an old umbrella, a new cell phone with a pink cover and a set of keys with a little turtle on them. Is one of these things yours? Come to room 12 and say: 'Excuse me, that's mine!'"],
      tr: ["La oficina de objetos perdidos de la universidad tiene muchas cosas hoy. Hay una mochila negra con dos cuadernos y un estuche adentro. El estuche es morado y tiene tres plumas, un borrador y un sacapuntas pequeño.", "También hay unos lentes de sol. Son cafés y muy caros. Hay un paraguas viejo, un celular nuevo con funda rosa y unas llaves con una tortuguita. ¿Alguna de estas cosas es tuya? Ven al salón 12 y di: '¡Disculpe, eso es mío!'"],
      q: [["c", "What color is the pencil case?", ["black", "purple", "pink"], 1], ["tf", "The sunglasses are cheap.", false], ["c", "What is on the keys?", ["a little dog", "a little turtle", "a little cat"], 1], ["tf", "The umbrella is new.", false], ["c", "Where is the Lost and Found office?", ["room 12", "room 21", "the library"], 0]]
    },
    listen: {
      t: "Whose is this?", es: "¿De quién es esto?",
      lines: [["A", "Excuse me, is this your phone?"], ["B", "No, it isn't mine. Mine is white. That's Robert's phone."], ["A", "And whose bag is this? The big red one."], ["B", "Oh, that's my bag! Thank you."], ["A", "Are these glasses yours too?"], ["B", "No, they're my sister's. They're hers. She's in the library."], ["A", "OK. Do you have a pet? There's a dog picture on your bag."], ["B", "Yes! I have a dog and two cats."]],
      q: [["c", "What color is B's phone?", ["red", "white", "black"], 1], ["c", "Whose is the red bag?", ["Robert's", "B's", "B's sister's"], 1], ["c", "Whose are the glasses?", ["B's sister's", "Robert's", "A's"], 0], ["c", "B has…", ["two dogs and a cat", "a dog and two cats", "three cats"], 1]]
    },
    speak: ["What's this? It's an umbrella.", "These are my keys.", "Whose bag is this?", "It isn't mine. It's hers.", "My backpack is big and black.", "I have a dog and two cats."],
    sprompt: ["Take three things out of your bag and describe them: color, size, new or old, and whose they are.", "Saca tres cosas de tu bolsa y descríbelas: color, tamaño, nuevo o viejo, y de quién son."],
    write: { en: "Describe what is in your backpack or bag. Use colors, adjectives, plurals and this / these.", es: "Describe qué hay en tu mochila o bolsa. Usa colores, adjetivos, plurales y this / these.", model: "My backpack is big and blue. In my backpack I have two notebooks, a dictionary and a small pencil case. The pencil case is green. These are my keys and this is my cell phone. It's old but it's my favorite. My sunglasses aren't here. They're at home.", words: ["is", "are", "this", "these", "my"], min: 40 }
  }
  ]
});
