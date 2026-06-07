"""
redis_client.py - Tiny factory for the Redis connection used by the completion path.

The ML service only uses Redis for ONE thing: LPUSHing completion messages to
the `ml:completion` list after scoring a vehicle. The API picks them up via
BRPOP. We don't subscribe, don't cache, don't do anything else here.

REDIS_URL is injected by docker-compose (see compose file's fleetpredict-ml env).
We read it lazily inside the function so imports don't fail if the env var is
missing at module load time — easier to test and run in isolation.
"""
import os
import redis


def get_redis_client() -> redis.Redis:
    """Build a Redis client from REDIS_URL. Raises KeyError if unset."""
    url = os.environ["REDIS_URL"]
    # decode_responses=True -> bytes come back as str, so json.loads() just works.
    return redis.from_url(url, decode_responses=True)
