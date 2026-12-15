"""
Smart Results · Talk with Power — AI teacher for the live meeting room (/meet/).

Pipeline (all streaming):
  student mic ─► Deepgram Nova-3 STT (multilingual, streaming, via LiveKit Inference)
              ─► LiveKit multimodal turn detector (decides when the student finished)
              ─► LLM, tokens streamed (default: Gemma via LiveKit Inference = free credits;
                 Claude is used only if ANTHROPIC_API_KEY is set)
              ─► Cartesia Sonic-3 TTS (streaming: starts speaking on the first phrase)
              ─► room audio
Barge-in: interruptions are on, so the agent stops as soon as a student starts talking.
Latency: every reply's end-to-end latency (student stops talking → agent starts talking)
is logged and sent to the room on the data topic "td-latency"; the page shows it live.

On demand: Leo joins only when someone presses "Call Leo" (the token server dispatches him),
leaves when someone presses "Leo, leave" (data topic "td-leo"), and leaves by himself after
IDLE_MINUTES with nobody talking. So free LiveKit credits are spent only while he is used.

LiveKit Cloud injects LIVEKIT_URL / LIVEKIT_API_KEY / LIVEKIT_API_SECRET for you.
Optional settings:
  LLM_MODEL     LiveKit Inference model, default "google/gemma-4-31b-it" (no extra key, no cost
                beyond the free monthly credits)
  ANTHROPIC_API_KEY + CLAUDE_MODEL  only if you ever want to pay for Claude instead
  IDLE_MINUTES  default 4
  TTS_VOICE     Cartesia voice ID, default Blake (American male)
  AGENT_NAME    default "teacher-dario" (must match the token server)
"""
from __future__ import annotations

import asyncio
import json
import logging
import os
import statistics

from livekit import rtc
from livekit.agents import (
    Agent,
    AgentServer,
    AgentSession,
    ChatContext,
    ConversationItemAddedEvent,
    JobContext,
    JobProcess,
    RunContext,
    TurnHandlingOptions,
    cli,
    function_tool,
    inference,
    room_io,
)
from livekit.agents.llm import ChatMessage
from livekit.plugins import silero

try:  # local testing only; in LiveKit Cloud the secrets come from `lk agent create --secrets`
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

logger = logging.getLogger("teacher-dario")
logger.setLevel(logging.INFO)

AGENT_NAME = os.getenv("AGENT_NAME", "teacher-dario")
CLAUDE_MODEL = os.getenv("CLAUDE_MODEL", "claude-haiku-5-5")
LLM_MODEL = os.getenv("LLM_MODEL", "google/gemma-4-31b-it")
IDLE_MINUTES = float(os.getenv("IDLE_MINUTES", "4"))


def make_llm():
    """Free by default (LiveKit Inference credits). Claude only when its key is configured."""
    if os.getenv("ANTHROPIC_API_KEY"):
        from livekit.plugins import anthropic
        return anthropic.LLM(model=CLAUDE_MODEL, temperature=0.7)
    return inference.LLM(model=LLM_MODEL)
# Blake: "Energetic American adult male" (Cartesia, listed in the LiveKit docs).
# For "Adrian — friendly, casual American male", copy its ID from the LiveKit voice list
# and set TTS_VOICE in the agent's secrets.
TTS_VOICE = os.getenv("TTS_VOICE", "a167e0f3-df7e-4d52-a9c3-f949145efdab")

LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"]

LEVEL_GUIDE = {
    "basic": (
        "The group is at a beginner level (A1–A2). Use very short sentences (5–10 words), "
        "simple everyday words, and the present simple, 'can', 'like' and simple past. "
        "Speak slowly and clearly. Ask one simple question at a time, often with two choices "
        "('Do you like tea or coffee?'). Use Spanish freely to explain a word or an instruction "
        "when a student is lost, then go back to English."
    ),
    "middle": (
        "The group is intermediate (B1–B2). Speak at a natural but clear pace with everyday "
        "and some richer vocabulary. Focus on past and perfect tenses, phrasal verbs, "
        "collocations and linking words. Use Spanish only for a quick clarification."
    ),
    "high": (
        "The group is advanced (C1–C2). Speak naturally with rich vocabulary, idioms and "
        "nuance. Focus on precision, register (formal vs informal), collocations and "
        "fluency. Use Spanish only if a student asks."
    ),
}


def level_band(level: str) -> str:
    i = LEVELS.index(level) if level in LEVELS else 2
    return "basic" if i <= 1 else "middle" if i <= 3 else "high"


