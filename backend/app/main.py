"""FastAPI 入口：挂载 CORS、健康检查与业务路由。"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.response import ApiResponse, install_error_handlers, ok
from app.api.routes import (
    agent_router,
    auth_router,
    characters_router,
    chat_router,
    memory_router,
    places_router,
    relationships_router,
    story_router,
    worlds_router,
)
from app.core.settings import settings
from app.storage.pg import init_db


@asynccontextmanager
async def lifespan(_: FastAPI):
    """启动时按 ORM 元数据建表（已存在的表跳过）。"""
    init_db()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="0.1.0",
    lifespan=lifespan,
    responses={
        code: {"model": ApiResponse[None]}
        for code in (400, 401, 403, 404, 409, 422, 500, 502)
    },
)
install_error_handlers(app)

# 放行前端（Vite dev server）跨域调用
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

for router in (
    auth_router,
    chat_router,
    worlds_router,
    characters_router,
    relationships_router,
    memory_router,
    agent_router,
    places_router,
    story_router,
):
    app.include_router(router, prefix=settings.API_PREFIX)


@app.get("/api/health", tags=["health"], response_model=ApiResponse[dict[str, str]])
async def health() -> ApiResponse[dict[str, str]]:
    """健康检查：不依赖 LLM，供探针与冒烟测试使用。"""
    return ok({"status": "ok", "app": settings.APP_NAME})


def main() -> None:
    """本地开发入口：uv run python -m app.main"""
    import uvicorn

    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)


if __name__ == "__main__":
    main()
