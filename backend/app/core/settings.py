"""全局配置：从 backend/.env 读取，集中管理 LLM 连接、服务与跨域。

.env 用绝对路径定位，这样无论从哪个目录启动 uvicorn 都能正确读取，
不会因为启动目录不同而"读不到配置"。
"""

from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

# backend/ 目录（本文件位于 backend/app/core/settings.py）
BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # ---- LLM：OpenAI 兼容网关 ----
    OPENAI_BASE_URL: str = "http://openbiomed-token.pharmolix.com/v1"
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "ChatDDFM-Auto"

    # ---- 服务 ----
    APP_NAME: str = "万象境 Myriad Chronicle Agent API"
    API_PREFIX: str = "/api"
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # ---- 会话存储（Agno SqliteDb）----
    CONVERSATION_DB: str = str(BACKEND_DIR / "conversations.db")

    # ---- 业务库（PostgreSQL：世界 / 角色 / 关系）----
    # 端口 5433 为 docker-compose.yml 中 myriad-postgres 的宿主机映射
    DATABASE_URL: str = "postgresql+psycopg://myriad:myriad@localhost:5433/myriad_chronicle"

    # ---- 认证 ----
    # 开发环境默认值；部署前必须在 .env 中换成随机密钥，否则 token 可被伪造
    SECRET_KEY: str = "dev-only-secret-change-me"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24

    # ---- 跨域来源（逗号分隔，默认放行 Vite dev server）----
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    @property
    def cors_origin_list(self) -> list[str]:
        """把逗号分隔的 CORS_ORIGINS 拆成列表。"""
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


settings = Settings()
