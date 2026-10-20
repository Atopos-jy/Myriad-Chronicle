"""冒烟测试：健康检查无需 LLM 即可通过。"""

from fastapi.testclient import TestClient

from app.main import app


def test_health() -> None:
    with TestClient(app) as client:
        resp = client.get("/api/health")

    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"
