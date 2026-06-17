"""
EcoVision — Backend with MobileNetV2 + Ollama Gemma4

Uses MobileNetV2 (ImageNet) to identify the species from the uploaded image,
then passes the identified species name to gemma4:e4b via Ollama to generate
a comprehensive biological JSON profile.

Note: gemma4:e4b's vision projector on Q4_K_M quantization produces incorrect
image embeddings on this hardware, so we use MobileNetV2 as the primary
visual classifier and Gemma4 purely for text-based profile generation.
"""

import base64
import io
import json
import os
import re
import traceback

import numpy as np
import requests
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from PIL import Image

# ── Load TF ──────────────────────────────────────────────────────────────────
try:
    import tensorflow as tf
    from tensorflow.keras.applications.mobilenet_v2 import (
        MobileNetV2, preprocess_input, decode_predictions
    )
    _TF_AVAILABLE = True
except ImportError:
    _TF_AVAILABLE = False

OLLAMA_URL = "http://localhost:11434/api/chat"
MODEL_NAME = "gemma4:e4b"
MAX_SIZE   = 512

_BASE = os.path.dirname(os.path.abspath(__file__))

# ── MobileNetV2 for species identification ────────────────────────────────────
_MOBILENET = None

def _load():
    global _MOBILENET
    if not _TF_AVAILABLE:
        print("[EcoVision] WARNING: TensorFlow not available. Install it for image classification.")
        return
    try:
        _MOBILENET = MobileNetV2(weights="imagenet")
        print("[EcoVision] MobileNetV2 (ImageNet) loaded for species identification.")
    except Exception as e:
        print(f"[EcoVision] Failed to load MobileNetV2: {e}")

def _warm():
    if _MOBILENET:
        _MOBILENET.predict(np.zeros((1, 224, 224, 3), np.float32), verbose=0)
        print("[EcoVision] MobileNetV2 warmed up.")

# ── Image Classification with MobileNetV2 ────────────────────────────────────
def classify_image(b64: str) -> list:
    """Classify an image using MobileNetV2 and return top 3 predictions."""
    if not _MOBILENET:
        return []
    try:
        raw = base64.b64decode(b64)
        img = Image.open(io.BytesIO(raw)).convert("RGB").resize((224, 224))
        img_array = np.array(img, dtype=np.float32)
        img_array = preprocess_input(img_array.reshape(1, 224, 224, 3))
        preds = _MOBILENET.predict(img_array, verbose=0)
        results = decode_predictions(preds, top=3)[0]
        return [(label, float(conf)) for (_, label, conf) in results]
    except Exception as e:
        print(f"[EcoVision] MobileNetV2 classification error: {e}")
        return []

# ── Processing ───────────────────────────────────────────────────────────────
def process_img(b64: str) -> str:
    """Resize and compress for faster processing."""
    img = Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGB")
    img.thumbnail((MAX_SIZE, MAX_SIZE))
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=85)
    return base64.b64encode(buf.getvalue()).decode()

def extract_json(text: str) -> dict:
    """Robustly extract JSON from model output that may contain markdown fences or extra text."""
    text = text.strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    # Try extracting from markdown code fences
    fence_match = re.search(r'```(?:json)?\s*\n?(.*?)\n?\s*```', text, re.DOTALL)
    if fence_match:
        try:
            return json.loads(fence_match.group(1).strip())
        except json.JSONDecodeError:
            pass

    # Try finding the first { ... } block (greedy)
    brace_match = re.search(r'\{.*\}', text, re.DOTALL)
    if brace_match:
        try:
            return json.loads(brace_match.group(0))
        except json.JSONDecodeError:
            pass

    raise ValueError(f"Could not extract JSON from model output: {text[:200]}")

