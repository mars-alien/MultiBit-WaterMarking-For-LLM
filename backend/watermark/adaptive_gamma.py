import math
import torch
import torch.nn.functional as F


def compute_entropy(logits: torch.Tensor) -> float:
   
    probs = F.softmax(logits.float(), dim=-1)

    log_probs = torch.log(probs.clamp(min=1e-10))
    entropy = -(probs * log_probs).sum().item()
    return entropy


def compute_effective_delta(
    entropy: float,
    delta: float,
    threshold: float = 3.0,
) -> float:
   
    ratio = min(1.0, entropy / threshold) if threshold > 0 else 1.0
    return delta * ratio


def entropy_ratio(entropy: float, threshold: float = 3.0) -> float:
    
    return min(1.0, entropy / threshold) if threshold > 0 else 1.0
