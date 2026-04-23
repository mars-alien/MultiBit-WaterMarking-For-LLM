from models.model_manager import generate_plain, load_model

# Test basic generation
load_model("gpt2")  # Warm up
text, tokens = generate_plain("How are you", max_new_tokens=30)
print(f"Generated: {text}")
print(f"Tokens: {len(tokens)}")