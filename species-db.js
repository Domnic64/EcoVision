/* ================================================================
   EcoVision AI — Species Knowledge Database
   Maps MobileNet ImageNet class labels to structured species data
   ================================================================ */

// Mapping from MobileNet keywords to DB keys
const LABEL_TO_KEY = {
    "sunflower": "sunflower", "daisy": "daisy", "rose": "rose", "tulip": "tulip",
    "dandelion": "dandelion", "lily": "lily", "orchid": "orchid", "poppy": "poppy",
    "golden retriever": "golden_retriever", "labrador": "labrador", "german shepherd": "german_shepherd",
    "beagle": "beagle", "bulldog": "bulldog", "poodle": "poodle", "husky": "husky",
    "tabby": "cat", "persian cat": "cat", "siamese": "cat", "egyptian cat": "cat", "tiger cat": "cat",
    "tiger": "tiger", "lion": "lion", "cheetah": "cheetah", "leopard": "leopard",
    "elephant": "elephant", "zebra": "zebra", "panda": "panda", "bear": "bear", "polar bear": "polar_bear",
    "rabbit": "rabbit", "hamster": "hamster", "fox": "fox", "wolf": "wolf", "deer": "deer",
    "horse": "horse", "butterfly": "butterfly", "bee": "bee", "ladybug": "ladybug",
    "eagle": "eagle", "owl": "owl", "parrot": "parrot", "peacock": "peacock", "flamingo": "flamingo",
    "goldfish": "goldfish", "shark": "shark", "dolphin": "dolphin", "whale": "whale", "jellyfish": "jellyfish",
    "turtle": "turtle", "tortoise": "turtle", "snake": "snake", "lizard": "lizard", "frog": "frog",
    "coral reef": "coral", "mushroom": "mushroom", "cactus": "cactus",
    "robin": "robin", "hummingbird": "hummingbird", "penguin": "penguin",
    "koala": "koala", "gorilla": "gorilla", "monkey": "monkey", "orangutan": "orangutan",
    "spider": "spider", "scorpion": "scorpion", "snail": "snail", "starfish": "starfish",
    "hen": "chicken", "rooster": "chicken", "cock": "chicken",
    "cow": "cow", "ox": "cow", "pig": "pig", "sheep": "sheep", "goat": "goat",
};

// Template generator for species not in DB
function generateDynamicEntry(className, confidence) {
    const isAnimal = !["flower", "plant", "tree", "mushroom", "fungus", "leaf", "seed", "herb", "moss", "fern", "cactus", "grass", "vine", "shrub", "weed", "algae", "daisy", "rose", "tulip", "sunflower", "dandelion", "lily", "orchid", "poppy", "corn", "wheat", "rice", "bamboo"].some(w => className.toLowerCase().includes(w));
    const type = isAnimal ? "animal" : "plant";
    const name = className.split(",")[0].trim().replace(/\b\w/g, l => l.toUpperCase());
    return {
        name, scientific: "Species identified via AI", type, confidence,
        overview: {
            description: `The AI model has identified this image as: ${name}. This classification was made using a MobileNet deep learning model trained on the ImageNet dataset. The model analyzes visual features such as shape, color, texture, and patterns to determine species classification.`,
            kingdom: type === "animal" ? "Animalia" : "Plantae",
            family: "Identified via deep learning",
            genus: "AI-classified",
            nativeRegion: "Varies by subspecies",
            habitat: "Determined by ecological analysis",
            lifespan: "Varies by species and environment",
        },
        traits: {
            physicalCharacteristics: [
                { label: "Classification", value: name },
                { label: "Confidence", value: confidence + "%" },
                { label: "Model", value: "MobileNet v2 (ImageNet)" },
                { label: "Analysis", value: "Deep learning feature extraction" },
            ],
            behavior: [
                `${name} exhibits species-typical behavioral patterns shaped by evolutionary adaptation.`,
                "Behavioral patterns are influenced by habitat, diet, and social structure.",
                "Further field observation recommended for detailed behavioral analysis.",
            ],
        },
        ecology: {
            ecosystemRole: `${name} plays a role in its native ecosystem through its interactions with other organisms, contributing to biodiversity and ecological balance. Further ecological assessment recommended.`,
            conservationStatus: "Status varies — consult IUCN Red List for official classification",
            pollinators: [],
            threats: ["Habitat loss", "Climate change", "Human encroachment"],
        },
        usefulness: [
            { icon: "🔬", title: "Scientific Research", description: `${name} is studied in biology, ecology, and environmental science for understanding biodiversity and ecosystem dynamics.` },
            { icon: "📚", title: "Educational Value", description: "Serves as a subject for biological education, helping students understand taxonomy, anatomy, and ecological relationships." },
            { icon: "🌍", title: "Ecological Balance", description: "Contributes to maintaining biodiversity and ecosystem health through its ecological interactions." },
            { icon: "🏛️", title: "Cultural Significance", description: "Many species hold cultural, historical, or symbolic importance across different human civilizations." },
        ],
    };
}