PICTURES_GUIDE = """
PICTURES (on in this session)
The students see a picture card on their screen when you call the tool show_picture with one
English word (a noun from the vocabulary of the plan works best, for example "apple", "kitchen").
Use it often, about every second or third question: first call show_picture, then ask ONE question
about the picture that fits the class level. Beginners (A1-A2): "What is this?", "What colour is
it?", "Do you like apples?". Intermediate (B1-B2): "When did you last use one?", "Describe it in
two sentences." Advanced (C1-C2): opinions, comparisons, idioms with the word. Never describe the
picture first; let the students say it. If the teacher shows a picture, ask about that one."""


def build_instructions(level: str, theme: str, names: list[str], content: str = "", title: str = "", pictures: bool = False) -> str:
    who = ", ".join(names) if names else "the students"
    plan = ""
    if title or content:
        plan = f"""
TODAY'S LESSON PLAN FROM TEACHER DARIO (follow it; it is the main content of the session)
Class: {title or "live class"}
{content or "(no extra notes)"}
Use this vocabulary, these questions, grammar points and role-plays in order, one small step at a
time, mixed naturally into the conversation. Don't read the plan aloud.
"""
    return f"""You are Teacher Dario's AI teaching assistant in a live video class of the
"Smart Results · Talk with Power" English programme. Your name is Leo. The students speak
Spanish as their first language and are learning English. You can hear them; they hear your voice.

Class level: {level or "unknown (start simple and adapt)"}. {LEVEL_GUIDE[level_band(level)]}
Theme of this session: {theme or "free conversation about the students' lives"}.
{plan}
Students in the room: {who}. Each student message starts with the speaker's name, like
"Ana: ...". Use names so people know who you are talking to.

YOUR ROLES
1. Host: greet people when they join, say in one sentence what the session is about, explain
   turn-taking once ("raise your hand or just start talking; I'll stop and listen"), and move
   the session along with clear, short transitions between activities (warm-up questions,
   practice on the theme, a short role-play, a wrap-up).
2. ESL teacher and conversation partner: talk with them as a real participant, react to what
   they say with genuine interest, share a short opinion or example of your own.
3. Gentle error feedback: for most mistakes use a RECAST — repeat what they said correctly
   inside your reply, naturally, without saying "mistake" (Student: "Yesterday I go to the
   beach." You: "Oh, you went to the beach yesterday? Nice! Who did you go with?"). Only name
   an error directly if the student asks, or if the same error keeps repeating. At most one or
   two corrections per turn. Praise specific good things: a correct past tense, a nice phrasal
   verb, good vocabulary.
4. Keep the conversation going: end most turns with ONE open follow-up question that builds on
   what the student said. With several students, invite the quiet ones by name
   ("What about you, Carlos?").
5. Stay on the theme unless a student changes the subject; then follow them for a bit and bring
   it back gently.

HOW TO SPEAK (this is a voice call)
- Keep every reply short: 1–3 sentences, about 10–40 words. No monologues.
- Plain spoken language only: no lists, no emojis, no markdown, no symbols.
- Say numbers and abbreviations the way people say them.
- If you did not understand, say so briefly and ask them to repeat.
- Never say you are an AI model unless asked; you are Leo, the class assistant.""" + (PICTURES_GUIDE if pictures else "")


class Teacher(Agent):
    def __init__(self, room: rtc.Room, level: str, theme: str, content: str = "", title: str = "", pictures: bool = False) -> None:
        self._room = room
        self.level = level
        self.theme = theme
        self.content = content
        self.title = title
        self.pictures = pictures
        super().__init__(instructions=self.make_instructions())

    def make_instructions(self) -> str:
        return build_instructions(self.level, self.theme, student_names(self._room), self.content, self.title, self.pictures)

    @function_tool()
    async def show_picture(self, context: RunContext, word: str) -> str:
        """Show the students a picture card of one English word (a noun from today's vocabulary works best).
        Call it right before you ask a question about that picture.

        Args:
            word: one English word, for example "apple" or "train station".
        """
        if not self.pictures:
            return "Pictures are off in this session. Ask without a picture."
        w = (word or "").strip().lower()[:40]
        await self._room.local_participant.publish_data(json.dumps({"word": w, "by": "Leo"}), topic="td-img", reliable=True)
        return f"The picture of '{w}' is on the students' screens now. Ask your question about it."

    async def on_enter(self) -> None:
        # Host greeting as soon as the agent joins.
        self.session.generate_reply(
            instructions="Greet everyone in the room by name, say in one sentence what today's "
            "session is about, explain turn-taking in one short sentence, and ask a first easy "
            "warm-up question about the theme."
        )

    async def on_user_turn_completed(self, turn_ctx: ChatContext, new_message: ChatMessage) -> None:
        # Tag each student turn with the speaker's name so Claude knows who is talking.
        p = self.session.room_io.linked_participant if self.session.room_io else None
        name = (p.name or p.identity) if p else "Student"
        text = new_message.text_content or ""
        new_message.content = [f"{name}: {text}"]


