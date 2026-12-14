"""
Disease Information Knowledge Base.
Provides structured pathology details for PlantVillage Tomato, Potato, and Pepper Bell classes,
filtered strictly to the classes present in the trained model's class_names.txt.
"""

from __future__ import annotations

from pathlib import Path
from typing import Dict, List, Optional, Tuple

BASE_DIR = Path(__file__).resolve().parent.parent
CLASS_NAMES_PATH = BASE_DIR / "models" / "class_names.txt"

EXPERT_DISCLAIMER = (
    "Disclaimer: Confidence scores represent model probability across trained PlantVillage classes "
    "and are not guaranteed diagnostic accuracy. Always consult a qualified agricultural officer "
    "or plant pathologist before making chemical or biological treatment decisions."
)

DISEASE_DATABASE: Dict[str, Dict[str, object]] = {
    "tomato_early_blight": {
        "plant_name": "Tomato",
        "disease_name": "Early Blight",
        "display_name": "Tomato Early Blight",
        "pathogen": "Alternaria solani (Fungus)",
        "is_healthy": False,
        "description": "A common fungal foliar disease affecting older lower tomato leaves first with concentric dark rings.",
        "symptoms": [
            "Circular dark brown lesions with target-like concentric rings",
            "Yellow chlorotic halo surrounding spots on older leaves",
            "Premature defoliation exposing fruit to sunscald",
        ],
        "causes": [
            "Alternaria solani spores surviving in infected soil or crop debris",
            "Warm temperatures (24-29 C) with overhead watering or rain splash",
        ],
        "prevention": [
            "Practice 2-3 year crop rotation away from tomato, potato, and pepper",
            "Apply mulch around plant bases and switch to drip irrigation",
            "Remove infected lower leaves early",
        ],
        "treatment": [
            "Prune visibly infected lower foliage and sanitize shears",
            "Improve canopy airflow through staking and proper spacing",
            "Consult a local agricultural advisor for approved fungicide guidance",
        ],
    },
    "tomato_late_blight": {
        "plant_name": "Tomato",
        "disease_name": "Late Blight",
        "display_name": "Tomato Late Blight",
        "pathogen": "Phytophthora infestans (Oomycete)",
        "is_healthy": False,
        "description": "A rapid, destructive water-mold disease capable of collapsing foliage during cool, damp weather.",
        "symptoms": [
            "Large irregular dark water-soaked blotches on leaf margins",
            "White cottony spore growth on leaf undersides in high humidity",
            "Dark stem lesions and firm greasy brown fruit rot",
        ],
        "causes": [
            "Airborne sporangia of Phytophthora infestans from nearby infected crops",
            "Cool, wet, overcast conditions with persistent leaf moisture",
        ],
        "prevention": [
            "Plant certified disease-free seedlings and resistant cultivars",
            "Maintain wide row spacing and good drainage",
            "Eliminate volunteer potato and tomato plants",
        ],
        "treatment": [
            "Immediately remove and destroy severely blighted plants (do not compost)",
            "Avoid overhead irrigation",
            "Seek prompt agronomist guidance for targeted oomycete control",
        ],
    },
    "tomato_bacterial_spot": {
        "plant_name": "Tomato",
        "disease_name": "Bacterial Spot",
        "display_name": "Tomato Bacterial Spot",
        "pathogen": "Xanthomonas spp. (Bacterium)",
        "is_healthy": False,
        "description": "A bacterial infection producing small dark water-soaked leaf spots and scabby fruit lesions.",
        "symptoms": [
            "Small dark brown to black circular spots (1-3 mm) on leaves",
            "Shot-hole leaf tears and yellowing before leaf drop",
            "Raised rough scabby spots on green tomato fruit",
        ],
        "causes": [
            "Contaminated seeds or infected transplants",
            "Wind-driven rain and handling wet foliage",
        ],
        "prevention": [
            "Use pathogen-free treated seeds and clean transplants",
            "Avoid pruning or tying plants when foliage is wet",
            "Disinfect stakes and tools between seasons",
        ],
        "treatment": [
            "Remove heavily spotted lower leaves and restrict wet-field movement",
            "Use drip irrigation to keep foliage dry",
            "Consult an extension officer on copper-based bactericide programs",
        ],
    },
    "tomato_leaf_mold": {
        "plant_name": "Tomato",
        "disease_name": "Leaf Mold",
        "display_name": "Tomato Leaf Mold",
        "pathogen": "Passalora fulva (Fungus)",
        "is_healthy": False,
        "description": "A high-humidity fungal disease common in greenhouses and dense tomato canopies.",
        "symptoms": [
            "Diffuse pale yellow patches on the upper leaf surface",
            "Olive-green to purplish-brown velvety mold underneath spots",
            "Leaf curling and premature drying",
        ],
        "causes": [
            "Relative humidity exceeding 85% with stagnant air",
            "Fungal conidia persisting on greenhouse structures and debris",
        ],
        "prevention": [
            "Ventilate greenhouses and keep relative humidity below 80%",
            "Prune lower suckers to improve airflow",
            "Select resistant hybrids for protected cultivation",
        ],
        "treatment": [
            "Increase ventilation and water early in the morning",
            "Carefully bag infected leaves without shaking spores",
            "Seek crop specialist guidance for greenhouse-approved treatments",
        ],
    },
    "tomato_septoria_leaf_spot": {
        "plant_name": "Tomato",
        "disease_name": "Septoria Leaf Spot",
        "display_name": "Tomato Septoria Leaf Spot",
        "pathogen": "Septoria lycopersici (Fungus)",
        "is_healthy": False,
        "description": "A fungal leaf-spotting disease causing heavy lower-canopy defoliation.",
        "symptoms": [
            "Small circular spots with dark brown edges and gray/tan centers",
            "Tiny black fungal fruiting bodies inside mature spot centers",
            "Rapid yellowing and loss of lower leaves",
        ],
        "causes": [
            "Spores overwintering in tomato debris and solanaceous weeds",
            "Rain splash transferring spores from soil to leaves",
        ],
        "prevention": [
            "Remove all plant debris after harvest and control solanaceous weeds",
            "Apply mulch and stake plants upright",
            "Rotate crops for 3 years",
        ],
        "treatment": [
            "Trim infected lower leaves and wash tools afterward",
            "Avoid overhead watering",
            "Consult a local agricultural specialist if spread reaches upper leaves",
        ],
    },
    "tomato_healthy": {
        "plant_name": "Tomato",
        "disease_name": "Healthy",
        "display_name": "Tomato Healthy",
        "pathogen": "None detected",
        "is_healthy": True,
        "description": "Healthy tomato foliage with uniform green tissue and intact leaf margins.",
        "symptoms": [
            "Uniform green coloration without spots or halos",
            "No visible fungal or bacterial lesions",
        ],
        "causes": ["Balanced nutrition, clean irrigation, and good crop hygiene"],
        "prevention": ["Maintain drip irrigation, mulching, and weekly leaf scouting"],
        "treatment": ["No disease treatment required."],
    },
    "potato_early_blight": {
        "plant_name": "Potato",
        "disease_name": "Early Blight",
        "display_name": "Potato Early Blight",
        "pathogen": "Alternaria solani (Fungus)",
        "is_healthy": False,
        "description": "A fungal disease in potato foliage forming concentric target-like dark lesions.",
        "symptoms": [
            "Dark brown circular lesions with concentric rings bounded by veins",
            "Yellowing around lesions on older lower leaves",
        ],
        "causes": [
            "Alternaria solani surviving in tubers and crop residue",
            "Nutrient stress (low nitrogen/potassium) and wet-dry cycles",
        ],
        "prevention": [
            "Use certified seed potatoes and balanced fertilization",
            "Avoid drought stress and rotate crops for 3 years",
        ],
        "treatment": [
            "Remove severely infected lower leaves in small plots",
            "Maintain balanced nutrition and consult an agronomist if spreading",
        ],
    },
    "potato_late_blight": {
        "plant_name": "Potato",
        "disease_name": "Late Blight",
        "display_name": "Potato Late Blight",
        "pathogen": "Phytophthora infestans (Oomycete)",
        "is_healthy": False,
        "description": "A severe oomycete disease causing rapid potato vine collapse and tuber rot.",
        "symptoms": [
            "Irregular dark water-soaked blotches on leaf tips and margins",
            "White mold growth on undersides during cool damp mornings",
        ],
        "causes": [
            "Infected seed tubers, cull piles, or wind-borne sporangia",
            "Cool, overcast, humid weather",
        ],
        "prevention": [
            "Destroy cull piles and volunteer plants before planting",
            "Plant certified blight-free seed tubers and hill soil well",
        ],
        "treatment": [
            "Destroy isolated infected plants immediately to stop field spread",
            "Consult agricultural authorities for approved late-blight management",
        ],
    },
    "potato_healthy": {
        "plant_name": "Potato",
        "disease_name": "Healthy",
        "display_name": "Potato Healthy",
        "pathogen": "None detected",
        "is_healthy": True,
        "description": "Healthy potato leaflet with normal green coloration and zero blight lesions.",
        "symptoms": ["Uniform green leaf surface with intact veins and margins"],
        "causes": ["Clean seed tubers and favorable management"],
        "prevention": ["Maintain soil hilling and regular field scouting"],
        "treatment": ["No treatment required."],
    },
    "pepper_bell_bacterial_spot": {
        "plant_name": "Pepper Bell",
        "disease_name": "Bacterial Spot",
        "display_name": "Pepper Bell Bacterial Spot",
        "pathogen": "Xanthomonas euvesicatoria (Bacterium)",
        "is_healthy": False,
        "description": "A bacterial leaf and fruit disease of bell pepper causing necrotic spots and defoliation.",
        "symptoms": [
            "Small water-soaked spots turning dark brown/black with yellow halos",
            "Leaf yellowing and premature defoliation",
            "Raised corky spots on bell pepper fruit",
        ],
        "causes": [
            "Seed-borne bacteria or infected nursery transplants",
            "Warm humid conditions and overhead splash",
        ],
        "prevention": [
            "Use disease-free seeds and resistant bell pepper cultivars",
            "Rotate fields away from pepper and tomato for 2-3 years",
            "Water via drip irrigation",
        ],
        "treatment": [
            "Prune heavily infected leaves and disinfect tools",
            "Consult an agricultural advisor regarding copper bactericides",
        ],
    },
    "pepper_bell_healthy": {
        "plant_name": "Pepper Bell",
        "disease_name": "Healthy",
        "display_name": "Pepper Bell Healthy",
        "pathogen": "None detected",
        "is_healthy": True,
        "description": "Healthy bell pepper foliage with smooth green tissue and no bacterial lesions.",
        "symptoms": ["Glossy green leaf surface without spots or yellowing"],
        "causes": ["Clean planting stock and sound crop management"],
        "prevention": ["Continue drip irrigation and preventive scouting"],
        "treatment": ["No treatment required."],
    },
}


