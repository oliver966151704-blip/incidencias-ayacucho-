import json
import os

import redis
from redis.exceptions import RedisError

REDIS_URL = os.getenv(
    "REDIS_URL",
    "redis://localhost:6379/0"
)

cliente_redis = redis.Redis.from_url(
    REDIS_URL,
    decode_responses=True,
    socket_connect_timeout=1,
    socket_timeout=1
)

TTL_CACHE = 60


def obtener_cache(clave: str):
    try:
        resultado = cliente_redis.get(clave)

        if resultado is None:
            return None

        return json.loads(resultado)

    except (RedisError, ValueError):
        return None


def guardar_cache(clave: str, datos, ttl: int = TTL_CACHE):
    try:
        cliente_redis.setex(
            clave,
            ttl,
            json.dumps(datos, ensure_ascii=False)
        )
    except (RedisError, TypeError):
        pass


def invalidar_cache():
    try:
        claves = list(
            cliente_redis.scan_iter(
                match="incidencias:*",
                count=100
            )
        )

        if claves:
            cliente_redis.delete(*claves)

    except RedisError:
        pass


def estado_redis():
    try:
        return cliente_redis.ping()
    except RedisError:
        return False