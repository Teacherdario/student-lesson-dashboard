# Live class · Clase en vivo — setup

## Quick start · Inicio rápido
1. **LiveKit Cloud:** sign in and copy the URL, the API key and the API secret.
2. **Cloudflare Worker:** paste `meet/server/token-worker.js` and add the variables listed in step 3 below. Then copy the Worker's address into `meet/config.js`.
3. **Leo:** from `meet/agent` run `lk cloud auth`, then `lk agent create`.

Everything below is the detail for each step.


Three parts:

| Part | Folder | Runs on | Secrets? |
|---|---|---|---|
| Meeting page (join screen + call) | `meet/index.html`, `meet/config.js` | GitHub Pages (already live) | **No** |
| Token server (short-lived join tokens, 15 min) | `meet/server/` | Cloudflare Workers (free) | LiveKit key + secret |
| AI participant "Leo" (voice, on demand) | `meet/agent/` | LiveKit Cloud Agents | None (LiveKit's own credits) |

Media: LiveKit Cloud. Voice pipeline: Deepgram Nova‑3 multilingual STT → Gemma 4 (streaming) → Cartesia Sonic‑3 streaming TTS, all through **LiveKit Inference**, so no extra accounts or keys.

**Cost: $0.** Everything runs on free plans with no credit card. The free LiveKit plan includes a monthly pool of AI credits (about 50 minutes of Leo talking). When it runs out, Leo simply can't join until next month; nothing is charged. Video and audio between people keep working.

**Leo is on demand:** he joins only when someone presses **🤖 Call Leo** (or turns on "Practice with Leo" before joining), leaves with **Leo, leave**, and leaves by himself after 4 minutes of silence. Every minute he's not in the room saves credits.

**Never** put keys in the GitHub repo or in `config.js`. They live only in Cloudflare (Worker secrets) and LiveKit Cloud (agent secrets).

---

## 1. LiveKit Cloud (5 min)
1. Create a free account at https://cloud.livekit.io and create a project (e.g. `teacher-dario`).
2. **Settings → Keys → Create key**. Copy three values: **URL** (`wss://….livekit.cloud`), **API key**, and **API secret**. Save them in a password manager.

## 2. Token server (Cloudflare Worker)
1. Create a free account at https://dash.cloudflare.com, then go to **Workers & Pages → Create → Worker** and name it `td-meet-token`.
2. **Edit code**: paste all of `meet/server/token-worker.js`, then **Deploy**.
3. **Settings → Variables and secrets**:
   - Text variables:
     - `LIVEKIT_URL` = your `wss://…` URL
     - `ALLOWED_ORIGINS` = `https://teacherdario.github.io`
     - `FIREBASE_PROJECT` = `teacher-dario`
     - `AGENT_NAME` = `teacher-dario`
     - `TEACHER_EMAILS` = `teacher@students.peldano.app` (comma-separated; only these accounts join as teacher)
     - optional `STUDENT_LEO` = `on` (students may call Leo without your OK)
   - **Secrets** (type: Secret):
     - `LIVEKIT_API_KEY`
     - `LIVEKIT_API_SECRET`
4. Copy the Worker address, e.g. `https://td-meet-token.YOURNAME.workers.dev`.

(Optional, with the CLI: `cd meet/server && npx wrangler deploy && npx wrangler secret put LIVEKIT_API_KEY && npx wrangler secret put LIVEKIT_API_SECRET`.)

## 3. AI agent (LiveKit Cloud)
On your computer (Mac/Windows/Linux):
```bash
# install the LiveKit CLI: https://docs.livekit.io/home/cli/  (Mac: brew install livekit-cli)
lk cloud auth                      # opens the browser; choose your project
cd meet/agent
lk agent create                    # builds + deploys (Dockerfile auto-created); no keys needed
```
To update after changes: `lk agent deploy`. To see logs, including the latency summary: `lk agent logs`.

Optional settings (with `lk agent update-secrets`):
- `LLM_MODEL` (default `google/gemma-4-31b-it`)
- `TTS_VOICE` (Cartesia voice ID; default "Blake", a friendly US male)
- `IDLE_MINUTES` (default 4)
- Only if you ever decide to pay for Claude: `ANTHROPIC_API_KEY` (+ `CLAUDE_MODEL`). Without it, Claude is never used.

## 4. Connect the page
Put the Worker address in `meet/config.js` → `tokenUrl: "https://td-meet-token….workers.dev"` and push it, or send it to Claude to upload.

## 5. Test and measure
1. Dashboard → **Live class** → Join. Use headphones.
2. Press **🤖 Call Leo**. Leo greets you. Speak; the green pill on top shows **AI reply X s** = time from when you stop speaking until Leo's first audio. It also shows the median.
3. When the call ends, the agent log prints `LATENCY SUMMARY median … p90 …`.

## Planned classes and invitations
- Dashboard → **Live class** (teacher): plan a class (title, date and time, minutes, level, theme, **content for Leo**, Leo mode) and tick the students to invite. **Edit** and **Delete** update every invitation.
- Leo modes: *students can call Leo*, *Leo joins automatically*, or *no Leo*.
- Students see their invitations in **Live class** and the **Join** button opens 15 minutes before the start and closes 30 minutes after the end.
- The token server checks every join. A student must be on that class's list (it reads the student's own `roster/{uid}.liveclasses` with the student's login), the time must be inside the window, and the level, theme and content come from your plan, not from the page.
- Students can't open free rooms. The teacher's **Quick room** is for testing.

## Practice sessions made by students
- In **Live class**, a student can create a practice session. They choose the level, a unit of that level from *My course*, the theme, a grammar point and the unit's words. Leo receives this plan, and the student gets a 6-letter code.
- Students can only create and join sessions of **their own level**, meaning the levels you gave them on the class list (an empty level means all levels). The token server checks this. You can join any session as a participant. They share it on WhatsApp or by link, and classmates join with the code.
- The session is a LiveKit room that closes by itself 15 minutes after everyone leaves. Up to 10 people can join.
- Your **Live class** page shows **Student sessions now**, so you can drop in.
- **Leo is off in student sessions** until you press *Allow Leo* on that session (Live class → Student sessions). Set the Worker variable `STUDENT_LEO` = `on` to allow him in every student session. Whenever Leo is called, the person calling him is asked to confirm first, because he uses the free monthly minutes.

## In the call: topic, subtitles, pictures
- **📚 Topic · Tema** (teacher, or the student who made the session): Level → Theme → Grammar → Vocabulary,
  the same menus as the dashboard. "Use this topic" changes it for everyone and Leo follows the new topic.
  In a student session the level stays the session's level.
- **CC** button: `CC EN` English subtitles (tap a word for Spanish and 🔊), `CC EN+ES` Spanish under every
  word, `CC off`. Subtitles use the browser's free speech recognition on computers (Chrome or Edge);
  on phones you see the others' subtitles and Leo's. Words come from the platform's dictionary and
  picture dictionary; other words from the free MyMemory dictionary, saved on the device.
- **🖼️ Pictures** (class form, student session form, or the Topic sheet): the teacher taps a picture to show
  it to everyone; Leo shows pictures himself (`show_picture`) and asks a question that fits the level.
  Pictures come from the platform's picture dictionary (A1–C2). No extra cost.

## How level and theme reach Leo
- Dashboard → `meet/?level=TD_LEVEL&theme=<last section>`. The teacher can change both on the join screen.
- The token server writes them into the participant's **attributes** inside the signed token, so they can't be faked by editing the page after the token is issued.
- The agent reads them. With mixed levels it uses the **lowest** level in the room, and it updates when someone joins.

## Local test of the agent (optional)
```bash
cd meet/agent && python -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt && cp .env.example .env   # fill .env — never commit it
python agent.py dev
```
