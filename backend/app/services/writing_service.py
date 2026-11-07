"""从已结算章节的事件与快照编纂小说。"""

import asyncio
import json

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.agents.members.writing_agent import build_writing_agent
from app.api.schemas.story import NovelOut, NovelSource, WritingOutput
from app.models.story import Chapter, ChapterNovel, StoryEvent, WorldSnapshot
from app.services.story_service import ChapterState, StoryStateError


class WritingError(RuntimeError):
    """模型调用失败或输出不符合成文契约。"""


async def compile_novel(session: Session, chapter: Chapter, style: str = "") -> NovelOut:
    existing = session.get(ChapterNovel, chapter.id)
    if existing is not None:
        return NovelOut.model_validate(existing.content)

    if chapter.state != ChapterState.CHAPTER_END.value:
        raise StoryStateError("章节结算后才能编纂正文")

    events = session.scalars(
        select(StoryEvent)
        .where(
            StoryEvent.world_id == chapter.world_id,
            StoryEvent.chapter_id == chapter.id,
            StoryEvent.type != "rejected",
        )
        .order_by(StoryEvent.created_at, StoryEvent.id)
    ).all()
    if not events:
        raise StoryStateError("该章节没有已保存的事实事件")

    snapshot = session.scalar(
        select(WorldSnapshot)
        .where(
            WorldSnapshot.world_id == chapter.world_id,
            WorldSnapshot.chapter_id == chapter.id,
        )
        .order_by(WorldSnapshot.created_at.desc())
        .limit(1)
    )
    facts = [
        {"id": str(event.id), "type": event.type, "trigger": event.trigger,
         "participants": event.participants, "impact": event.impact, "result": event.result}
        for event in events
    ]
    prompt = json.dumps(
        {
            "title": chapter.title,
            "chapter_index": chapter.chapter_index,
            "style": style,
            "events": facts,
            "recorded_choice": chapter.context.get("choice"),
            "recorded_choice_effect": chapter.context.get("effect"),
            "world_state_at_close": snapshot.world_state if snapshot else None,
            "characters_at_close": snapshot.characters if snapshot else None,
        },
        ensure_ascii=False,
        default=str,
    )

    try:
        agent = build_writing_agent()
        response = await asyncio.wait_for(asyncio.to_thread(agent.run, prompt), timeout=90)
        output = WritingOutput.model_validate_json(response.content)
    except Exception as exc:
        raise WritingError("正文编纂失败，请稍后重试") from exc

    sources = []
    for event in events:
        description = event.trigger.get("description")
        sources.append(NovelSource(
            id=event.id,
            description=description if isinstance(description, str) and description.strip() else event.type,
        ))
    novel = NovelOut(**output.model_dump(), sources=sources)
    session.add(ChapterNovel(chapter_id=chapter.id, content=novel.model_dump(mode="json")))
    return novel
