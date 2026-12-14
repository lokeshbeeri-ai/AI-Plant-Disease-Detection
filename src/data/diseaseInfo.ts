export interface DiseaseProfile {
  classId: string;
  plantName: 'Tomato' | 'Potato' | 'Pepper Bell';
  diseaseName: string;
  displayName: string;
  isHealthy: boolean;
  pathogen: string;
  severity: 'None' | 'Moderate' | 'High';
  description: string;
  symptoms: string[];
  causes: string[];
  prevention: string[];
  treatment: string[];
  tamilSummary: string;
}

export const SUPPORTED_DISEASES: DiseaseProfile[] = [
  {
    classId: 'Tomato_Early_blight',
    plantName: 'Tomato',
    diseaseName: 'Early Blight',
    displayName: 'Tomato Early Blight',
    isHealthy: false,
    pathogen: 'Alternaria solani (Fungus)',
    severity: 'Moderate',
    description:
      'A common fungal foliar disease of tomato that primarily affects older lower leaves first and progresses upward during warm, humid weather.',
    symptoms: [
      'Circular dark brown spots with concentric target-like rings on older leaves',
      'Distinct yellow chlorotic halo surrounding necrotic lesions',
      'Premature yellowing and dropping of lower foliage, exposing fruit to sunscald',
    ],
    causes: [
      'Alternaria solani spores surviving in infected plant debris or soil',
      'Overhead irrigation and rain splash spreading spores onto lower leaves',
      'Warm temperatures (24–29 °C) paired with prolonged leaf wetness',
    ],
    prevention: [
      'Rotate tomatoes away from solanaceous crops (potato, pepper, eggplant) for 2–3 years',
      'Apply organic mulch around stems to block soil-borne spore splash',
      'Water at the soil line using drip irrigation instead of overhead sprinklers',
      'Remove and destroy infected lower leaves early in the season',
    ],
    treatment: [
      'Prune visibly infected lower leaves and sanitize pruning shears between plants',
      'Improve canopy airflow through proper plant spacing and staking',
      'Consult an agricultural extension officer regarding approved copper-based or bio-fungicide sprays if spread continues',
    ],
    tamilSummary:
      'தக்காளி இலைகளில் வட்ட வடிவ பழுப்பு புள்ளிகள் மற்றும் மஞ்சள் வளையங்கள் தோன்றும் பூஞ்சை நோய். கீழ் இலைகளை அகற்றி, சொட்டு நீர் பாசனம் மற்றும் பயிர் சுழற்சி மூலம் கட்டுப்படுத்தலாம்.',
  },
  {
    classId: 'Tomato_Late_blight',
    plantName: 'Tomato',
    diseaseName: 'Late Blight',
    displayName: 'Tomato Late Blight',
    isHealthy: false,
    pathogen: 'Phytophthora infestans (Oomycete)',
    severity: 'High',
    description:
      'A fast-spreading water mold disease capable of defoliating tomato crops within days under cool, wet conditions.',
    symptoms: [
      'Large, irregular pale-green to dark water-soaked blotches on leaf margins and tips',
      'White, cottony spore growth visible on leaf undersides during humid mornings',
      'Dark brown stem lesions and firm, greasy brown rot on green or ripening fruit',
    ],
    causes: [
      'Airborne sporangia of Phytophthora infestans carried from neighboring infected fields or volunteer plants',
      'Cool nights (10–18 °C) combined with persistent fog, dew, or rainfall',
    ],
    prevention: [
      'Plant certified disease-free seedlings and resistant tomato cultivars',
      'Ensure wide row spacing and good field drainage to reduce humidity',
      'Scout crops regularly during cool, rainy weather and eliminate volunteer potato/tomato plants',
    ],
    treatment: [
      'Immediately isolate or remove severely blighted plants to protect healthy neighbors (do not compost infected tissue)',
      'Avoid overhead watering and working in wet foliage',
      'Seek urgent guidance from a local agronomist for targeted oomycete management',
    ],
    tamilSummary:
      'குளிர்ந்த ஈரமான காலநிலையில் வேகமாகப் பரவும் நோய். இலைகளில் நீர் கோர்த்த கருப்பு திட்டுகள் தோன்றும். பாதிக்கப்பட்ட செடிகளை உடனே அகற்ற வேண்டும்.',
  },
  {
    classId: 'Tomato_Bacterial_spot',
    plantName: 'Tomato',
    diseaseName: 'Bacterial Spot',
    displayName: 'Tomato Bacterial Spot',
    isHealthy: false,
    pathogen: 'Xanthomonas spp. (Bacterium)',
    severity: 'Moderate',
    description:
      'A bacterial disease affecting tomato leaves, stems, and fruit, leading to defoliation and unmarketable scabby fruit lesions.',
    symptoms: [
      'Small, water-soaked circular spots (1–3 mm) that turn dark brown or black',
      'Leaves developing tattered shot-hole tears or generalized yellowing before dropping',
      'Raised, rough, scab-like brown spots on green tomato fruit',
    ],
    causes: [
      'Contaminated seeds or transplants harboring Xanthomonas bacteria',
      'Wind-driven rain, overhead irrigation, and handling wet plants',
    ],
    prevention: [
      'Use pathogen-free, hot-water-treated seeds and inspect nursery transplants',
      'Never handle or prune tomato plants while foliage is wet with dew or rain',
      'Sanitize stakes, cages, and greenhouse benches between cropping cycles',
    ],
    treatment: [
      'Remove heavily spotted leaves and restrict movement through wet rows',
      'Switch to drip irrigation to keep foliage dry',
      'Consult an agricultural specialist about fixed copper bactericides paired with resistant management practices',
    ],
    tamilSummary:
      'பாக்டீரியா தொற்றால் இலைகளில் சிறிய கருப்புப் புள்ளிகள் ஏற்படும். ஈரமான செடிகளைத் தொடுவதைத் தவிர்க்கவும்; சுத்தமான விதைகளைப் பயன்படுத்தவும்.',
  },
  {
    classId: 'Tomato_Leaf_Mold',
    plantName: 'Tomato',
    diseaseName: 'Leaf Mold',
    displayName: 'Tomato Leaf Mold',
    isHealthy: false,
    pathogen: 'Passalora fulva (Fungus)',
    severity: 'Moderate',
    description:
      'A foliar fungal disease most prevalent in greenhouses, polyhouses, and high-humidity canopies with restricted air movement.',
    symptoms: [
      'Pale green or yellowish diffuse spots appearing on the upper leaf surface',
      'Olive-green to velvety purplish-brown fungal mold patches directly underneath the spots',
      'Curling, withering, and premature drying of affected leaves',
    ],
    causes: [
      'Relative humidity consistently exceeding 85% inside greenhouses or dense canopies',
      'Overwintering fungal conidia on greenhouse structures and crop residue',
    ],
    prevention: [
      'Ventilate greenhouses and use circulation fans to keep relative humidity below 80%',
      'Prune lower suckers and space plants to promote horizontal airflow',
      'Select leaf-mold-resistant tomato hybrids for protected cultivation',
    ],
    treatment: [
      'Increase greenhouse venting and water early in the morning so surfaces dry quickly',
      'Carefully bag and remove infected leaves without shaking spores onto healthy plants',
      'Consult a crop protection advisor for registered greenhouse fungicide options',
    ],
    tamilSummary:
      'பசுமைக் குடில்களில் அதிக ஈரப்பதத்தால் வரும் பூஞ்சை நோய். இலையின் அடிப்பகுதியில் ஆலிவ்-பழுப்பு நிறப் பூஞ்சை காணப்படும். காற்றோட்டத்தை அதிகரிக்க வேண்டும்.',
  },
  {
    classId: 'Tomato_Septoria_leaf_spot',
    plantName: 'Tomato',
    diseaseName: 'Septoria Leaf Spot',
    displayName: 'Tomato Septoria Leaf Spot',
    isHealthy: false,
    pathogen: 'Septoria lycopersici (Fungus)',
    severity: 'Moderate',
    description:
      'A destructive fungal leaf-spotting disease that rarely infects fruit directly but strips plants of foliage from the bottom up.',
    symptoms: [
      'Numerous small, circular spots (2–5 mm) with dark brown borders and tan or gray centers',
      'Tiny black fruiting bodies (pycnidia) visible in the center of mature spots',
      'Rapid yellowing and drop of lower leaves, weakening plant vigor',
    ],
    causes: [
      'Fungus overwintering on tomato debris and solanaceous weeds such as horsenettle',
      'Rain splash and overhead watering spreading spores from soil to lower foliage',
    ],
    prevention: [
      'Clear all tomato vines and weeds after harvest rather than leaving debris in soil',
      'Use clean straw or plastic mulch and stake plants upright',
      'Practice a 3-year crop rotation with non-host crops',
    ],
    treatment: [
      'Trim away infected lower leaves and wash hands/tools afterward',
      'Avoid overhead irrigation and keep weeds suppressed',
      'Confirm treatment schedule with a local agricultural officer if upper foliage is threatened',
    ],
    tamilSummary:
      'சாம்பல் நிற மையமும் கருப்பு ஓரமும் கொண்ட சிறிய வட்டப் புள்ளிகள் தோன்றும். மண் தெறிப்பைத் தடுக்க தழைக்கூளம் (Mulching) இட வேண்டும்.',
  },
  {
    classId: 'Tomato_healthy',
    plantName: 'Tomato',
    diseaseName: 'Healthy',
    displayName: 'Tomato Healthy',
    isHealthy: true,
    pathogen: 'None detected',
    severity: 'None',
    description:
      'The inspected tomato leaf displays uniform green chlorophyll coloration, crisp serrated margins, and intact venation without necrotic or chlorotic lesions.',
    symptoms: [
      'Uniform deep green leaf blade with no concentric rings or water-soaked blotches',
      'No fungal sporulation, bacterial spots, or abnormal curling observed',
    ],
    causes: [
      'Balanced nutrition, adequate soil moisture, and effective pest/disease sanitation',
    ],
    prevention: [
      'Maintain consistent drip irrigation and balanced NPK + calcium fertilization',
      'Continue weekly scouting on lower and inner canopy leaves for early detection',
    ],
    treatment: [
      'No disease treatment required. Continue standard good agricultural practices.',
    ],
    tamilSummary:
      'ஆரோக்கியமான தக்காளி இலை. நோய் அறிகுறிகள் எதுவும் இல்லை. வழக்கமான நீர் மற்றும் உரப் பராமரிப்பைத் தொடரவும்.',
  },
  {
    classId: 'Potato_Early_blight',
    plantName: 'Potato',
    diseaseName: 'Early Blight',
    displayName: 'Potato Early Blight',
    isHealthy: false,
    pathogen: 'Alternaria solani (Fungus)',
    severity: 'Moderate',
    description:
      'A fungal disease common in maturing or nutrient-stressed potato crops, creating concentric dark lesions that reduce tuber bulking.',
    symptoms: [
      'Dark brown to black circular lesions with concentric ridges ("bullseye" pattern)',
      'Lesions often bounded by leaf veins, giving an angular appearance with yellow halos',
      'Older lower leaves dry up and remain attached or drop prematurely',
    ],
    causes: [
      'Alternaria solani surviving in infected tubers and crop debris',
      'Nitrogen or potassium deficiency accelerating foliage susceptibility',
      'Alternating wet and dry weather cycles',
    ],
    prevention: [
      'Plant certified disease-free seed potatoes and maintain balanced soil fertility',
      'Avoid drought stress through steady soil moisture management',
      'Rotate potatoes on a 3-year cycle away from tomatoes and peppers',
    ],
    treatment: [
      'Remove severely affected lower foliage where practical in small plots',
      'Ensure adequate nitrogen and potassium nutrition during tuber bulking',
      'Consult an agricultural advisor before applying protective fungicides',
    ],
    tamilSummary:
      'உருளைக்கிழங்கு இலைகளில் இலக்கு வளையம் போன்ற பழுப்புப் புள்ளிகள் தோன்றும். சத்தான உரமிடுதல் மற்றும் சான்றளிக்கப்பட்ட விதை கிழங்குகள் மூலம் தடுக்கலாம்.',
  },
  {
    classId: 'Potato_Late_blight',
    plantName: 'Potato',
    diseaseName: 'Late Blight',
    displayName: 'Potato Late Blight',
    isHealthy: false,
    pathogen: 'Phytophthora infestans (Oomycete)',
    severity: 'High',
    description:
      'A severe oomycete disease responsible for rapid potato haulm collapse and tuber rot when cool, damp weather persists.',
    symptoms: [
      'Irregular dark brown to purplish-black water-soaked lesions expanding across leaf tips and edges',
      'Pale green halo surrounding lesions with white downy mold on undersides in high humidity',
      'Reddish-brown granular rot beneath the skin of infected tubers',
    ],
    causes: [
      'Infected seed tubers, cull piles, or wind-borne sporangia from nearby fields',
      'Cool, wet, overcast weather promoting rapid sporangial germination',
    ],
    prevention: [
      'Destroy potato cull piles and volunteer plants before planting season',
      'Use certified blight-free seed tubers and hill soil well over developing tubers',
      'Monitor local blight weather advisories closely',
    ],
    treatment: [
      'Rogue and destroy isolated infected plants immediately to halt epidemic spread',
      'Avoid harvesting tubers while vines are actively blighted; kill vines 2 weeks prior to harvest',
      'Seek immediate agronomist guidance for approved late-blight management protocols',
    ],
    tamilSummary:
      'உருளைக்கிழங்கு பயிரை மிக விரைவாக சேதப்படுத்தும் கொடிய நோய். பாதிக்கப்பட்ட செடிகளை உடனடியாக அழித்து வேளாண் அதிகாரிகளின் ஆலோசனையைப் பெறவும்.',
  },
  {
    classId: 'Potato_healthy',
    plantName: 'Potato',
    diseaseName: 'Healthy',
    displayName: 'Potato Healthy',
    isHealthy: true,
    pathogen: 'None detected',
    severity: 'None',
    description:
      'The inspected potato leaf exhibits healthy green foliage, normal leaflet symmetry, and no visible blight lesions or necrotic margins.',
    symptoms: [
      'Healthy green leaf blade with intact veins and no water-soaked patches',
      'Free of concentric blight rings or powdery/downy underside growth',
    ],
    causes: [
      'Healthy seed stock, proper hilling, and favorable growing conditions',
    ],
    prevention: [
      'Maintain ridge hilling and clean irrigation practices',
      'Inspect lower leaves weekly, especially after rain or heavy dew',
    ],
    treatment: [
      'No intervention needed. Maintain routine crop monitoring.',
    ],
    tamilSummary:
      'ஆரோக்கியமான உருளைக்கிழங்கு இலை. எந்த நோய்த்தொற்றும் கண்டறியப்படவில்லை.',
  },
  {
    classId: 'Pepper_bell_Bacterial_spot',
    plantName: 'Pepper Bell',
    diseaseName: 'Bacterial Spot',
    displayName: 'Pepper Bell Bacterial Spot',
    isHealthy: false,
    pathogen: 'Xanthomonas euvesicatoria (Bacterium)',
    severity: 'Moderate',
    description:
      'A widespread bacterial disease in bell peppers causing necrotic leaf spots, severe defoliation, and raised fruit blisters.',
    symptoms: [
      'Small, water-soaked spots on leaf undersides that turn brown to black with yellow margins',
      'Spots coalesce into large irregular necrotic patches, causing early leaf drop',
      'Raised, warty, corky brown lesions on bell pepper fruits',
    ],
    causes: [
      'Seed-borne bacteria or infected nursery seedlings',
      'Warm, humid weather with wind-driven rain or overhead irrigation splashing bacteria',
    ],
    prevention: [
      'Sow disease-free or sanitized bell pepper seeds and resistant varieties',
      'Rotate fields out of pepper and tomato for at least 2–3 years',
      'Keep foliage dry by using drip irrigation and avoiding field work in wet rows',
    ],
    treatment: [
      'Remove heavily infected leaves and disinfect tools with diluted bleach or alcohol',
      'Reduce nitrogen excess which produces soft, susceptible foliage',
      'Consult an agricultural extension expert regarding copper-based bactericide programs',
    ],
    tamilSummary:
      'குடைமிளகாய் இலைகளில் நீர் கோர்த்த கருப்புப் புள்ளிகள் ஏற்பட்டு இலை உதிர்வு உண்டாகும். சொட்டு நீர் பாசனம் மற்றும் நோய் எதிர்ப்பு ரகங்களைப் பயன்படுத்தவும்.',
  },
  {
    classId: 'Pepper_bell_healthy',
    plantName: 'Pepper Bell',
    diseaseName: 'Healthy',
    displayName: 'Pepper Bell Healthy',
    isHealthy: true,
    pathogen: 'None detected',
    severity: 'None',
    description:
      'The bell pepper leaf appears vigorous and disease-free, with smooth glossy green tissue and zero bacterial spots or chlorotic halos.',
    symptoms: [
      'Glossy uniform green lamina with smooth, intact leaf margins',
      'No raised spots, water-soaked lesions, or yellowing observed',
    ],
    causes: [
      'Clean seed/transplant stock and balanced water/nutrient management',
    ],
    prevention: [
      'Keep mulch intact, irrigate at root zone, and monitor undersides for pests',
    ],
    treatment: [
      'No treatment required. Continue preventive field hygiene.',
    ],
    tamilSummary:
      'ஆரோக்கியமான குடைமிளகாய் இலை. நோய் அறிகுறிகள் இல்லை.',
  },
];

