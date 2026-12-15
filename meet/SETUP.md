# Live class · Clase en vivo — setup

Three parts:

| Part | Folder | Runs on | Secrets? |
|---|---|---|---|
| Meeting page (join screen + call) | `meet/index.html`, `meet/config.js` | GitHub Pages (already live) | **No** |
| Token server (short-lived join tokens, 15 min) | `meet/server/` | Cloudflare Workers (free) | LiveKit key + secret |
| AI participant "Leo" (voice) | `meet/agent/` | LiveKit Cloud Agents | Anthropic key |

Media: LiveKit Cloud. Voice pipeline: Deepgram Nova‑3 multilingual STT → Claude (streaming) → Cartesia Sonic‑3 streaming TTS. STT and TTS are billed through **LiveKit Inference**, so they need no extra keys.

**Never** put keys in the GitHub repo or in `config.js`. They live only in Cloudflare (Worker secrets) and LiveKit Cloud (agent secrets).

---

## 1. LiveKit Cloud (5 min)
1. Create a free account at https://cloud.livekit.io and create a project (e.g. `teacher-dario`).
2. **Settings → Keys → Create key**. Copy three values: **URL** (`wss://….livekit.cloud`), **API key**, and **API secret**. Save them in a password manager.

## 2. Anthropic key
1. Go to https://console.anthropic.com → **API keys → Create key**, then add a little credit.
2. Store the key in your password manager. It goes only into LiveKit (step 4).

## 3. Token server (Cloudflare Worker)
1. Create a free account at https://dash.cloudflare.com, then go to **Workers & Pages → Create → Worker** and name it `td-meet-token`.
2. **Edit code**: paste all of `meet/server/token-worker.js`, then **Deploy**.
3. **Settings → Variables and secrets**:
   - Text variables:
     - `LIVEKIT_URL` = your `wss://…` URL
     - `ALLOWED_ORIGINS` = `https://teacherdario.github.io`
     - `FIREBASE_PROJECT` = `teacher-dario`
     - `AGENT_NAME` = `teacher-dario`
     - `TEACHER_EMAILS` = `teacher@students.peldano.app` (comma-separated; only these accounts join as teacher)
   - **Secrets** (type: Secret):
     - `LIVEKIT_API_KEY`
     - `LIVEKIT_API_SECRET`
4. Copy the Worker address, e.g. `https://td-meet-token.YOURNAME.workers.dev`.

(Optional, with the CLI: `cd meet/server && npx wrangler deploy && npx wrangler secret put LIVEKIT_API_KEY && npx wrangler secret put LIVEKIT_API_SECRET`.)

## 4. AI agent (LiveKit Cloud)
On your computer (Mac/Windows/Linux):
```bash
# install the LiveKit CLI: https://docs.livekit.io/home/cli/  (Mac: brew install livekit-cli)
lk cloud auth                      # opens the browser; choose your project
cd meet/agent
lk agent create --secrets ANTHROPIC_API_KEY=sk-ant-...   # builds + deploys (Dockerfile auto-created)
```
To update after changes: `lk agent deploy`. To see logs, including the latency summary: `lk agent logs`.

Optional settings (with `--secrets` or `lk agent update-secrets`):
- `CLAUDE_MODEL` (default `claude-haiku-5-5`)
- `TTS_VOICE` (Cartesia voice ID; default "Blake", a friendly US male)

## 5. Connect the page
Put the Worker address in `meet/config.js` → `tokenUrl: "https://td-meet-token….workers.dev"` and push it, or send it to Claude to upload.

## 6. Test and measure
1. Dashboard → **Live class** → Join. Use headphones.
2. Leo greets you. Speak; the green pill on top shows **AI reply X s** = time from when you stop speaking until Leo's first audio. It also shows the median.
3. When the call ends, the agent log prints `LATENCY SUMMARY median … p90 …`.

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