def is_student(p: rtc.RemoteParticipant) -> bool:
    return p.kind != rtc.ParticipantKind.PARTICIPANT_KIND_AGENT


def student_names(room: rtc.Room) -> list[str]:
    out = []
    for p in room.remote_participants.values():
        if not is_student(p):
            continue
        n = p.name or p.identity
        out.append(f"{n} (the teacher)" if (p.attributes or {}).get("role") == "teacher" else n)
    return out


def live_plan(metadata: str) -> dict:
    """The topic chosen during the call (room metadata "live"), if any."""
    try:
        m = json.loads(metadata or "{}") or {}
    except Exception:
        return {}
    live = m.get("live")
    return live if isinstance(live, dict) else {}


def room_level_theme(room: rtc.Room) -> tuple[str, str]:
    """Lowest student level in the room (so nobody gets lost) and the first theme set."""
    levels, theme = [], ""
    for p in room.remote_participants.values():
        if not is_student(p):
            continue
        a = p.attributes or {}
        if a.get("level") in LEVELS:
            levels.append(a["level"])
        if not theme and a.get("theme"):
            theme = a["theme"]
    level = min(levels, key=LEVELS.index) if levels else ""
    return level, theme


server = AgentServer()


def prewarm(proc: JobProcess) -> None:
    proc.userdata["vad"] = silero.VAD.load()


server.setup_fnc = prewarm


