import hashlib
import os

from Crypto.Cipher import AES
from Crypto.Util.Padding import pad, unpad


def _derive_key(key: str) -> bytes:
    
    return hashlib.sha256(key.encode("utf-8")).digest()


def encrypt_message(msg: str, key: str) -> str:
   
    aes_key = _derive_key(key)
    iv      = os.urandom(16)
    cipher  = AES.new(aes_key, AES.MODE_CBC, iv)
    ct      = cipher.encrypt(pad(msg.encode("utf-8"), AES.block_size))
    return (iv + ct).hex()


def decrypt_message(hex_str: str, key: str) -> str:
   
    raw     = bytes.fromhex(hex_str)
    iv      = raw[:16]
    ct      = raw[16:]
    aes_key = _derive_key(key)
    cipher  = AES.new(aes_key, AES.MODE_CBC, iv)
    plain   = unpad(cipher.decrypt(ct), AES.block_size)
    return plain.decode("utf-8")
