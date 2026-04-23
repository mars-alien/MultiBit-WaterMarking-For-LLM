import hashlib
from functools import lru_cache

import numpy as np


def _sha256_int(data: bytes) -> int:
    
    return int.from_bytes(hashlib.sha256(data).digest(), "big")


def _token_seed_bytes(prev_token: int, seed: int) -> bytes:
    
    return prev_token.to_bytes(4, "big") + seed.to_bytes(8, "big")


def _derive_seed(seed: int, secret_key: str) -> int:
    if not secret_key:
        return seed
    raw = f"{seed}:{secret_key}".encode("utf-8")
    digest = hashlib.sha256(raw).digest()
    return int.from_bytes(digest[:4], "big")


def get_position(prev_token: int, seed: int, symbol_count: int) -> int:
   

    raw = _sha256_int(_token_seed_bytes(prev_token, seed))
    return raw % symbol_count


@lru_cache(maxsize=1024)
def build_color_array(
    prev_token: int,
    position: int,
    seed: int,
    vocab_size: int,
    radix: int,
) -> np.ndarray:
    
    # Build hash key
    key_bytes = (
        prev_token.to_bytes(4, "big")
        + seed.to_bytes(8, "big")
        + position.to_bytes(4, "big")
    )
    digest = hashlib.sha256(key_bytes).digest()
    rng_seed = int.from_bytes(digest[:4], "big")

   
    rng = np.random.Generator(np.random.PCG64(rng_seed))
    indices = np.arange(vocab_size, dtype=np.int32)
    rng.shuffle(indices)

    # Assign partition labels
    color_array = np.empty(vocab_size, dtype=np.int8)
    partition_size = vocab_size // radix
    for r in range(radix):
        start = r * partition_size
        end = start + partition_size if r < radix - 1 else vocab_size
        color_array[indices[start:end]] = r

    return color_array