export const DISEASE_BY_CLASS_ID: Record<string, DiseaseProfile> = Object.fromEntries(
  SUPPORTED_DISEASES.map((d) => [d.classId, d])
);

export const SAMPLE_SPECIMENS = [
  {
    id: 'sample_tomato_early_blight',
    label: 'Tomato Early Blight',
    plantName: 'Tomato',
    imageUrl: '/src/assets/images/leaf_tomato_early_blight_1797245583209.jpg',
    fileName: 'tomato_early_blight_specimen.jpg',
  },
  {
    id: 'sample_tomato_healthy',
    label: 'Tomato Healthy',
    plantName: 'Tomato',
    imageUrl: '/src/assets/images/leaf_tomato_healthy_1797245583995.jpg',
    fileName: 'tomato_healthy_specimen.jpg',
  },
  {
    id: 'sample_potato_late_blight',
    label: 'Potato Late Blight',
    plantName: 'Potato',
    imageUrl: '/src/assets/images/leaf_potato_late_blight_1797245584784.jpg',
    fileName: 'potato_late_blight_specimen.jpg',
  },
  {
    id: 'sample_pepper_bacterial_spot',
    label: 'Pepper Bell Bacterial Spot',
    plantName: 'Pepper Bell',
    imageUrl: '/src/assets/images/leaf_pepper_bacterial_spot_1797245583115.jpg',
    fileName: 'pepper_bacterial_spot_specimen.jpg',
  },
];
