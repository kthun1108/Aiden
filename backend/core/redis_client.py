"""
Scourt Dev AI Agent - Redis 클라이언트 설정
"""

import redis.asyncio as redis
from app.core.config import settings

# Redis 클라이언트 생성
redis_client = redis.from_url(
    settings.REDIS_URL,
    decode_responses=True,
    socket_connect_timeout=5,
    socket_timeout=5,
    retry_on_timeout=True
)


async def get_redis():
    """Redis 클라이언트 의존성"""
    return redis_client


class RedisService:
    """Redis 서비스 클래스"""
    
    def __init__(self, redis_client):
        self.redis = redis_client
    
    async def set(self, key: str, value: str, expire: int = None):
        """값 설정"""
        return await self.redis.set(key, value, ex=expire)
    
    async def get(self, key: str):
        """값 조회"""
        return await self.redis.get(key)
    
    async def delete(self, key: str):
        """값 삭제"""
        return await self.redis.delete(key)
    
    async def exists(self, key: str):
        """키 존재 여부 확인"""
        return await self.redis.exists(key)
    
    async def set_json(self, key: str, value: dict, expire: int = None):
        """JSON 값 설정"""
        import json
        return await self.redis.set(key, json.dumps(value), ex=expire)
    
    async def get_json(self, key: str):
        """JSON 값 조회"""
        import json
        value = await self.redis.get(key)
        return json.loads(value) if value else None
    
    async def increment(self, key: str, amount: int = 1):
        """값 증가"""
        return await self.redis.incrby(key, amount)
    
    async def expire(self, key: str, seconds: int):
        """만료 시간 설정"""
        return await self.redis.expire(key, seconds)
