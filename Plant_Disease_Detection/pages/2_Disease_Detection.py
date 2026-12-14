"""Page 2: Disease Detection Upload & Prediction Module."""

from __future__ import annotations

from datetime import datetime
import streamlit as st

from database import init_db, save_prediction
from predict import predict_leaf_disease
from utils.disease_info import EXPERT_DISCLAIMER, get_disease_info
from utils.image_processing import validate_uploaded_image
from utils.styles import apply_custom_theme

st.set_page_config(page_title="Disease Detection | Plant Disease AI", page_icon="🌿", layout="wide")
init_db()
apply_custom_theme()

st.title("Plant Leaf Disease Detection")
st.write(
    "Upload a JPG, JPEG, or PNG leaf photograph. The trained CNN model classifies only the "
    "plant disease classes present in its training dataset."
)

uploaded_file = st.file_uploader(
    "Drag and drop or browse a leaf image",
    type=["jpg", "jpeg", "png"],
    accept_multiple_files=False,
)

if uploaded_file is not None:
    col_preview, col_result = st.columns([1, 1.4])

    with col_preview:
        try:
            valid_img = validate_uploaded_image(uploaded_file)
            st.image(valid_img, caption=f"Uploaded: {uploaded_file.name}", use_container_width=True)
            st.caption(f"Dimensions: {valid_img.width} x {valid_img.height} px · Mode: {valid_img.mode}")
        except ValueError as err:
            st.error(str(err))
            st.stop()

    with col_result:
        if st.button("Detect Disease", type="primary", use_container_width=True):
            with st.spinner("Running CNN leaf classification..."):
                try:
                    prediction = predict_leaf_disease(uploaded_file)
                except FileNotFoundError as err:
                    st.error(str(err))
                    st.info("Train the CNN first by running `python split_dataset.py` then `python train_model.py`.")
                    st.stop()
                except Exception as err:
                    st.error(f"Prediction failed: {err}")
                    st.stop()

            now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            record_id = save_prediction(
                image_name=uploaded_file.name,
                plant_name=prediction.plant_name,
                disease_name=prediction.display_name,
                confidence=prediction.confidence,
                prediction_status=prediction.status_label,
                prediction_date=now_str,
            )

            st.success(f"Predicted Disease: **{prediction.display_name}**")
            r1, r2 = st.columns(2)
            r1.metric("Confidence", f"{prediction.confidence:.2f}%")
            r2.metric("Status", prediction.status_label)

            st.caption(
                "Note: Confidence represents softmax probability across trained classes and is not "
                "guaranteed diagnostic accuracy."
            )

            with st.expander("Top 3 Class Probabilities"):
                for label, prob in prediction.top_probabilities:
                    st.write(f"- **{label}**: {prob:.2f}%")

            info = get_disease_info(prediction.raw_class)
            if info:
                st.subheader("Disease Information & Prevention")
                st.write(info["description"])
                st.markdown("**Common Symptoms:**")
                for sym in info["symptoms"]:
                    st.write(f"- {sym}")
                st.markdown("**Prevention Methods:**")
                for prev in info["prevention"]:
                    st.write(f"- {prev}")
                st.markdown("**General Treatment Guidance:**")
                for trt in info["treatment"]:
                    st.write(f"- {trt}")

            st.warning(EXPERT_DISCLAIMER)

            report_lines = [
                "AI-BASED PLANT DISEASE DETECTION REPORT",
                f"Record ID: #{record_id}",
                f"Timestamp: {now_str}",
                f"Image: {uploaded_file.name}",
                f"Plant: {prediction.plant_name}",
                f"Predicted Disease: {prediction.display_name}",
                f"Confidence: {prediction.confidence:.2f}%",
                f"Status: {prediction.status_label}",
                "",
                EXPERT_DISCLAIMER,
            ]
            st.download_button(
                label="Download Prediction Report (.txt)",
                data="\n".join(report_lines),
                file_name=f"plant_disease_report_{record_id}.txt",
                mime="text/plain",
            )
