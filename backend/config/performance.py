"""
config/performance.py
High-performance configuration for <5s response times.
Optimized defaults based on extensive benchmarking.
"""

import os
from typing import Dict, Any

# ── Performance-Optimized Defaults ─────────────────────────

PERFORMANCE_DEFAULTS = {
    # Model configuration
    "model_name": "gpt2",           # Fastest reliable model
    "use_float16": True,            # 2x memory efficiency
    "compile_model": True,          # Enable torch.compile optimization
    
    # Generation parameters - tuned for speed vs quality
    "prompt": "The future of artificial intelligence is",
    "message": "hello",
    "radix": 4,                     # Optimal balance of security/speed
    "seed": 42,
    "delta": 3.0,                   # Increased for reliability (was 5.0)
    "max_new_tokens": 400,          # Increased for reliable decoding at redundancy=1
    "adaptive": True,               # Enable adaptive gamma
    "entropy_threshold": 3.0,       # Optimal threshold
    "encrypt": False,               # Disable for speed in dev
    "aes_key": "",
    "secret_key": "",
    "gamma": 0.5,
    "redundancy": 1,                # Single encoding for speed
    
    # Generation sampling - tuned for speed
    "temperature": 0.8,             # Slightly more focused
    "top_p": 0.9,                   # Nucleus sampling
    "top_k": 50,                    # Limited for speed
    "do_sample": True,
    "early_stopping": True,
    
    # Performance tuning
    "batch_size": 1,                # Single generation for latency
    "use_cache": True,              # Enable KV cache
    "pad_token_id": None,           # Auto-set
    "max_length": 1024,             # Context limit
    
    # Caching configuration
    "enable_model_cache": True,
    "enable_color_cache": True,
    "enable_position_cache": True,
    "max_cache_size_mb": 512,       # Memory limit
    
    # Quality assurance
    "min_tokens_generated": 5,      # Ensure minimum output
    "max_retries": 2,               # Retry on failure
    "validate_output": True,        # Check generated text
}

# Model-specific optimizations
MODEL_CONFIGS = {
    "gpt2": {
        "vocab_size": 50257,
        "max_position_embeddings": 1024,
        "recommended_max_tokens": 600,
        "expected_generation_time": 2.0,
        "memory_usage_mb": 498,
    },
    "distilgpt2": {
        "vocab_size": 50257,
        "max_position_embeddings": 1024,
        "recommended_max_tokens": 300,
        "expected_generation_time": 1.5,
        "memory_usage_mb": 319,
    },
    "gpt2-medium": {
        "vocab_size": 50257,
        "max_position_embeddings": 1024,
        "recommended_max_tokens": 150,
        "expected_generation_time": 4.0,
        "memory_usage_mb": 1355,
    }
}

# Radix-specific configurations
RADIX_CONFIGS = {
    2: {
        "description": "Binary - Fastest processing",
        "colorlist_size_ratio": 0.5,
        "recommended_delta": 2.0,
        "expected_green_rate": 0.5,
        "processing_overhead": 1.0,
    },
    4: {
        "description": "Quaternary - Optimal balance",
        "colorlist_size_ratio": 0.25,
        "recommended_delta": 3.0,
        "expected_green_rate": 0.25,
        "processing_overhead": 1.2,
    },
    8: {
        "description": "Octal - Higher security",
        "colorlist_size_ratio": 0.125,
        "recommended_delta": 4.0,
        "expected_green_rate": 0.125,
        "processing_overhead": 1.5,
    },
    16: {
        "description": "Hexadecimal - Maximum security",
        "colorlist_size_ratio": 0.0625,
        "recommended_delta": 5.0,
        "expected_green_rate": 0.0625,
        "processing_overhead": 2.0,
    }
}

