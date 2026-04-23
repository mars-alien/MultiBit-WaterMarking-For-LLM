#  python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

import uuid
from datetime import datetime, timezone
from typing import Optional


_mongo_available = False
_db = None

try:
    from pymongo import MongoClient
    from pymongo.errors import ServerSelectionTimeoutError

    _client = MongoClient("mongodb://localhost:27017/", serverSelectionTimeoutMS=2000)
    _client.server_info()         
    _db = _client["watermarklab"]
    _mongo_available = True
    print("[DB] Connected to MongoDB.")
except Exception as e:
    print(f"[DB] MongoDB unavailable ({e}). Using in-memory fallback.")



_mem_store: dict = {}


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _new_id() -> str:
    return str(uuid.uuid4())

def save_generation(data: dict) -> str:
    
    gen_id = data.get("generation_id") or _new_id()
    record = {**data, "generation_id": gen_id, "saved_at": _now_iso()}

    if _mongo_available and _db is not None:
        try:
            _db["generations"].replace_one(
                {"generation_id": gen_id}, record, upsert=True
            )
        except Exception as e:
            print(f"[DB] Mongo write failed: {e}. Falling back to memory.")
            _mem_store[gen_id] = record
    else:
        _mem_store[gen_id] = record

    return gen_id


def get_generation(generation_id: str) -> Optional[dict]:
   
    if _mongo_available and _db is not None:
        try:
            doc = _db["generations"].find_one(
                {"generation_id": generation_id}, {"_id": 0}
            )
            return doc
        except Exception as e:
            print(f"[DB] Mongo read failed: {e}. Trying memory.")

    return _mem_store.get(generation_id)


def save_evaluation(data: dict) -> str:
  
    eval_id = _new_id()
    record  = {**data, "eval_id": eval_id, "saved_at": _now_iso()}

    if _mongo_available and _db is not None:
        try:
            _db["evaluations"].insert_one(record)
            return eval_id
        except Exception as e:
            print(f"[DB] Mongo write failed: {e}. Falling back to memory.")

    _mem_store[f"eval:{eval_id}"] = record
    return eval_id
