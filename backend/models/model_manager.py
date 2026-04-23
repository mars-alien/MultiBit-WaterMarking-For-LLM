import time
from typing import Optional, Tuple

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, LogitsProcessorList

_MODEL_CACHE: dict = {}

SUPPORTED_MODELS = [
    "gpt2",
    "distilgpt2",
    "gpt2-medium",
    "facebook/opt-125m",
]


def load_model(model_name: str) -> Tuple:
    
    if model_name not in SUPPORTED_MODELS:
        raise ValueError(
            f"Unsupported model '{model_name}'. Choose from: {SUPPORTED_MODELS}"
        )

    if model_name in _MODEL_CACHE:
        return _MODEL_CACHE[model_name]

    print(f"[ModelManager] Loading {model_name}…")
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    model     = AutoModelForCausalLM.from_pretrained(model_name)

   
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token
    if model.config.pad_token_id is None:
        model.config.pad_token_id = tokenizer.eos_token_id

    model.eval()
    device = "cuda" if torch.cuda.is_available() else "cpu"
    model.to(device)

    _MODEL_CACHE[model_name] = (model, tokenizer)
    print(f"[ModelManager] {model_name} loaded on {device}. Vocab size: {tokenizer.vocab_size}")
    return model, tokenizer


def warmup_model(model_name: str = "gpt2"):

    try:
        model, tokenizer = load_model(model_name)
        device = next(model.parameters()).device
        dummy  = tokenizer("Hello", return_tensors="pt").to(device)
        with torch.no_grad():
            model.generate(**dummy, max_new_tokens=5, do_sample=False)
        print(f"[ModelManager] Warmup complete for {model_name}.")
    except Exception as e:
        print(f"[ModelManager] Warmup failed: {e}")


def generate_watermarked(
    prompt: str,
    processor,         
    max_new_tokens: int,
    model_name: str = "gpt2",
) -> dict:
 
    model, tokenizer = load_model(model_name)
    device = next(model.parameters()).device

    inputs = tokenizer(prompt, return_tensors="pt").to(device)
    input_len = inputs["input_ids"].shape[1]

    t0 = time.perf_counter()
    with torch.no_grad():
        output_ids = model.generate(
            **inputs,
            max_new_tokens=max_new_tokens,
            do_sample=True,
            temperature=1.0,
            logits_processor=LogitsProcessorList([processor]),
            eos_token_id=None,
            pad_token_id=tokenizer.eos_token_id,
        )
    elapsed = time.perf_counter() - t0

   
    full_ids = output_ids[0].tolist()
    for step, i in enumerate(range(input_len, len(full_ids))):
        prev_token = full_ids[i - 1]
        curr_token = full_ids[i]
        processor.update_green_hit(curr_token, step, prev_token)

    generated_text = tokenizer.decode(full_ids, skip_special_tokens=True)
    generated_only = tokenizer.decode(full_ids[input_len:], skip_special_tokens=True)
    tokens_gen = len(full_ids) - input_len

    return {
        "generated_text":   generated_text,
        "generated_only":   generated_only,
        "token_ids":        full_ids,
        "prompt_ids":       full_ids[:input_len],
        "elapsed":          elapsed,
        "tokens_generated": tokens_gen,
        "tokens_per_second": round(tokens_gen / elapsed, 2) if elapsed > 0 else 0,
    }


def generate_plain(
    prompt: str,
    max_new_tokens: int,
    model_name: str = "gpt2",
) -> Tuple[str, list]:
  
    model, tokenizer = load_model(model_name)
    device = next(model.parameters()).device

    inputs   = tokenizer(prompt, return_tensors="pt").to(device)
    input_len = inputs["input_ids"].shape[1]

    with torch.no_grad():
        output_ids = model.generate(
            **inputs,
            max_new_tokens=max_new_tokens,
            do_sample=True,
            temperature=1.0,
        )

    full_ids = output_ids[0].tolist()
    text     = tokenizer.decode(full_ids, skip_special_tokens=True)
    return text, full_ids


def compute_perplexity(token_ids: list, model_name: str = "gpt2") -> float:
   
    model, _ = load_model(model_name)
    device   = next(model.parameters()).device

    ids = torch.tensor([token_ids], dtype=torch.long, device=device)
    with torch.no_grad():
        output = model(ids, labels=ids)
    # output.loss is mean cross-entropy; perplexity = exp(loss)
    import math
    return round(math.exp(output.loss.item()), 4)