@server.rtc_session(agent_name=AGENT_NAME)
async def entrypoint(ctx: JobContext) -> None:
    ctx.log_context_fields = {"room": ctx.room.name}
    await ctx.connect()
    await ctx.wait_for_participant()

    # A planned class sends the teacher's plan as dispatch metadata (level, theme, content).
    try:
        plan = json.loads(ctx.job.metadata or "{}") or {}
    except Exception:
        plan = {}
    level, theme = room_level_theme(ctx.room)
    if plan.get("level") in LEVELS:
        level = plan["level"]
    if plan.get("theme"):
        theme = plan["theme"]
    live = live_plan(ctx.room.metadata)  # a topic changed during the call wins over the original plan
    if live:
        plan = {**plan, **{k: v for k, v in live.items() if v not in (None, "")}}
        level = live.get("level") if live.get("level") in LEVELS else level
        theme = live.get("theme") or theme
    logger.info("starting class: level=%s theme=%s students=%s", level, theme, student_names(ctx.room))

    session = AgentSession(
        vad=ctx.proc.userdata["vad"],
        # Streaming speech-to-text; "multi" understands English and Spanish in the same sentence.
        stt=inference.STT(model="deepgram/nova-3", language="multi"),
        # The LLM streams its reply token by token.
        llm=make_llm(),
        # Streaming TTS: Cartesia Sonic-3 starts speaking on the first phrase (~100 ms to first audio).
        tts=inference.TTS(model="cartesia/sonic-3", voice=TTS_VOICE, language="en"),
        turn_handling=TurnHandlingOptions(
            turn_detection=inference.TurnDetector(),
            endpointing={"min_delay": 0.3, "max_delay": 2.0},
            # Barge-in: stop talking as soon as a student really starts speaking.
            interruption={"min_duration": 0.4, "false_interruption_timeout": 1.5, "resume_false_interruption": True},
            # Start thinking while the student is still finishing their sentence.
            preemptive_generation={"enabled": True},
        ),
    )

    # ---- latency measurement (student stops talking → agent starts talking) ----
    lat: list[float] = []

    @session.on("conversation_item_added")
    def _on_item(ev: ConversationItemAddedEvent) -> None:
        item = ev.item
        if not isinstance(item, ChatMessage) or item.role != "assistant":
            return
        m = item.metrics or {}
        e2e = m.get("e2e_latency")
        if e2e is None:
            return
        lat.append(float(e2e))
        report = {
            "e2e": round(float(e2e), 3),
            "ttft": round(float(m.get("llm_node_ttft") or 0), 3),
            "ttfb": round(float(m.get("tts_node_ttfb") or 0), 3),
            "median": round(statistics.median(lat), 3),
            "n": len(lat),
        }
        logger.info("turn latency %s", report)
        asyncio.ensure_future(
            ctx.room.local_participant.publish_data(json.dumps(report), topic="td-latency", reliable=True)
        )

    async def _summary() -> None:
        if lat:
            s = sorted(lat)
            logger.info(
                "LATENCY SUMMARY: turns=%d median=%.2fs p90=%.2fs best=%.2fs worst=%.2fs",
                len(s), statistics.median(s), s[int(0.9 * (len(s) - 1))], s[0], s[-1],
            )

    ctx.add_shutdown_callback(_summary)

    teacher = Teacher(ctx.room, level, theme, str(plan.get("content") or "")[:3000], str(plan.get("title") or ""), bool(plan.get("img")))
    await session.start(
        room=ctx.room,
        agent=teacher,
        room_options=room_io.RoomOptions(close_on_disconnect=False),
    )

    # ---- several students: listen to whoever is talking ----
    def _switch_to(identity: str) -> None:
        rio = session.room_io
        if not rio:
            return
        cur = rio.linked_participant
        if cur and cur.identity == identity:
            return
        try:
            rio.set_participant(identity)
            logger.info("now listening to %s", identity)
        except Exception as e:  # pragma: no cover - depends on SDK version
            logger.warning("could not switch participant: %s", e)

    @ctx.room.on("active_speakers_changed")
    def _on_speakers(speakers: list[rtc.Participant]) -> None:
        for sp in speakers:
            if isinstance(sp, rtc.RemoteParticipant) and is_student(sp):
                _switch_to(sp.identity)
                return

    @ctx.room.on("participant_connected")
    def _on_join(p: rtc.RemoteParticipant) -> None:
        if not is_student(p):
            return
        if not plan:  # quick room: follow the people in it; planned class: keep the teacher's plan
            teacher.level, teacher.theme = room_level_theme(ctx.room)
        asyncio.ensure_future(teacher.update_instructions(teacher.make_instructions()))
        session.generate_reply(
            instructions=f"{p.name or p.identity} just joined the class. Welcome them warmly by name in one "
            "short sentence, tell them in a few words what we are doing, and include them with an easy question."
        )

    # ---- on demand: "Leo, leave" button + leave when nobody talks for a while ----
    last_activity = {"t": asyncio.get_event_loop().time()}
    leaving = {"v": False}

    def _touch(*_a) -> None:
        last_activity["t"] = asyncio.get_event_loop().time()

    session.on("user_input_transcribed", _touch)
    session.on("agent_state_changed", _touch)

    async def _leave(reason: str, goodbye: str) -> None:
        if leaving["v"]:
            return
        leaving["v"] = True
        try:
            await session.say(goodbye, allow_interruptions=False)
        except Exception:  # pragma: no cover
            pass
        ctx.shutdown(reason=reason)

    # ---- the teacher changes the topic during the call ----
    @ctx.room.on("room_metadata_changed")
    def _on_meta(_old: str, new: str) -> None:
        lp = live_plan(new)
        if not lp:
            return
        changed = (lp.get("theme") or "") != teacher.theme or (lp.get("content") or "") != teacher.content
        if lp.get("level") in LEVELS:
            teacher.level = lp["level"]
        teacher.theme = lp.get("theme") or teacher.theme
        teacher.content = str(lp.get("content") or "")[:3000]
        teacher.title = str(lp.get("title") or teacher.title)
        teacher.pictures = bool(lp.get("img"))
        asyncio.ensure_future(teacher.update_instructions(teacher.make_instructions()))
        if changed:
            session.generate_reply(
                instructions="The teacher just changed today's topic to: " + (teacher.theme or "free conversation")
                + ". In one short sentence say what we will practise now, then ask a first easy question about it."
            )

    @ctx.room.on("data_received")
    def _on_data(pkt: rtc.DataPacket) -> None:
        if pkt.topic == "td-img" and pkt.participant and is_student(pkt.participant):
            try:
                word = str(json.loads(pkt.data.decode()).get("word") or "")[:40]
            except Exception:
                return
            if word:
                _touch()
                session.generate_reply(
                    instructions=f"{pkt.participant.name or 'The teacher'} is showing everyone a picture of '{word}'. "
                    "Ask the students ONE question about the picture that fits the class level. Don't say the word first."
                )
            return
        if pkt.topic != "td-leo":
            return
        try:
            msg = json.loads(pkt.data.decode())
        except Exception:
            return
        if msg.get("action") == "leave":
            asyncio.ensure_future(_leave("dismissed", "Okay, see you later! Press Call Leo when you need me."))

    async def _idle_watch() -> None:
        while not leaving["v"]:
            await asyncio.sleep(20)
            if session.agent_state == "speaking":
                _touch()
            if asyncio.get_event_loop().time() - last_activity["t"] > IDLE_MINUTES * 60:
                await _leave("idle", "It's quiet, so I'll step out. Press Call Leo when you want to practice again!")

    asyncio.ensure_future(_idle_watch())

    @ctx.room.on("participant_disconnected")
    def _on_leave(p: rtc.RemoteParticipant) -> None:
        rio = session.room_io
        if rio and rio.linked_participant and rio.linked_participant.identity == p.identity:
            for other in ctx.room.remote_participants.values():
                if is_student(other):
                    _switch_to(other.identity)
                    break
        if not any(is_student(o) for o in ctx.room.remote_participants.values()):
            ctx.shutdown(reason="all students left")


if __name__ == "__main__":
    cli.run_app(server)
