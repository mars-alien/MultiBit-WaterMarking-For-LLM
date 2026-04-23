
import math
from typing import List


def _bits_per_symbol(radix: int) -> int:
   
    if radix not in (2, 4, 8, 16):
        raise ValueError(f"radix must be 2, 4, 8, or 16; got {radix}")
    return int(math.log2(radix))


def _bytes_to_bits(data: bytes) -> List[int]:
   
    bits = []
    for byte in data:
        for shift in range(7, -1, -1):
            bits.append((byte >> shift) & 1)
    return bits


def _bits_to_bytes(bits: List[int]) -> bytes:
    
    remainder = len(bits) % 8
    if remainder:
        bits = bits + [0] * (8 - remainder)
    result = bytearray()
    for i in range(0, len(bits), 8):
        byte = 0
        for b in bits[i : i + 8]:
            byte = (byte << 1) | b
        result.append(byte)
    return bytes(result)


def _bits_to_symbols(bits: List[int], bps: int) -> List[int]:
   
    remainder = len(bits) % bps
    if remainder:
        bits = bits + [0] * (bps - remainder)
    symbols = []
    for i in range(0, len(bits), bps):
        val = 0
        for b in bits[i : i + bps]:
            val = (val << 1) | b
        symbols.append(val)
    return symbols


def _symbols_to_bits(symbols: List[int], bps: int) -> List[int]:
    
    bits = []
    for sym in symbols:
        for shift in range(bps - 1, -1, -1):
            bits.append((sym >> shift) & 1)
    return bits


def encode_message(msg: str, radix: int) -> dict:
   
    bps = _bits_per_symbol(radix)
    raw_bytes = msg.encode("utf-8")
    bits = _bytes_to_bits(raw_bytes)
    bit_length = len(bits)
    symbols = _bits_to_symbols(bits, bps)
    return {
        "symbols":      symbols,
        "bit_length":   bit_length,
        "symbol_count": len(symbols),
    }


def decode_message(symbols: List[int], radix: int, bit_length: int) -> str:
   
    bps = _bits_per_symbol(radix)
    bits = _symbols_to_bits(symbols, bps)
  
    bits = bits[:bit_length]
    raw_bytes = _bits_to_bytes(bits)
  
    return raw_bytes.decode("utf-8", errors="replace")
