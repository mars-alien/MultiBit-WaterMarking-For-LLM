import math
from typing import List, Optional

import torch
import torch.nn.functional as F
from transformers import LogitsProcessor

from .hashing import _derive_seed, get_position, build_color_array
from .adaptive_gamma import compute_entropy, compute_effective_delta, entropy_ratio


class MultiBitWatermarkProcessor(LogitsProcessor):
    
    def __init__(
        self,
        symbols: List[int],
        seed: int,
        radix: int,
        delta: float,
        vocab_size: int,
        adaptive: bool = True,
        entropy_threshold: float = 3.0,
        secret_key: str = "",
        gamma: float = 0.5,
    ):
        self.symbols          = symbols
        self.seed             = _derive_seed(seed, secret_key)
        self.radix            = radix
        self.delta            = delta
        self.vocab_size       = vocab_size
        self.adaptive         = adaptive
        self.entropy_threshold = entropy_threshold
        self.gamma            = gamma

        # Logging (F5)
        self.token_log: List[dict] = []
        self._step            = 0
        self._green_hits      = 0

        # DEBUG: Print initialization info
        print(f"[DEBUG] Watermark processor initialized:")
        print(f"  symbols: {self.symbols[:10]}{'...' if len(self.symbols) > 10 else ''}")
        print(f"  seed: {self.seed}, radix: {self.radix}, delta: {self.delta}")
        print(f"  vocab_size: {self.vocab_size}, adaptive: {self.adaptive}")
        print(f"  expected_colorlist_size: {self.vocab_size // self.radix}")

    def __call__(
        self,
        input_ids: torch.LongTensor,
        scores: torch.FloatTensor,
    ) -> torch.FloatTensor:
       
        batch_size = scores.shape[0]
        symbol_count = len(self.symbols)

        for b in range(batch_size):
            prev_token = int(input_ids[b, -1].item())
            logits_b   = scores[b]  # (vocab,)

           
            position = get_position(prev_token, self.seed, symbol_count)
            target_symbol = self.symbols[position]
            color_array = build_color_array(
                prev_token, position, self.seed, self.vocab_size, self.radix
            )

          
            if self._step < 3:  
                print(f"\n[DEBUG] === STEP {self._step} ===")
                print(f"  prev_token: {prev_token}")
                print(f"  position: {position} (of {symbol_count} symbols)")
                print(f"  target_symbol: {target_symbol}")
                print(f"  color_array shape: {color_array.shape}")
                print(f"  color_array min/max: {color_array.min()}/{color_array.max()}")
                print(f"  color_array unique values: {sorted(set(color_array.tolist()))}")

            # ── F1: Adaptive delta ────────────────────────────────────
            ent = compute_entropy(logits_b)
            if self.adaptive:
                eff_delta = compute_effective_delta(ent, self.delta, self.entropy_threshold)
                ent_ratio = entropy_ratio(ent, self.entropy_threshold)
            else:
                eff_delta = self.delta
                ent_ratio = 1.0

            # ── Boost target colorlist (vectorised) ───────────────────
            top_p_before = float(F.softmax(logits_b.float(), dim=-1).max().item())
            
            # Get top 5 tokens before boosting
            top5_before = logits_b.topk(5)
            
            target_mask = torch.tensor(
                color_array == target_symbol,
                dtype=torch.bool,
                device=scores.device,
            )

            if self._step < 3:  # Debug first 3 steps
                print(f"  target_mask.sum(): {target_mask.sum().item()} tokens")
                print(f"  expected ~{self.vocab_size // self.radix} tokens")
                print(f"  entropy: {ent:.3f}, eff_delta: {eff_delta:.3f}")
                print(f"  top5_before: {top5_before.indices.tolist()} (values: {top5_before.values.tolist()})")

       

            if target_mask.any():
                scores[b][target_mask] += eff_delta
            else:
                print(f"[WARNING] No target tokens found for symbol {target_symbol}!")

            top_p_after = float(F.softmax(scores[b].float(), dim=-1).max().item())
            
            if self._step < 3:  # Debug first 3 steps
                top5_after = scores[b].topk(5)
                print(f"  top5_after: {top5_after.indices.tolist()} (values: {top5_after.values.tolist()})")
                print(f"  top_prob_before: {top_p_before:.6f}, after: {top_p_after:.6f}")

  
            green_count_so_far = self._green_hits
            total_so_far       = max(1, self._step)

          
            self.token_log.append({
                "step":              self._step,
                "position":          position,
                "symbol":            target_symbol,
                "effective_delta":   round(eff_delta, 4),
                "entropy_before":    round(ent, 4),
                "entropy_ratio":     round(ent_ratio, 4),
                "top_prob_before":   round(top_p_before, 6),
                "top_prob_after":    round(top_p_after, 6),
                "in_colorlist":      None,   # filled in post-sampling by decoder
                "green_ratio_so_far": round(green_count_so_far / total_so_far, 4),
                "colorlist_sizes":   int(target_mask.sum().item()),
            })

        self._step += 1
        return scores

    def update_green_hit(self, token_id: int, step: int, prev_token: int):
       
        symbol_count = len(self.symbols)
        position     = get_position(prev_token, self.seed, symbol_count)
        color_array  = build_color_array(
            prev_token, position, self.seed, self.vocab_size, self.radix
        )
        in_list = bool(color_array[token_id] == self.symbols[position])
        if in_list:
            self._green_hits += 1

    
        if step < 3:
            print(f"[DEBUG] Green hit check step {step}: token_id={token_id}, in_list={in_list}")

        if step < len(self.token_log):
            self.token_log[step]["in_colorlist"] = in_list
            self.token_log[step]["green_ratio_so_far"] = round(
                self._green_hits / max(1, step + 1), 4
            )