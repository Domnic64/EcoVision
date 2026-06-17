import os
import pandas as pd
import numpy as np
import tensorflow as tf
from sklearn.metrics import classification_report, accuracy_score
import json

test_dir = r"C:\Users\vamsh\.gemini\antigravity\scratch\eco-vision\assets\images\dataset\test"
labels_csv = r"C:\Users\vamsh\.gemini\antigravity\scratch\eco-vision\assets\images\dataset\Test Dataset Labels.csv"
model_path = r"C:\Users\vamsh\.gemini\antigravity\scratch\eco-vision\eco_vision_model.keras"
classes_path = r"C:\Users\vamsh\.gemini\antigravity\scratch\eco-vision\model_classes.json"

with open(classes_path, 'r') as f:
    class_names = json.load(f)
class_to_idx = {name: i for i, name in enumerate(class_names)}

df_labels = pd.read_csv(labels_csv)
df_labels['filename'] = df_labels['Image_ID'] + '.jpg'
df_labels['filepath'] = df_labels['filename'].apply(lambda x: os.path.join(test_dir, x))

# Filter to only images that exist in the directory
df_labels = df_labels[df_labels['filepath'].apply(os.path.exists)]

def load_and_prep_image(filepath, label):
    img = tf.io.read_file(filepath)
    img = tf.image.decode_jpeg(img, channels=3)
    img = tf.image.resize(img, [224, 224])
    return img, label

filepaths = df_labels['filepath'].values
labels = [class_to_idx[lbl] for lbl in df_labels['Label']]

dataset = tf.data.Dataset.from_tensor_slices((filepaths, labels))
dataset = dataset.map(load_and_prep_image).batch(32)

print("Loading model...")
model = tf.keras.models.load_model(model_path)

print("Evaluating...")
loss, accuracy = model.evaluate(dataset)
print(f"\n--- Test Set Metrics ---")
print(f"Test Loss: {loss:.4f}")
print(f"Test Accuracy: {accuracy:.4f}")

print("\nGenerating classification report...")
predictions = model.predict(dataset)
y_pred = np.argmax(predictions, axis=1)

print("\nClassification Report:")
print(classification_report(labels, y_pred, target_names=class_names, labels=list(range(len(class_names)))))

