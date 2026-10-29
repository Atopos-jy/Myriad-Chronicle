"""JSON API 成功响应及全局异常响应。流式响应和 204 不经过包装。"""

from typing import Generic, TypeVar

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from starlette.exceptions import HTTPException

T = TypeVar("T")


class ApiResponse(BaseModel, Generic[T]):
    success: bool
    message: str
    data: T | None
    code: int = 200


def ok(data: T, message: str = "成功", code: int = 200) -> ApiResponse[T]:
    return ApiResponse(success=True, message=message, data=data, code=code)


def install_error_handlers(app: FastAPI) -> None:
    """保留 HTTP 状态与响应头，避免未处理异常向客户端暴露内部信息。"""

    @app.exception_handler(HTTPException)
    async def http_error(_: Request, exc: HTTPException) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            headers=exc.headers,
            content=ApiResponse[None](
                success=False, message=str(exc.detail), data=None, code=exc.status_code,
            ).model_dump(),
        )

    @app.exception_handler(RequestValidationError)
    async def validation_error(_: Request, exc: RequestValidationError) -> JSONResponse:
        return JSONResponse(
            status_code=422,
            content=ApiResponse[None](
                success=False, message="请求参数校验失败", data=None, code=422,
            ).model_dump(),
        )

    @app.exception_handler(Exception)
    async def internal_error(_: Request, exc: Exception) -> JSONResponse:
        return JSONResponse(
            status_code=500,
            content=ApiResponse[None](
                success=False, message="服务器内部错误", data=None, code=500,
            ).model_dump(),
        )
