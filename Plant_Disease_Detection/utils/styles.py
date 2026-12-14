"""
Shared Streamlit UI Styling and Branding Helper.
Applies the agricultural green/white theme (#14532D, #22C55E, #F8FAFC, #A3E635, #1F2937).
"""

from __future__ import annotations

from pathlib import Path
import streamlit as st

BASE_DIR = Path(__file__).resolve().parent.parent
LOGO_PATH = BASE_DIR / "assets" / "logo.png"


def apply_custom_theme() -> None:
    """Inject consistent custom CSS and sidebar branding across all Streamlit pages."""
    st.markdown(
        """
        <style>
        .stApp {
            background-color: #F8FAFC;
            color: #1F2937;
        }
        [data-testid="stSidebar"] {
            background-color: #FFFFFF;
            border-right: 1px solid #E2E8F0;
        }
        .ag-card {
            background-color: #FFFFFF;
            border: 1px solid #E2E8F0;
            border-radius: 12px;
            padding: 1.25rem;
            box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
        }
        .ag-header {
            background-color: #14532D;
            color: #FFFFFF;
            border-radius: 12px;
            padding: 1.5rem;
            margin-bottom: 1.25rem;
        }
        .ag-metric-value {
            font-size: 1.85rem;
            font-weight: 700;
            color: #14532D;
            margin: 0.25rem 0;
        }
        .ag-metric-label {
            font-size: 0.8rem;
            color: #64748B;
            font-weight: 500;
        }
        .stButton > button[kind="primary"] {
            background-color: #14532D;
            border-color: #14532D;
        }
        .stButton > button[kind="primary"]:hover {
            background-color: #166534;
            border-color: #166534;
        }
        </style>
        """,
        unsafe_allow_html=True,
    )

    with st.sidebar:
        if LOGO_PATH.exists():
            st.image(str(LOGO_PATH), width=92)
        st.markdown("### AI-Based Plant Disease Detection")
        st.caption("Healthy Plants, Prosperous Future.")
        st.divider()
