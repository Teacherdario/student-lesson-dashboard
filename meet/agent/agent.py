"""
Smart Results · Talk with Power — AI teacher for the live meeting room (/meet/).

Pipeline (all streaming):
  student mic ─► Deepgram Nova-3 STT (multilingual, streaming, via LiveKit Inference)
              ─► LiveKit multimodal turn detector (decides when the student finished)
              ─► Claude (Anthropic API, tokens streamed)
              ─► Cartesia Sonic-3 TTS (streaming: starts speaking on the first phrase)
              ─► room audio
Barge-in: interruptions are on, so the agent stops as soon as a student starts talking.
Latency: every reply's end-to-end latency (student stops talking → agent starts talking)
is logged and sent to the room on the data topic "td-latency"; the page shows it live.

Secrets (set in LiveKit Cloud, never in the website):
  ANTHROPIC_API_KEY   your Claude key
LiveKit Cloud injects LIVEKIT_URL / LIVEKIT_API_KEY / LIVEKIT_API_SECRET for you.
Optional settings:
  CLAUDE_MODEL  default "claude-haiku-5-5" (fastest Claude for live voice)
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
    TurnHandlingOptions,
    cli,
    inference,
    room_io,
)
from livekit.agents.llm import ChatMessage
from livekit.plugins import anthropic, silero

try:  # local testing only; in LiveKit Cloud the secrets come from `lk agent create --secrets`
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

logger = logging.getLogger("teacher-dario")
logger.setLevel(logging.INFO)

AGENT_NAME = os.getenv("AGENT_NAME", "teacher-dario")
CLAUDE_MODEL = os.getenv("CLAUDE_MODEL", "claude-haiku-5-5")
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


def build_instructions(level: str, theme: str, names: list[str]) -> str:
    who = ", ".join(names) if names else "the students"
    return f"""You are Teacher Dario's AI teaching assistant in a live video class of the
"Smart Results · Talk with Power" English programme. Your name is Leo. The students speak
Spanish as their first language and are learning English. You can hear them; they hear your voice.

Class level: {level or "unknown (start simple and adapt)"}. {LEVEL_GUIDE[level_band(level)]}
Theme of this session: {theme or "free conversation about the students' lives"}.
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
- Never say you are an AI model unless asked; you are Leo, the class assistant."""


class Teacher(Agent):
    def __init__(self, room: rtc.Room, level: str, theme: str) -> None:
        self._room = room
        self.level = level
        self.theme = theme
        super().__init__(instructions=build_instructions(level, theme, student_names(room)))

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
    return [p.name or p.identity for p in room.remote_participants.values() if is_student(p)]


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

    level, theme = room_level_theme(ctx.room)
    logger.info("starting class: level=%s theme=%s students=%s", level, theme, student_names(ctx.room))

    session = AgentSession(
        vad=ctx.proc.userdata["vad"],
        # Streaming speech-to-text; "multi" understands English and Spanish in the same sentence.
        stt=inference.STT(model="deepgram/nova-3", language="multi"),
        # Claude streams its reply token by token.
        llm=anthropic.LLM(model=CLAUDE_MODEL, temperature=0.7),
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

    teacher = Teacher(ctx.room, level, theme)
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
        lv, th = room_level_theme(ctx.room)
        if lv != teacher.level or th != teacher.theme:
            teacher.level, teacher.theme = lv, th
        asyncio.ensure_future(teacher.update_instructions(build_instructions(teacher.level, teacher.theme, student_names(ctx.room))))
        session.generate_reply(
            instructions=f"{p.name or p.identity} just joined the class. Welcome them warmly by name in one "
            "short sentence, tell them in a few words what we are doing, and include them with an easy question."
        )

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