# ── Analysis ─────────────────────────────────────────────────────────────────
SYSTEM_PROMPT = """You are a biological species identification expert.
Given a species name identified by an image classifier, provide detailed biological information.
Respond ONLY with a JSON object. Do NOT wrap the JSON in markdown code fences.

Required JSON schema:
{
  "name": "Common name of the species",
  "scientific": "Scientific name (binomial nomenclature)",
  "type": "plant" or "animal" or "fungus",
  "breed": "specific breed or subspecies if applicable, otherwise empty string",
  "variety": "cultivar or variety if applicable, otherwise empty string",
  "confidence": 70-99,
  "kingdom": "Animalia/Plantae/Fungi etc.",
  "order": "taxonomic order",
  "family": "taxonomic family",
  "genus": "taxonomic genus",
  "nativeRegion": "native geographic region",
  "habitat": "typical habitat description",
  "lifespan": "typical lifespan",
  "description": "2-3 sentence description of the species",
  "physicalCharacteristics": [{"label": "Size", "value": "..."}, {"label": "Weight", "value": "..."}, {"label": "Color", "value": "..."}],
  "behavior": ["behavioral fact 1", "behavioral fact 2"],
  "ecosystemRole": "role in ecosystem",
  "conservationStatus": "IUCN status or Not Evaluated",
  "pollinators": ["pollinator1"] or [],
  "threats": ["threat1", "threat2"],
  "usefulness": [{"icon": "🌿", "title": "Use title", "description": "description of use"}]
}"""

def run_analysis(b64: str):
    # 1. Classify the image using MobileNetV2
    predictions = classify_image(b64)
    
    if not predictions:
        raise ValueError("Could not classify image. TensorFlow/MobileNetV2 not available.")
    
    top_label = predictions[0][0].replace("_", " ")
    top_conf = predictions[0][1]
    
    # Format all predictions for context
    pred_text = ", ".join([f"{label.replace('_', ' ')} ({conf:.0%})" for label, conf in predictions])
    print(f"[EcoVision] MobileNetV2 predictions: {pred_text}")

    # 2. Build user message with the identified species
    user_content = (
        f"The image classifier identified this as: {top_label} (confidence: {top_conf:.0%}).\n"
        f"Other possibilities: {pred_text}.\n"
        f"Provide detailed biological information for '{top_label}' as the JSON object."
    )

    # 3. Use Ollama gemma4:e4b for text-based profile generation (no image needed)
    payload = {
        "model": MODEL_NAME,
        "messages": [
            {
                "role": "system",
                "content": SYSTEM_PROMPT
            },
            {
                "role": "user",
                "content": user_content
            }
        ],
        "stream": False,
        "options": {
            "temperature": 0.3,
            "num_predict": 1200
        }
    }

    try:
        r = requests.post(OLLAMA_URL, json=payload, timeout=120)
        r.raise_for_status()
        raw = r.json().get("message", {}).get("content", "{}")
        print(f"[EcoVision] Raw Output: {raw[:200]}...")
        result = extract_json(raw)
        
        # Override confidence with MobileNetV2 confidence (scaled to 60-95 range)
        result["confidence"] = max(60, min(95, int(top_conf * 100 + 40)))
        
        # Normalize type field
        t = (result.get("type") or "animal").lower()
        if "plant" in t:
            result["type"] = "plant"
        elif "fung" in t:
            result["type"] = "plant"  # display as plant for UI purposes
        else:
            result["type"] = "animal"
        print(f"[EcoVision] Identified: {result.get('name', '?')} ({result.get('scientific', '?')})")
        return result
    except Exception as e:
        print(f"[EcoVision] Analysis failed: {e}")
        traceback.print_exc()
        raise

# ── App ──────────────────────────────────────────────────────────────────────
app = Flask(__name__, static_folder=_BASE, static_url_path="")
CORS(app)

# ── Serve Frontend ───────────────────────────────────────────────────────────
@app.route("/")
def index():
    return send_from_directory(_BASE, "index.html")

@app.route("/<path:filename>")
def static_files(filename):
    return send_from_directory(_BASE, filename)

@app.route("/analyze", methods=["POST"])
def analyze():
    try:
        b64 = request.get_json()["image"]
        if "," in b64: b64 = b64.split(",", 1)[1]
        return jsonify(run_analysis(b64))
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@app.route("/health")
def health(): return jsonify({"status":"ok"})

if __name__ == "__main__":
    _load()
    _warm()
    print("EcoVision -> Open browser at: http://localhost:5000")
    app.run(host="0.0.0.0", port=5000)