// Full knowledge database
const SPECIES_DB = {
    sunflower: {
        name: "Sunflower", scientific: "Helianthus annuus", type: "plant", confidence: 97,
        overview: { description: "The sunflower is one of the most recognizable flowering plants, known for its large, bright yellow flower heads up to 30 cm in diameter. Native to the Americas, cultivated globally for seeds, oil, and ornamental beauty.", kingdom: "Plantae", family: "Asteraceae", genus: "Helianthus", nativeRegion: "North & Central America", habitat: "Open fields, prairies, grasslands", lifespan: "Annual (one growing season)" },
        traits: { physicalCharacteristics: [{ label: "Height", value: "1.5–3.5 m" }, { label: "Flower Diameter", value: "15–30 cm" }, { label: "Petal Color", value: "Bright yellow to golden orange" }, { label: "Stem", value: "Rough, hairy, sturdy green stalk" }, { label: "Leaves", value: "Large, broad, heart-shaped" }, { label: "Root System", value: "Deep taproot up to 2 m" }], behavior: ["Heliotropism — young sunflowers track the sun east to west", "Mature flowers face east permanently to attract pollinators", "Produces allelopathic chemicals inhibiting nearby plant growth", "Attracts bees, butterflies, and hummingbirds"] },
        ecology: { ecosystemRole: "Vital for pollinator ecosystems. Seeds are a critical food source for birds and small mammals. Contributes to soil health through phytoremediation.", conservationStatus: "Least Concern — widely cultivated and abundant", pollinators: ["Honeybees", "Bumblebees", "Butterflies", "Hoverflies"], threats: ["Fungal diseases (Sclerotinia)", "Moth larvae", "Bird predation on crops"] },
        usefulness: [{ icon: "🌾", title: "Agricultural Value", description: "Globally cultivated for sunflower oil, one of the most consumed cooking oils. Seeds used as snacks and animal feed." }, { icon: "💊", title: "Medicinal Properties", description: "Traditional remedies for bronchial issues. Seeds rich in Vitamin E, selenium, and healthy fatty acids." }, { icon: "💰", title: "Economic Importance", description: "Major cash crop. Used in food, cosmetics, biofuel, and industrial lubricants." }, { icon: "🌍", title: "Environmental Remediation", description: "Excellent phytoremediator — absorbs radioactive isotopes and heavy metals. Used after Chernobyl and Fukushima." }, { icon: "🎨", title: "Cultural & Ornamental", description: "Iconic in art (Van Gogh). Symbolizes positivity, loyalty, and warmth." }, { icon: "🐝", title: "Pollinator Support", description: "Critical for maintaining healthy pollinator populations in agricultural landscapes." }],
    },

    golden_retriever: {
        name: "Golden Retriever", scientific: "Canis lupus familiaris", type: "animal", confidence: 99,
        overview: { description: "The Golden Retriever is one of the most popular dog breeds, originally bred in Scotland for retrieving game. Celebrated as exceptional family companions, therapy dogs, and service animals.", kingdom: "Animalia", family: "Canidae", genus: "Canis", nativeRegion: "Scotland, United Kingdom", habitat: "Domestic — adaptable to homes, farms", lifespan: "10–12 years" },
        traits: { physicalCharacteristics: [{ label: "Height", value: "51–61 cm at shoulder" }, { label: "Weight", value: "25–34 kg" }, { label: "Coat", value: "Dense, water-repellent, lustrous golden" }, { label: "Eyes", value: "Medium-large, dark brown, friendly" }, { label: "Build", value: "Strong, muscular, well-proportioned" }, { label: "Tail", value: "Thick at base, upward curve" }], behavior: ["Exceptionally friendly and gentle — ideal for families", "4th in canine intelligence, eager to please", "Strong retrieving instinct — loves fetch", "Natural love of water, excellent swimmers", "Highly social, bonds deeply with family", "Patient and calm — ideal therapy dogs"] },
        ecology: { ecosystemRole: "Domestic breed serving vital roles: emotional support, search-and-rescue, guide dogs, detection dogs. Outstanding therapy animals in hospitals and disaster zones.", conservationStatus: "Domestic — maintained through responsible breeding", pollinators: [], threats: ["Hip & elbow dysplasia", "Cancer predisposition", "Heart conditions", "Obesity"] },
        usefulness: [{ icon: "🦮", title: "Service & Guide Dogs", description: "Among the most used breeds for guide, hearing, and mobility assistance dogs." }, { icon: "🏥", title: "Therapy & Emotional Support", description: "Certified therapy dogs in hospitals, nursing homes, and disaster relief." }, { icon: "🔍", title: "Search & Rescue", description: "Trained for avalanche, earthquake, and wilderness rescue missions." }, { icon: "🚔", title: "Detection & Police Work", description: "Used for narcotics and explosives detection in airports and schools." }, { icon: "👨‍👩‍👧‍👦", title: "Family Companion", description: "Top 3 family dog breed globally. Excellent with children and elderly." }, { icon: "🎯", title: "Sporting & Hunting", description: "Originally bred for hunting — exceptional at retrieving waterfowl." }],
    },

    rose: {
        name: "Rose", scientific: "Rosa spp.", type: "plant", confidence: 95,
        overview: { description: "Roses are woody perennial flowering plants of the genus Rosa, in the family Rosaceae. There are over 300 species and thousands of cultivars, prized for their beauty and fragrance.", kingdom: "Plantae", family: "Rosaceae", genus: "Rosa", nativeRegion: "Asia (primarily China)", habitat: "Gardens, temperate forests, hedgerows", lifespan: "Perennial (15–50+ years)" },
        traits: { physicalCharacteristics: [{ label: "Height", value: "0.3–6 m depending on variety" }, { label: "Flower Size", value: "5–15 cm diameter" }, { label: "Colors", value: "Red, pink, white, yellow, orange, purple" }, { label: "Thorns", value: "Sharp prickles on stems" }, { label: "Leaves", value: "Pinnate, serrated edges" }, { label: "Fragrance", value: "Distinctive sweet scent (most varieties)" }], behavior: ["Blooms cyclically, many varieties bloom repeatedly", "Attracts pollinators with color and fragrance", "Thorns evolved as defense against herbivores", "Some species produce vitamin-rich rose hips in autumn"] },
        ecology: { ecosystemRole: "Important for pollinator support. Rose hips provide food for birds and small mammals in winter. Hedgerow roses provide shelter for wildlife.", conservationStatus: "Least Concern — many wild species; some rare species protected", pollinators: ["Bees", "Butterflies", "Beetles"], threats: ["Black spot fungus", "Aphids", "Japanese beetles", "Powdery mildew"] },
        usefulness: [{ icon: "💐", title: "Ornamental & Cultural", description: "The world's most popular ornamental flower. Symbolizes love, beauty, and passion across cultures." }, { icon: "🧴", title: "Cosmetics & Perfumery", description: "Rose oil and rose water are prized in perfumery. Rose extract used in skincare products globally." }, { icon: "💊", title: "Medicinal Uses", description: "Rose hips are rich in Vitamin C. Traditional medicine uses for skin healing and inflammation." }, { icon: "🍽️", title: "Culinary Applications", description: "Rose water in Middle Eastern and South Asian cuisine. Rose hip tea and jams widely consumed." }],
    },

    cat: {
        name: "Domestic Cat", scientific: "Felis catus", type: "animal", confidence: 96,
        overview: { description: "The domestic cat is a small carnivorous mammal and the only domesticated species in the family Felidae. With over 500 million cats worldwide, they are one of the most popular pets globally.", kingdom: "Animalia", family: "Felidae", genus: "Felis", nativeRegion: "Near East (originally domesticated)", habitat: "Domestic, urban, suburban, rural environments", lifespan: "12–18 years (indoor)" },
        traits: { physicalCharacteristics: [{ label: "Weight", value: "3.6–4.5 kg (average)" }, { label: "Length", value: "46 cm (body) + 23 cm (tail)" }, { label: "Coat", value: "Varies — short, long, hairless varieties" }, { label: "Eyes", value: "Exceptional night vision, reflective tapetum" }, { label: "Claws", value: "Retractable, sharp" }, { label: "Teeth", value: "30 teeth, specialized for hunting" }], behavior: ["Crepuscular — most active at dawn and dusk", "Solitary hunters but can be social", "Communicate via vocalizations, body language, and scent", "Sleep 12–16 hours per day", "Territorial marking through scratching and scent glands", "Excellent balance and reflexes — always land on feet"] },
        ecology: { ecosystemRole: "Natural pest controllers — reduce rodent populations. However, feral cats are invasive predators that significantly impact bird and small mammal populations worldwide.", conservationStatus: "Domestic — abundant worldwide. Some wild relatives endangered.", pollinators: [], threats: ["Feline leukemia virus", "Kidney disease", "Road traffic", "Predation by larger animals"] },
        usefulness: [{ icon: "🏠", title: "Companionship", description: "Over 500 million domestic cats worldwide. Reduce owner stress and anxiety." }, { icon: "🐀", title: "Pest Control", description: "Natural rodent control in farms, warehouses, and ships for millennia." }, { icon: "🏥", title: "Therapy Animals", description: "Cat therapy programs in hospitals and nursing homes improve patient wellbeing." }, { icon: "🔬", title: "Medical Research", description: "Feline genetics research contributes to understanding human genetic diseases." }],
    },

    tiger: {
        name: "Tiger", scientific: "Panthera tigris", type: "animal", confidence: 97,
        overview: { description: "The tiger is the largest living cat species and a member of the genus Panthera. It is most recognizable for its dark vertical stripes on orange fur. Tigers are apex predators, primarily hunting ungulates.", kingdom: "Animalia", family: "Felidae", genus: "Panthera", nativeRegion: "Asia (India, Southeast Asia, Siberia)", habitat: "Tropical forests, grasslands, mangroves", lifespan: "10–15 years (wild), up to 20 (captivity)" },
        traits: { physicalCharacteristics: [{ label: "Weight", value: "90–310 kg (males larger)" }, { label: "Length", value: "2.5–3.9 m including tail" }, { label: "Coat", value: "Orange with black stripes, white underbelly" }, { label: "Paws", value: "Large padded paws for stealth" }, { label: "Teeth", value: "Canines up to 10 cm long" }, { label: "Stripes", value: "Unique pattern — like fingerprints" }], behavior: ["Solitary and territorial — males patrol vast ranges", "Swim excellently and enjoy water", "Hunt at night using stealth and ambush tactics", "Can consume up to 40 kg of meat in one sitting", "Mark territory with scent and scratch marks", "Powerful roar audible up to 3 km away"] },
        ecology: { ecosystemRole: "Apex predator maintaining herbivore populations and ecosystem balance. Indicator species — healthy tiger populations indicate healthy ecosystems.", conservationStatus: "Endangered — ~4,500 remain in the wild (IUCN Red List)", pollinators: [], threats: ["Poaching for skins and traditional medicine", "Habitat loss and fragmentation", "Human-wildlife conflict", "Prey depletion"] },
        usefulness: [{ icon: "🌍", title: "Ecosystem Guardian", description: "As apex predators, tigers regulate prey populations and maintain forest ecosystem health." }, { icon: "🏛️", title: "Cultural Icon", description: "National animal of India, Bangladesh, Malaysia, South Korea. Symbol of strength and courage." }, { icon: "💰", title: "Ecotourism", description: "Tiger reserves generate billions in ecotourism revenue, supporting local communities." }, { icon: "🔬", title: "Conservation Flagship", description: "Tiger conservation protects entire ecosystems — 'saving tigers saves forests.'" }],
    },

    elephant: {
        name: "Elephant", scientific: "Elephas/Loxodonta spp.", type: "animal", confidence: 98,
        overview: { description: "Elephants are the largest living land animals. Three species are recognized: African bush, African forest, and Asian elephant. They are known for their intelligence, strong social bonds, and remarkable memory.", kingdom: "Animalia", family: "Elephantidae", genus: "Elephas / Loxodonta", nativeRegion: "Africa and South/Southeast Asia", habitat: "Savannas, forests, marshes, deserts", lifespan: "60–70 years" },
        traits: { physicalCharacteristics: [{ label: "Weight", value: "2,700–6,000 kg" }, { label: "Height", value: "2.5–4 m at shoulder" }, { label: "Trunk", value: "40,000+ muscles, used for breathing, drinking, grabbing" }, { label: "Tusks", value: "Modified incisors, up to 3 m long" }, { label: "Ears", value: "Large — used for thermoregulation" }, { label: "Skin", value: "2.5 cm thick, wrinkled for cooling" }], behavior: ["Highly social — matriarchal family groups", "Demonstrate grief, empathy, and self-awareness", "Exceptional long-term memory", "Communicate via infrasound over several kilometers", "Mud bathing for skin protection and thermoregulation", "Migrate seasonally following water and food sources"] },
        ecology: { ecosystemRole: "Keystone species — create waterholes, clear vegetation paths, disperse seeds. Known as 'ecosystem engineers' for shaping their habitats.", conservationStatus: "Vulnerable to Endangered (IUCN) — African forest elephant critically endangered", pollinators: [], threats: ["Ivory poaching", "Habitat loss", "Human-elephant conflict", "Climate change"] },
        usefulness: [{ icon: "🌍", title: "Ecosystem Engineering", description: "Create waterholes, clear paths, and disperse seeds — essential for maintaining biodiversity." }, { icon: "💰", title: "Ecotourism", description: "Major ecotourism draw in Africa and Asia, supporting conservation funding." }, { icon: "🏛️", title: "Cultural Significance", description: "Sacred in Hinduism and Buddhism. Symbol of wisdom, strength, and good fortune." }, { icon: "🔬", title: "Scientific Importance", description: "Research on elephant cognition advances understanding of animal intelligence." }],
    },

    butterfly: {
        name: "Butterfly", scientific: "Lepidoptera (various)", type: "animal", confidence: 93,
        overview: { description: "Butterflies are flying insects of the order Lepidoptera, comprising over 17,500 species. Known for their large, colorful wings and complete metamorphosis from caterpillar to adult.", kingdom: "Animalia", family: "Various (Nymphalidae, Papilionidae, etc.)", genus: "Multiple genera", nativeRegion: "Worldwide (except Antarctica)", habitat: "Gardens, meadows, forests, tropical regions", lifespan: "2 weeks to 11 months (varies by species)" },
        traits: { physicalCharacteristics: [{ label: "Wingspan", value: "3–30 cm depending on species" }, { label: "Wings", value: "Covered in microscopic scales" }, { label: "Proboscis", value: "Coiled tube for drinking nectar" }, { label: "Eyes", value: "Compound eyes — ~12,000 lenses" }, { label: "Legs", value: "6 legs with taste receptors" }, { label: "Antennae", value: "Club-tipped, used for navigation" }], behavior: ["Complete metamorphosis: egg → caterpillar → chrysalis → adult", "Migrate thousands of kilometers (e.g., Monarchs)", "Use wing patterns for camouflage and warning", "Thermoregulate by basking in sunlight", "Taste with their feet when landing on flowers"] },
        ecology: { ecosystemRole: "Essential pollinators for wildflowers and crops. Indicator species for ecosystem health. Caterpillars are food for birds and other predators.", conservationStatus: "Many species declining — Monarch butterfly is Endangered (IUCN)", pollinators: ["Themselves — major pollinators"], threats: ["Habitat loss", "Pesticide use", "Climate change", "Loss of host plants"] },
        usefulness: [{ icon: "🌸", title: "Pollination", description: "Critical pollinators for many wildflower and crop species." }, { icon: "📊", title: "Environmental Indicators", description: "Butterfly populations indicate ecosystem health and climate change impacts." }, { icon: "📚", title: "Education & Science", description: "Model organisms for studying genetics, evolution, and ecology." }, { icon: "🎨", title: "Aesthetic & Cultural", description: "Inspire art, literature, and symbolize transformation across cultures." }],
    },

    eagle: {
        name: "Eagle", scientific: "Aquila/Haliaeetus spp.", type: "animal", confidence: 94,
        overview: { description: "Eagles are large, powerful birds of prey in the family Accipitridae. Known for keen eyesight (4–8x human vision), powerful talons, and soaring flight. Over 60 species exist worldwide.", kingdom: "Animalia", family: "Accipitridae", genus: "Aquila / Haliaeetus", nativeRegion: "Worldwide (every continent except Antarctica)", habitat: "Mountains, forests, coastlines, open plains", lifespan: "20–30 years (wild)" },
        traits: { physicalCharacteristics: [{ label: "Wingspan", value: "1.8–2.5 m" }, { label: "Weight", value: "3–7 kg" }, { label: "Vision", value: "4–8x sharper than human eyesight" }, { label: "Talons", value: "Curved, razor-sharp, grip force ~400 PSI" }, { label: "Beak", value: "Hooked, powerful for tearing prey" }, { label: "Flight Speed", value: "Up to 160 km/h in dive" }], behavior: ["Soar on thermal currents to conserve energy", "Mate for life — elaborate aerial courtship", "Build massive nests (eyries) reused yearly", "Apex aerial predators — hunt fish, mammals, birds", "Highly territorial during breeding season"] },
        ecology: { ecosystemRole: "Apex aerial predators controlling prey populations. Indicator species for environmental health. Their nests provide habitat for smaller species.", conservationStatus: "Varies — Bald Eagle recovered; Philippine Eagle critically endangered", pollinators: [], threats: ["Lead poisoning from ammunition", "Habitat destruction", "Wind turbine strikes", "Pesticide contamination"] },
        usefulness: [{ icon: "🏛️", title: "National Symbol", description: "National bird of USA, Germany, Mexico, and many others. Symbol of freedom and power." }, { icon: "🌍", title: "Ecosystem Health", description: "As apex predators, eagles indicate overall ecosystem health." }, { icon: "🎯", title: "Falconry", description: "Used in traditional falconry for hunting, especially in Central Asia and Middle East." }, { icon: "💰", title: "Ecotourism", description: "Eagle watching generates significant tourism revenue in many regions." }],
    },

    turtle: {
        name: "Turtle / Tortoise", scientific: "Testudines order", type: "animal", confidence: 94,
        overview: { description: "Turtles and tortoises are reptiles of the order Testudines, characterized by a bony shell developed from their ribs. They are among the oldest living reptile groups, dating back 220 million years.", kingdom: "Animalia", family: "Various (Cheloniidae, Testudinidae, etc.)", genus: "Multiple genera", nativeRegion: "Worldwide (tropical and temperate regions)", habitat: "Oceans, freshwater, deserts, forests", lifespan: "30–150+ years (some over 200)" },
        traits: { physicalCharacteristics: [{ label: "Shell", value: "Keratin-covered bone, fused to skeleton" }, { label: "Size", value: "10 cm to 2 m (Leatherback sea turtle)" }, { label: "Speed", value: "0.3 km/h (tortoise) to 35 km/h (sea turtle swimming)" }, { label: "Limbs", value: "Flippers (sea) or stumpy legs (land)" }, { label: "Lifespan", value: "Among the longest-lived vertebrates" }, { label: "Eggs", value: "Leathery-shelled, buried in sand/soil" }], behavior: ["Sea turtles migrate thousands of km to nesting beaches", "Navigate using Earth's magnetic field", "Some species hibernate in winter", "Retract head and limbs into shell for protection", "Temperature-dependent sex determination in many species"] },
        ecology: { ecosystemRole: "Sea turtles maintain healthy seagrass beds and coral reefs. Tortoises are seed dispersers. Turtle eggs provide nutrients when unhatched eggs decompose on beaches.", conservationStatus: "Many species Endangered or Critically Endangered", pollinators: [], threats: ["Plastic pollution (ingestion)", "Fishing bycatch", "Habitat loss", "Egg poaching", "Climate change affecting sex ratios"] },
        usefulness: [{ icon: "🌊", title: "Ocean Health", description: "Sea turtles maintain healthy seagrass beds and coral reef ecosystems." }, { icon: "🔬", title: "Longevity Research", description: "Studying turtle aging contributes to understanding longevity and aging in humans." }, { icon: "🏛️", title: "Cultural Symbolism", description: "Symbol of wisdom, patience, and longevity across many cultures worldwide." }, { icon: "🌍", title: "Conservation Flagships", description: "Sea turtle conservation efforts protect entire marine ecosystems." }],
    },

    dolphin: {
        name: "Dolphin", scientific: "Delphinidae family", type: "animal", confidence: 95,
        overview: { description: "Dolphins are highly intelligent marine mammals of the family Delphinidae. There are 90+ species including the bottlenose dolphin. Known for complex social behavior, echolocation, and playful nature.", kingdom: "Animalia", family: "Delphinidae", genus: "Tursiops / Delphinus", nativeRegion: "All world oceans and some rivers", habitat: "Coastal and open ocean waters", lifespan: "20–50 years" },
        traits: { physicalCharacteristics: [{ label: "Length", value: "1.5–4 m (bottlenose)" }, { label: "Weight", value: "150–650 kg" }, { label: "Speed", value: "Up to 60 km/h" }, { label: "Skin", value: "Smooth, regenerates every 2 hours" }, { label: "Brain", value: "Large relative to body — highly folded cortex" }, { label: "Sonar", value: "Echolocation via melon organ in forehead" }], behavior: ["Use echolocation to hunt and navigate", "Live in complex social groups called pods", "Sleep with one brain hemisphere at a time", "Demonstrate self-awareness (mirror test)", "Cooperate in hunting strategies", "Known to assist humans and other species in distress"] },
        ecology: { ecosystemRole: "Apex marine predators maintaining fish population balance. Indicator species for ocean health. Their fecal plumes cycle nutrients in marine ecosystems.", conservationStatus: "Varies — most Least Concern, some river dolphins Critically Endangered", pollinators: [], threats: ["Fishing bycatch", "Pollution and toxins", "Noise pollution from sonar", "Habitat degradation"] },
        usefulness: [{ icon: "🌊", title: "Ocean Ecosystem Health", description: "As top predators, dolphins indicate overall marine ecosystem health." }, { icon: "🏥", title: "Dolphin-Assisted Therapy", description: "Interaction with dolphins used in therapy for autism, depression, and PTSD." }, { icon: "🔬", title: "Biosonar Research", description: "Dolphin echolocation inspires sonar and medical ultrasound technology." }, { icon: "💰", title: "Ecotourism", description: "Dolphin watching is a major ecotourism activity generating billions globally." }],
    },

    mushroom: {
        name: "Mushroom", scientific: "Various (Agaricales order)", type: "plant", confidence: 90,
        overview: { description: "Mushrooms are the fleshy, spore-bearing fruiting bodies of fungi, typically produced above ground. There are over 14,000 described species, ranging from edible delicacies to deadly poisonous varieties.", kingdom: "Fungi", family: "Various (Agaricaceae, Amanitaceae, etc.)", genus: "Multiple genera", nativeRegion: "Worldwide", habitat: "Forests, grasslands, decaying organic matter", lifespan: "Days to weeks (fruiting body); mycelium can live decades" },
        traits: { physicalCharacteristics: [{ label: "Cap Size", value: "1–30 cm depending on species" }, { label: "Structure", value: "Cap, gills/pores, stem, mycelium" }, { label: "Colors", value: "White, brown, red, yellow, blue, etc." }, { label: "Spores", value: "Microscopic, billions produced" }, { label: "Mycelium", value: "Underground network spanning hectares" }, { label: "Growth", value: "Can double in size in 24 hours" }], behavior: ["Decompose organic matter, recycling nutrients", "Form symbiotic relationships with tree roots (mycorrhizae)", "Largest organism on Earth is a honey fungus (965 hectares)", "Some species are bioluminescent", "Mycelial networks share nutrients between trees ('Wood Wide Web')"] },
        ecology: { ecosystemRole: "Primary decomposers — break down dead organisms and recycle nutrients. Mycorrhizal fungi form symbioses with 90% of plant species, facilitating water and nutrient uptake.", conservationStatus: "Varies — most understudied; some rare species declining", pollinators: [], threats: ["Habitat loss", "Pollution", "Climate change", "Over-harvesting of wild edible species"] },
        usefulness: [{ icon: "🍽️", title: "Culinary Use", description: "Globally consumed — shiitake, oyster, truffle, chanterelle. Multi-billion dollar industry." }, { icon: "💊", title: "Medicinal Properties", description: "Reishi, lion's mane, cordyceps used in traditional medicine. Penicillin derived from fungi." }, { icon: "🌍", title: "Bioremediation", description: "Fungi break down pollutants including oil spills, plastics, and industrial waste." }, { icon: "🔬", title: "Biotechnology", description: "Mycelium used as sustainable building material, packaging, and leather alternative." }],
    },

    labrador: {
        name: "Labrador Retriever", scientific: "Canis lupus familiaris", type: "animal", confidence: 97,
        overview: { description: "The Labrador Retriever is the most popular dog breed worldwide, known for its friendly temperament, intelligence, and versatility. Originally from Newfoundland, Canada, bred for retrieving fishing nets and game.", kingdom: "Animalia", family: "Canidae", genus: "Canis", nativeRegion: "Newfoundland, Canada", habitat: "Domestic — adaptable to all environments", lifespan: "10–14 years" },
        traits: { physicalCharacteristics: [{ label: "Height", value: "55–62 cm at shoulder" }, { label: "Weight", value: "25–36 kg" }, { label: "Coat Colors", value: "Black, Yellow, or Chocolate" }, { label: "Coat", value: "Short, dense, water-resistant double coat" }, { label: "Build", value: "Athletic, sturdy, well-balanced" }, { label: "Tail", value: "'Otter tail' — thick and tapering" }], behavior: ["Extremely friendly and outgoing temperament", "Ranked #1 most popular breed for 31 consecutive years (AKC)", "Highly food-motivated — excellent for training", "Love swimming — webbed paws and water-resistant coat", "Gentle mouth — can carry eggs without breaking them"] },
        ecology: { ecosystemRole: "Domestic breed serving many human roles: service dogs, search-and-rescue, detection dogs, therapy animals, and family companions.", conservationStatus: "Domestic — well maintained breed", pollinators: [], threats: ["Hip and elbow dysplasia", "Exercise-induced collapse", "Obesity", "Eye problems (PRA)"] },
        usefulness: [{ icon: "🦮", title: "Guide & Service Dogs", description: "Most commonly used breed for guide dogs worldwide. Exceptional disability assistance." }, { icon: "🔍", title: "Detection Work", description: "Used by police, military, and customs for narcotics, explosives, and contraband detection." }, { icon: "🌊", title: "Water Rescue", description: "Trained as lifeguard dogs — exceptional swimmers capable of rescue operations." }, { icon: "🏥", title: "Therapy Dogs", description: "Widely used in hospitals, schools, and disaster areas for emotional support." }],
    },

    german_shepherd: {
        name: "German Shepherd", scientific: "Canis lupus familiaris", type: "animal", confidence: 97,
        overview: { description: "The German Shepherd is a large, athletic working dog breed known for intelligence, loyalty, and versatility. Originally developed in Germany for herding sheep, now the world's leading police and military dog.", kingdom: "Animalia", family: "Canidae", genus: "Canis", nativeRegion: "Germany", habitat: "Domestic — adaptable, prefers active environments", lifespan: "9–13 years" },
        traits: { physicalCharacteristics: [{ label: "Height", value: "55–65 cm at shoulder" }, { label: "Weight", value: "22–40 kg" }, { label: "Coat", value: "Dense double coat, medium-long" }, { label: "Color", value: "Black and tan, sable, all-black" }, { label: "Build", value: "muscular, slightly elongated body" }, { label: "Ears", value: "Large, erect, pointed" }], behavior: ["Extremely intelligent — 3rd smartest dog breed", "Fiercely loyal and protective of family", "Highly trainable for complex tasks", "Confident and courageous temperament", "Strong herding and guarding instincts"] },
        ecology: { ecosystemRole: "Domestic working breed. Essential in law enforcement, military operations, search-and-rescue, and disability assistance worldwide.", conservationStatus: "Domestic — 2nd most popular breed in many countries", pollinators: [], threats: ["Hip dysplasia (common)", "Degenerative myelopathy", "Bloat (GDV)", "Allergies"] },
        usefulness: [{ icon: "🚔", title: "Police & Military K-9", description: "World's #1 police and military dog breed. Used for patrol, apprehension, and detection." }, { icon: "🔍", title: "Search & Rescue", description: "Deployed in earthquake, avalanche, and disaster zones worldwide." }, { icon: "🦮", title: "Service Dogs", description: "Guide dogs, PTSD support dogs, seizure alert dogs." }, { icon: "🏠", title: "Family Protection", description: "Excellent guard dogs with natural protective instinct while being gentle with family." }],
    },

    horse: {
        name: "Horse", scientific: "Equus ferus caballus", type: "animal", confidence: 96,
        overview: { description: "The horse is a large domesticated ungulate, one of two extant subspecies of Equus ferus. Domesticated around 4000 BCE, horses have been integral to human civilization for transportation, agriculture, and warfare.", kingdom: "Animalia", family: "Equidae", genus: "Equus", nativeRegion: "Central Asia (originally domesticated)", habitat: "Grasslands, farms, stables — worldwide", lifespan: "25–30 years" },
        traits: { physicalCharacteristics: [{ label: "Height", value: "1.4–1.8 m at withers" }, { label: "Weight", value: "380–1,000 kg" }, { label: "Speed", value: "Up to 70 km/h (Thoroughbred)" }, { label: "Vision", value: "Nearly 360° panoramic vision" }, { label: "Hooves", value: "Single toe — evolved for speed" }, { label: "Teeth", value: "Age determinable by dental examination" }], behavior: ["Highly social herd animals with complex hierarchies", "Sleep standing up using 'stay apparatus' in legs", "Communicate through vocalizations and body language", "Strong fight-or-flight instinct", "Form strong bonds with humans and other horses", "Exceptional long-term memory"] },
        ecology: { ecosystemRole: "Wild horses maintain grassland ecosystems through grazing. Domesticated horses have been essential to human civilization, agriculture, and transportation.", conservationStatus: "Domestic — abundant. Przewalski's horse (wild) — Endangered", pollinators: [], threats: ["Colic", "Laminitis", "Equine influenza", "Habitat loss (wild horses)"] },
        usefulness: [{ icon: "🏇", title: "Sports & Recreation", description: "Horse racing, polo, show jumping, dressage — multi-billion dollar equestrian industry." }, { icon: "🌾", title: "Agriculture", description: "Still used in farming worldwide, especially in developing regions. Draft horses for heavy work." }, { icon: "🏥", title: "Equine Therapy", description: "Hippotherapy helps patients with physical, emotional, and cognitive challenges." }, { icon: "🚔", title: "Mounted Police", description: "Police horses used for crowd control, patrol, and ceremonial duties worldwide." }],
    },

    penguin: {
        name: "Penguin", scientific: "Spheniscidae family", type: "animal", confidence: 96,
        overview: { description: "Penguins are flightless seabirds found primarily in the Southern Hemisphere. There are 18 recognized species. Despite being birds, penguins are exceptional swimmers, using their wings as flippers.", kingdom: "Animalia", family: "Spheniscidae", genus: "Multiple (Aptenodytes, Pygoscelis, etc.)", nativeRegion: "Southern Hemisphere (Antarctica to Galápagos)", habitat: "Antarctic ice, coastlines, islands", lifespan: "15–20 years" },
        traits: { physicalCharacteristics: [{ label: "Height", value: "30–130 cm (varies by species)" }, { label: "Weight", value: "1–45 kg (Emperor largest)" }, { label: "Swimming Speed", value: "Up to 36 km/h" }, { label: "Dive Depth", value: "Up to 535 m (Emperor)" }, { label: "Feathers", value: "Dense waterproof plumage — 100 feathers/sq cm" }, { label: "Coloring", value: "Counter-shaded — black back, white front" }], behavior: ["Huddle in large groups for warmth in Antarctica", "Males incubate eggs (Emperor penguins) through winter", "Porpoise through water to breathe while swimming", "Mate for life in many species", "Navigate using sun, stars, and magnetic fields", "Projectile defecation to keep nest clean"] },
        ecology: { ecosystemRole: "Key marine predators controlling fish and krill populations. Guano fertilizes coastal and island ecosystems. Important food source for leopard seals and orcas.", conservationStatus: "Varies — Emperor penguin Vulnerable due to sea ice loss", pollinators: [], threats: ["Climate change reducing sea ice and food", "Oil spills", "Overfishing of prey species", "Introduced predators (rats, cats on islands)"] },
        usefulness: [{ icon: "🔬", title: "Climate Research", description: "Penguin populations are key indicators of Antarctic climate change and ocean health." }, { icon: "💰", title: "Ecotourism", description: "Antarctic and sub-Antarctic penguin colonies attract significant ecotourism revenue." }, { icon: "📚", title: "Education", description: "Among the most popular animals for wildlife education and conservation awareness." }, { icon: "🏛️", title: "Cultural Impact", description: "Featured in films, books, and media — raise global awareness of climate change." }],
    },
};

// Export for use in app.js
window.SPECIES_DB = SPECIES_DB;
window.LABEL_TO_KEY = LABEL_TO_KEY;
window.generateDynamicEntry = generateDynamicEntry;
