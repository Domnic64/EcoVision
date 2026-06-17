import streamlit as st
import numpy as np
from PIL import Image
import wikipedia

from tensorflow.keras.applications.mobilenet_v2 import (
    MobileNetV2,
    preprocess_input,
    decode_predictions
)

# Load model
model = MobileNetV2(weights="imagenet")

st.set_page_config(page_title="Flora & Fauna Analyzer", layout="centered")

st.title("🌿 AI Flora & Fauna Analyzer")
st.write("Upload an image to identify species and get details")

# Upload image
uploaded_file = st.file_uploader("Upload Image", type=["jpg", "jpeg", "png"])

if uploaded_file:
    image = Image.open(uploaded_file).convert("RGB")
    st.image(image, caption="Uploaded Image", use_container_width=True)

    st.write("🔍 Analyzing image...")

    # Preprocess image
    img = image.resize((224, 224))
    img_array = np.array(img)
    img_array = preprocess_input(img_array.reshape(1, 224, 224, 3))

    # Prediction
    preds = model.predict(img_array)
    results = decode_predictions(preds, top=3)[0]

    st.success("✅ Prediction Complete!")

    st.subheader("🔎 Top Predictions")

    for i, res in enumerate(results):
        label = res[1]
        confidence = res[2] * 100
        st.write(f"{i+1}. {label} ({confidence:.2f}%)")

    # Take best result
    best_label = results[0][1]

    st.subheader("📖 Details")

    try:
        summary = wikipedia.summary(best_label, sentences=3)
        st.write(summary)
    except:
        st.write("No detailed information found.")

    st.subheader("📌 Extra Info")
    st.write(f"**Detected Object:** {best_label}")
    st.write("This result is generated using a deep learning model trained on ImageNet dataset.")