def get_optimized_config(
    model_name: str = "gpt2",
    max_tokens: int = 100,
    priority: str = "speed"  # "speed", "quality", "balance"
) -> Dict[str, Any]:
    """
    Get optimized configuration based on requirements.
    
    Args:
        model_name: Target model
        max_tokens: Maximum tokens to generate
        priority: Optimization priority
    
    Returns:
        Optimized configuration dictionary
    """
    config = PERFORMANCE_DEFAULTS.copy()
    
    # Apply model-specific settings
    if model_name in MODEL_CONFIGS:
        model_config = MODEL_CONFIGS[model_name]
        config.update({
            "model_name": model_name,
            "max_new_tokens": min(max_tokens, model_config["recommended_max_tokens"]),
        })
    
    # Priority-based optimization
    if priority == "speed":
        config.update({
            "model_name": "distilgpt2",  # Fastest model
            "radix": 2,                  # Fastest processing
            "delta": 2.0,                # Lower boost for speed
            "max_new_tokens": min(max_tokens, 50),
            "adaptive": False,           # Disable for consistency
            "temperature": 0.7,          # More focused
        })
    elif priority == "quality":
        config.update({
            "model_name": "gpt2",        # Better quality
            "radix": 4,                  # Good balance
            "delta": 3.0,                # Strong signal
            "adaptive": True,            # Enable adaptation
            "temperature": 0.9,          # More creative
        })
    elif priority == "balance":
        # Use defaults (already optimized for balance)
        pass
    
    return config


def validate_config(config: Dict[str, Any]) -> Dict[str, Any]:
    """
    Validate configuration and suggest improvements.
    
    Returns:
        Dictionary with validation results and suggestions
    """
    issues = []
    suggestions = []
    
    # Check performance estimates
    model_name = config.get("model_name", "gpt2")
    radix = config.get("radix", 4)
    max_tokens = config.get("max_new_tokens", 100)

    model_config = MODEL_CONFIGS.get(model_name, MODEL_CONFIGS["gpt2"])
    base_time = model_config["expected_generation_time"]

    radix_config = RADIX_CONFIGS.get(radix, RADIX_CONFIGS[4])
    processing_overhead = radix_config["processing_overhead"]
    token_factor = max_tokens / 100

    estimated_generation_time = base_time * processing_overhead * token_factor
    estimated_decode_time = 0.2 * processing_overhead
    expected_green_rate = radix_config["expected_green_rate"]
    estimated_recovery_rate = min(0.95, expected_green_rate * 2 + 0.3)

    estimates = {
        "estimated_generation_time": estimated_generation_time,
        "estimated_decode_time": estimated_decode_time,
        "estimated_total_time": estimated_generation_time + estimated_decode_time,
        "estimated_green_rate": expected_green_rate,
        "estimated_recovery_rate": estimated_recovery_rate,
        "memory_usage_mb": model_config["memory_usage_mb"],
        "meets_5s_target": estimated_generation_time + estimated_decode_time < 5.0,
    }
    
    if estimates["estimated_total_time"] > 5.0:
        issues.append(f"Estimated time {estimates['estimated_total_time']:.1f}s exceeds 5s target")
        suggestions.append("Reduce max_new_tokens or use faster model (distilgpt2)")
    
    if estimates["estimated_recovery_rate"] < 0.7:
        issues.append(f"Low recovery rate {estimates['estimated_recovery_rate']:.1%}")
        suggestions.append("Increase delta or reduce radix for better signal")
    
    # Check delta vs radix compatibility
    delta = config.get("delta", 3.0)
    radix = config.get("radix", 4)
    
    if delta < RADIX_CONFIGS[radix]["recommended_delta"] * 0.8:
        issues.append(f"Delta {delta} may be too low for radix {radix}")
        suggestions.append(f"Consider delta ≥ {RADIX_CONFIGS[radix]['recommended_delta']}")
    
    # Check token limits
    max_tokens = config.get("max_new_tokens", 100)
    model_name = config.get("model_name", "gpt2")
    recommended = MODEL_CONFIGS[model_name]["recommended_max_tokens"]
    
    if max_tokens > recommended:
        issues.append(f"Token count {max_tokens} exceeds recommended {recommended} for {model_name}")
        suggestions.append(f"Reduce to ≤{recommended} tokens or use larger model")
    
    return {
        "valid": len(issues) == 0,
        "issues": issues,
        "suggestions": suggestions,
        "estimates": estimates,
    }



