import tensorflow as tf
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D, Dropout
from tensorflow.keras.models import Model
from tensorflow.keras.optimizers import Adam
import os

# Set dataset paths
dataset_dir = r"C:\Users\vamsh\.gemini\antigravity\scratch\eco-vision\assets\images\dataset"
train_dir = os.path.join(dataset_dir, "train")

# Initialize Multi-GPU Strategy
strategy = tf.distribute.MirroredStrategy()
print(f"Number of GPUs being used: {strategy.num_replicas_in_sync}")

# Image dimensions and batch size
IMG_SIZE = (224, 224)
# Scale the batch size by the number of GPUs to keep them fully utilized
GLOBAL_BATCH_SIZE = 32 * strategy.num_replicas_in_sync

print("Loading dataset...")
# Load training data with validation split (using 20% of train for validation during training)
train_dataset = tf.keras.utils.image_dataset_from_directory(
    train_dir,
    shuffle=True,
    batch_size=GLOBAL_BATCH_SIZE,
    image_size=IMG_SIZE,
    validation_split=0.2,
    subset="training",
    seed=123
)

validation_dataset = tf.keras.utils.image_dataset_from_directory(
    train_dir,
    shuffle=True,
    batch_size=GLOBAL_BATCH_SIZE,
    image_size=IMG_SIZE,
    validation_split=0.2,
    subset="validation",
    seed=123
)

# Optimize dataset loading for GPU performance
AUTOTUNE = tf.data.AUTOTUNE
train_dataset = train_dataset.cache().prefetch(buffer_size=AUTOTUNE)
validation_dataset = validation_dataset.cache().prefetch(buffer_size=AUTOTUNE)

# Get class names
# Need to recreate a temporary dataset just to get class names since we prefetched the main one
temp_ds = tf.keras.utils.image_dataset_from_directory(train_dir, batch_size=1)
class_names = temp_ds.class_names
print("Classes found:", class_names)
with open("model_classes.json", "w") as f:
    import json
    json.dump(class_names, f)
print("Saved class names to model_classes.json")

# Pre-process Data and Augmentation
preprocess_input = tf.keras.applications.mobilenet_v2.preprocess_input
data_augmentation = tf.keras.Sequential([
  tf.keras.layers.RandomFlip('horizontal'),
  tf.keras.layers.RandomRotation(0.2),
  tf.keras.layers.RandomZoom(0.2),
])

# Create the model inside the MirroredStrategy scope
print("Building model on all available GPUs...")
with strategy.scope():
    # Create the base model from the pre-trained model MobileNet V2
    base_model = MobileNetV2(input_shape=IMG_SIZE + (3,), include_top=False, weights='imagenet')
    base_model.trainable = False # Freeze the base model

    # Build the complete model
    inputs = tf.keras.Input(shape=IMG_SIZE + (3,))
    x = data_augmentation(inputs)
    x = preprocess_input(x)
    x = base_model(x, training=False)
    x = GlobalAveragePooling2D()(x)
    x = Dropout(0.2)(x)
    outputs = Dense(len(class_names), activation='softmax')(x)
    model = Model(inputs, outputs)

    # Compile the model
    # Scale learning rate somewhat to match the larger batch size
    learning_rate = 0.0001 * strategy.num_replicas_in_sync
    model.compile(optimizer=Adam(learning_rate=learning_rate),
                  loss='sparse_categorical_crossentropy',
                  metrics=['accuracy'])

model.summary()

# Initial training
print(f"Initial training with batch size {GLOBAL_BATCH_SIZE}...")
epochs = 5
history = model.fit(
    train_dataset,
    validation_data=validation_dataset,
    epochs=epochs
)

# Fine-tuning
print("Unfreezing some layers of the base model for fine-tuning...")
with strategy.scope():
    base_model.trainable = True
    fine_tune_at = 100
    for layer in base_model.layers[:fine_tune_at]:
        layer.trainable = False
        
    model.compile(optimizer=Adam(learning_rate=learning_rate/10),
                  loss='sparse_categorical_crossentropy',
                  metrics=['accuracy'])

print("Fine-tuning the model...")
fine_tune_epochs = 5
total_epochs = epochs + fine_tune_epochs

history_fine = model.fit(
    train_dataset,
    epochs=total_epochs,
    initial_epoch=history.epoch[-1],
    validation_data=validation_dataset
)

# Save the TensorFlow/Keras model
model.save("eco_vision_model.keras")
print("Model saved to eco_vision_model.keras")

print("Multi-GPU training script finished successfully!")
