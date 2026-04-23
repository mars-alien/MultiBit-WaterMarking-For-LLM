import hashlib
import math
import random
from typing import List, Optional

from .hashing import get_position, build_color_array

def compute_z_score(
    token_ids: List[int],
    seed: int,
    radix: int = 4,
    vocab_size: int = 50257,
    symbol_count: int = 20,
    secret_key: str = ""
) -> float:
 
    if len(token_ids) <= 1:
        return 0.0
        
    actual_seed = seed
    if secret_key:
        digest = hashlib.sha256(f"{seed}:{secret_key}".encode()).digest()
        actual_seed = int.from_bytes(digest[:4], "big")
    
    n_tokens = len(token_ids) - 1 
    
   
    expected_green_ratio = 1.0 / radix
    expected_hits = n_tokens * expected_green_ratio
    

    green_hits = 0
    
    for i in range(1, len(token_ids)):
        prev_token = int(token_ids[i - 1])
        curr_token = int(token_ids[i])
        
        try:
           
            position = get_position(prev_token, actual_seed, symbol_count)
            
            
            if position < symbol_count:
                
                color_array = build_color_array(
                    prev_token, position, actual_seed, vocab_size, radix
                )
                
                
                if curr_token < len(color_array):
                    token_color = color_array[curr_token]
                    
                    
                    # Blind-detection convention when symbols are unavailable.
                    target_symbol = 0
                    if token_color == target_symbol:
                        green_hits += 1
                        
        except (IndexError, ValueError, TypeError) as e:
       
            continue
    
    
    variance = n_tokens * expected_green_ratio * (1 - expected_green_ratio)
    
    if variance <= 0:
        return 0.0
    
   
    z_score = (green_hits - expected_hits) / math.sqrt(variance)
    
    return z_score


def compute_z_score_with_symbols(
    token_ids: List[int],
    seed: int,
    radix: int,
    vocab_size: int,
    symbols: List[int],
    secret_key: str = ""
) -> float:
   
    if len(token_ids) <= 1 or not symbols:
        return compute_z_score(token_ids, seed, radix, vocab_size, len(symbols) if symbols else 20, secret_key)
    
    
    actual_seed = seed
    if secret_key:
        digest = hashlib.sha256(f"{seed}:{secret_key}".encode()).digest()
        actual_seed = int.from_bytes(digest[:4], "big")
    
    n_tokens = len(token_ids) - 1
    expected_green_ratio = 1.0 / radix
    expected_hits = n_tokens * expected_green_ratio
    

    green_hits = 0
    
    for i in range(1, len(token_ids)):
        prev_token = int(token_ids[i - 1])
        curr_token = int(token_ids[i])
        
        try:
            position = get_position(prev_token, actual_seed, len(symbols))
            
            if position < len(symbols):
                target_symbol = symbols[position]
                
                
                color_array = build_color_array(
                    prev_token, position, actual_seed, vocab_size, radix
                )
                
                
                if curr_token < len(color_array):
                    if color_array[curr_token] == target_symbol:
                        green_hits += 1
                        
        except (IndexError, ValueError, TypeError):
            continue
    
    # Calculate precise Z-score
    variance = n_tokens * expected_green_ratio * (1 - expected_green_ratio)
    
    if variance <= 0:
        return 0.0
    
    z_score = (green_hits - expected_hits) / math.sqrt(variance)
    return z_score


def compute_generation_z_score_fixed(
    token_ids: List[int],
    seed: int,
    radix: int,
    vocab_size: int,
    symbols_embedded: List[int],
    secret_key: str = "",
) -> float:
    """Compatibility wrapper for generation-time z-score using known embedded symbols."""
    return compute_z_score_with_symbols(
        token_ids=token_ids,
        seed=seed,
        radix=radix,
        vocab_size=vocab_size,
        symbols=symbols_embedded,
        secret_key=secret_key,
    )


def _random_replace(token_ids: List[int], vocab_size: int, rate: float) -> List[int]:
    """Replace `rate` fraction of tokens with random vocab tokens."""
    ids = list(token_ids)
    n_replace = max(1, int(len(ids) * rate))
    positions = random.sample(range(len(ids)), min(n_replace, len(ids)))
    for pos in positions:
        ids[pos] = random.randint(0, vocab_size - 1)
    return ids


def _word_swap(token_ids: List[int], swap_rate: float = 0.15) -> List[int]:
    """Randomly swap adjacent token pairs."""
    ids = list(token_ids)
    n_swaps = max(1, int(len(ids) * swap_rate))
    for _ in range(n_swaps):
        i = random.randint(0, len(ids) - 2)
        ids[i], ids[i + 1] = ids[i + 1], ids[i]
    return ids


def _paraphrase(token_ids: List[int], vocab_size: int, rate: float = 0.10) -> List[int]:
    """Simulated paraphrase: combination of random replace + word swap."""
    ids = _random_replace(token_ids, vocab_size, rate)
    ids = _word_swap(ids, swap_rate=rate)
    return ids

def run_attacks(
    token_ids: List[int],
    seed: int,
    radix: int = 4,
    vocab_size: int = 50257,
    symbol_count: int = 20,
    secret_key: str = "",
    replace_rate: float = 0.15,
    detection_threshold: float = 4.0,
    symbols: Optional[List[int]] = None,
) -> dict:
    def _z(ids: List[int]) -> float:
        if symbols:
            return compute_z_score_with_symbols(ids, seed, radix, vocab_size, symbols, secret_key)
        return compute_z_score(ids, seed, radix, vocab_size, symbol_count, secret_key)

    z_orig = _z(token_ids)

    ids_rand = _random_replace(token_ids, vocab_size, replace_rate)
    z_rand = _z(ids_rand)

    ids_swap = _word_swap(token_ids, swap_rate=replace_rate)
    z_swap = _z(ids_swap)

    ids_para = _paraphrase(token_ids, vocab_size, replace_rate)
    z_para = _z(ids_para)

    return {
        "z_original":            round(z_orig, 6),
        "z_random_replace":      round(z_rand, 6),
        "z_word_swap":           round(z_swap, 6),
        "z_paraphrase":          round(z_para, 6),
        "detected_original":     z_orig > detection_threshold,
        "detected_after_random": z_rand > detection_threshold,
        "detected_after_swap":   z_swap > detection_threshold,
        "detected_after_para":   z_para > detection_threshold,
        "detection_threshold":   detection_threshold,
        "expected_green_ratio":  1.0 / radix,  # For verification
        "attack_params": {
            "replace_rate": replace_rate,
            "vocab_size": vocab_size,
            "radix": radix,
            "symbol_count": symbol_count,
            "secret_key_used": bool(secret_key)
        }
    }

