# AI-Based Plant Disease Detection System

**"Healthy Plants, Prosperous Future."**

A complete B.Tech Artificial Intelligence & Data Science academic project built with **Python 3.11**, **TensorFlow / Keras CNN**, **Streamlit**, and **SQLite3**.

---

## 1. Project Introduction

Crop diseases threaten agricultural yield and farmer livelihoods worldwide. Early visual screening of leaves helps farmers and agricultural students recognize symptoms sooner. This application enables users to upload a leaf photograph (Tomato, Potato, or Pepper Bell), run local Convolutional Neural Network (CNN) inference, inspect confidence scores and pathology guidance, and store diagnostic records in SQLite.

## 2. Problem Statement

Manual inspection of plant leaves across large fields is slow, subjective, and requires specialized plant pathology expertise that is often unavailable in rural areas.

## 3. Objectives

- Early identification of possible plant diseases from leaf photographs.
- Support agricultural awareness with clear symptoms, causes, and prevention steps.
- Reduce manual leaf inspection time through an accessible web interface.
- Provide reproducible deep learning training, evaluation, and local SQLite logging.

## 4. Existing System vs. Proposed System

- **Existing System:** Manual field scouting or costly lab visits; delayed diagnosis; no centralized local history.
- **Proposed System:** Local offline-capable TensorFlow CNN trained on PlantVillage 128x128 RGB images, paired with a multi-page Streamlit interface, parameterized SQLite persistence, and real test-set evaluation metrics.

## 5. System Architecture Diagram

```text
+--------------------+      +-------------------------+      +---------------------------+
|  Streamlit UI      | ---> |  Image Validation &     | ---> |  Trained Keras CNN        |
|  (6 Pages + CSS)   |      |  128x128 RGB Preprocess |      |  plant_disease_model.keras|
+--------------------+      +-------------------------+      +---------------------------+
         |                                                                 |
         v                                                                 v
+--------------------+                                       +---------------------------+
|  SQLite Database   | <------------------------------------ |  Softmax Confidence +     |
|  plant_disease.db  |                                       |  disease_info.py Lookup   |
+--------------------+                                       +---------------------------+
```

## 6. Data Flow Diagram (DFD Level 1)

```text
[User] --(Upload JPG/PNG)--> [validate_uploaded_image] --(128x128x3)--> [CNN Model]
                                                                            |
[prediction_history DB] <---(INSERT parameterized SQL)--- [Class + Confidence]
                                                                            |
[User Report & Guidance] <---(Symptoms + Prevention + Disclaimer)-----------+
```

## 7. CNN Workflow Diagram

```text
Input (128x128x3)
  -> Rescaling(1./255)
  -> Conv2D(32, 3x3, ReLU) -> MaxPooling2D(2x2)
  -> Conv2D(64, 3x3, ReLU) -> MaxPooling2D(2x2)
  -> Conv2D(128, 3x3, ReLU) -> MaxPooling2D(2x2)
  -> Flatten
  -> Dense(128, ReLU) -> Dropout(0.3)
  -> Dense(num_classes, Softmax)
```

- **Optimizer:** Adam
- **Loss:** Sparse Categorical Crossentropy
- **Callbacks:** EarlyStopping (`patience=5`), ModelCheckpoint (`val_accuracy`)

## 8. Technology Stack

- **Frontend:** Python Streamlit, Custom CSS
- **Backend & ML:** Python 3.11, TensorFlow, Keras, NumPy, Scikit-learn
- **Image Processing:** Pillow (PIL)
- **Database:** SQLite (`sqlite3`)
- **Visualization:** Matplotlib, Pandas, Streamlit Charts
- **Dataset:** PlantVillage (https://www.kaggle.com/datasets/emmarex/plantdisease)

## 9. Database Schema (`database/plant_disease.db`)

### Table: `prediction_history`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | INTEGER PRIMARY KEY AUTOINCREMENT | Unique prediction ID |
| `image_name` | TEXT NOT NULL | Uploaded filename |
| `plant_name` | TEXT NOT NULL | Crop name (Tomato / Potato / Pepper Bell) |
| `disease_name` | TEXT NOT NULL | Predicted class display name |
| `confidence` | REAL NOT NULL | Softmax confidence percentage |
| `prediction_status` | TEXT NOT NULL | `Healthy` or `Possible Disease Detected` |
| `prediction_date` | TEXT NOT NULL | Timestamp (`YYYY-MM-DD HH:MM:SS`) |

### Table: `users` (Optional)
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | INTEGER PRIMARY KEY AUTOINCREMENT | User ID |
| `full_name` | TEXT NOT NULL | User full name |
| `email` | TEXT NOT NULL UNIQUE | Login email |
| `password_hash` | TEXT NOT NULL | PBKDF2-HMAC-SHA256 salted hash |
| `created_at` | TEXT NOT NULL | Account creation timestamp |

## 10. Installation & Execution (Windows 10/11 + VS Code)

1. Install **Python 3.11 (64-bit)** and check **Add python.exe to PATH**.
2. Open `Plant_Disease_Detection` in **Visual Studio Code**.
3. Create and activate a virtual environment:
   ```powershell
   python -m venv .venv
   .venv\Scripts\Activate.ps1
   ```
4. Upgrade `pip` and install packages:
   ```powershell
   python -m pip install --upgrade pip
   pip install -r requirements.txt
   ```
5. Download PlantVillage from Kaggle and copy class folders into `dataset/PlantVillage/`.
6. Prepare reproducible 70/15/15 splits:
   ```powershell
   python split_dataset.py
   ```
7. Train the CNN model:
   ```powershell
   python train_model.py --epochs 20
   ```
8. Launch Streamlit:
   ```powershell
   streamlit run app.py
   ```
9. Open `http://localhost:8501`.

## 11. Module Testing Instructions

- **Database module:** `python database.py` verifies SQLite table creation at `database/plant_disease.db`.
- **Dataset split:** `python split_dataset.py` logs exact train/val/test counts per class and skipped corrupted files.
- **Training & evaluation:** `python train_model.py --epochs 5` confirms Keras model checkpointing and writes `evaluation_metrics.json`.
- **Web UI:** Open `http://localhost:8501`, upload a leaf from `dataset/test/`, verify prediction, SQLite persistence in Prediction History, and real curves in Model Performance.

## 12. Limitations & Future Enhancements

- **Limitations:** Trained only on PlantVillage leaf classes (Tomato, Potato, Pepper Bell) under controlled backgrounds; confidence scores are not guaranteed clinical diagnoses.
- **Future Enhancements:** Mobile camera capture, multi-leaf field background segmentation, multilingual regional audio guidance (Tamil/Hindi), and edge deployment via TensorFlow Lite.

## 13. Project Presentation Outline

1. Title & Problem Statement
2. Literature Survey & Existing Gaps
3. Dataset Preprocessing & 70/15/15 Splitting
4. CNN Architecture & Training Hyperparameters
5. System Architecture & SQLite Schema
6. Live Streamlit Demo & Confusion Matrix Results
7. Conclusion & Future Scope
