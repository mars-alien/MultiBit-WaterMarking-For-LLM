from typing import List, Tuple

import numpy as np

from .hashing import _derive_seed, get_position, build_color_array
from .encoder import decode_message


def decode_watermark(
    token_ids: List[int],
    symbol_count: int,
    radix: int,
    seed: int,
    bit_length: int,
    vocab_size: int,
    secret_key: str = "",
    redundancy: int = 1,
) -> Tuple[str, List[int], List[float]]:
    
    derived_seed = _derive_seed(seed, secret_key)


    vote_counts = np.zeros((symbol_count, radix), dtype=np.int32)

    for i in range(1, len(token_ids)):
        prev_token = int(token_ids[i - 1])
        curr_token = int(token_ids[i])

        position = get_position(prev_token, derived_seed, symbol_count)
        color_array = build_color_array(
            prev_token, position, derived_seed, vocab_size, radix
        )
        voted_symbol = int(color_array[curr_token])
        vote_counts[position][voted_symbol] += 1


    recovered_symbols = vote_counts.argmax(axis=1).tolist()

   
    per_position_confidence = []
    for pos in range(symbol_count):
        total = vote_counts[pos].sum()
        if total == 0:
            per_position_confidence.append(0.0)
        else:
            winner_votes = int(vote_counts[pos].max())
            per_position_confidence.append(round(winner_votes / total, 4))

  
    recovered_message = decode_message(recovered_symbols, radix, bit_length)

    return recovered_message, recovered_symbols, per_position_confidence
