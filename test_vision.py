"""
Quick diagnostic: Does gemma4:e4b actually SEE the image?
Sends the sample animal image directly to Ollama and prints the raw response.
"""
import base64, requests

# Load and resize the sample image
from PIL import Image
import io

img = Image.open("test_rgb.jpg").convert("RGB")
img.thumbnail((512, 512))
buf = io.BytesIO()
img.save(buf, format="JPEG")
img_b64 = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()

print(f"Resized Image B64 length: {len(img_b64)} chars")
print("Sending to Ollama...")

resp = requests.post("http://localhost:11434/api/chat", json={
    "model": "gemma4:e4b",
    "messages": [{
        "role": "user",
        "content": "What is in this image? Describe it briefly.",
        "images": [img_b64],
    }],
    "stream": False,
}, timeout=120)

print(f"Status: {resp.status_code}")
result = resp.json()
print(f"RESPONSE: {result['message']['content']}")