def normalize_class_key(raw_class_name: str) -> str:
    """Normalize PlantVillage folder names (e.g., Pepper,_bell___Bacterial_spot) to lookup keys."""
    cleaned = raw_class_name.lower()
    for ch in ("___", "__", ",", "-", " "):
        cleaned = cleaned.replace(ch, "_")
    while "__" in cleaned:
        cleaned = cleaned.replace("__", "_")
    return cleaned.strip("_")


def parse_plant_and_disease(raw_class_name: str) -> Tuple[str, str]:
    """Extract readable (plant_name, disease_name) from a PlantVillage class folder name."""
    key = normalize_class_key(raw_class_name)
    if key in DISEASE_DATABASE:
        entry = DISEASE_DATABASE[key]
        return str(entry["plant_name"]), str(entry["disease_name"])

    if "___" in raw_class_name:
        plant_part, disease_part = raw_class_name.split("___", 1)
    else:
        parts = raw_class_name.split("_", 1)
        plant_part = parts[0]
        disease_part = parts[1] if len(parts) > 1 else "Unknown"

    plant_clean = plant_part.replace("_", " ").replace(",", "").strip().title()
    disease_clean = disease_part.replace("_", " ").strip().title()
    return plant_clean, disease_clean


def format_class_label(raw_class_name: str) -> str:
    """Return human-friendly display name for a raw class string."""
    key = normalize_class_key(raw_class_name)
    if key in DISEASE_DATABASE:
        return str(DISEASE_DATABASE[key]["display_name"])
    plant, disease = parse_plant_and_disease(raw_class_name)
    return f"{plant} {disease}"


def get_disease_info(raw_class_name: str) -> Optional[Dict[str, object]]:
    """Retrieve structured disease information for a given class name."""
    key = normalize_class_key(raw_class_name)
    if key in DISEASE_DATABASE:
        return DISEASE_DATABASE[key]
    return None


def get_trained_class_names() -> List[str]:
    """Return class names stored in models/class_names.txt if the model has been trained."""
    if not CLASS_NAMES_PATH.exists():
        return []
    return [
        line.strip()
        for line in CLASS_NAMES_PATH.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]


def get_supported_disease_entries() -> List[Tuple[str, Dict[str, object]]]:
    """
    Return disease entries strictly matching trained class_names.txt.
    If class_names.txt does not exist yet, return an empty list so unsupported
    classes are never shown as active trained classes.
    """
    trained_classes = get_trained_class_names()
    entries: List[Tuple[str, Dict[str, object]]] = []
    for raw_name in trained_classes:
        info = get_disease_info(raw_name)
        if info is not None:
            entries.append((raw_name, info))
    return entries
