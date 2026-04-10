import ProductPage, { type ProductData } from '../_components/ProductPage'

const data: ProductData = {
    name: 'Chili',
    tagline:
        'Vibrant red, bold heat, and pure Sri Lankan fire — made from carefully selected dried chillies, hygienically processed and finely ground to preserve natural color and flavor.',
    badges: ['100% Natural', 'Bold Heat', 'No Additives', 'Export Quality'],
    image: '/assets/images/products/chili.png',

    descHeading: 'Bold Flavor from',
    descHeadingHighlight: "Sri Lanka's Sun-Dried Chillies",
    descParagraphs: [
        'Sri Lanka is well known for producing high-quality chillies grown in suitable climatic conditions and fertile lands. Carefully cultivated and naturally processed, Sri Lankan chillies are valued for their vibrant color, strong aroma, and rich spiciness.',
        'We proudly introduce Nestraa Chilli Powder, made from carefully selected, premium dried chillies that are hygienically processed and finely ground to preserve their natural heat, color, and flavor — bringing you bold and authentic quality in every pack.',
    ],
    whyUs: [
        '100% pure and natural',
        'Made from high-quality dried chillies',
        'Bright red color and strong heat',
        'No additives or preservatives',
    ],

    sriLankanUses: [
        'Add to curries (fish, chicken, beef, vegetable) for heat and color',
        'Use in lunu miris and sambols',
        'Mix into parippu (dhal curry)',
        'Add to mallung and stir-fried dishes',
        'Use in traditional spice mixes and pastes',
    ],
    commonUses: [
        'Add to sauces, soups, and stews',
        'Use in marinades for meat and seafood',
        'Sprinkle on pizza, snacks, and fast food',
        'Mix into spice rubs and seasonings',
        'Add to Mexican, Indian, and Asian dishes',
    ],
    healthUses: [
        'Use small amounts to control heat and balance flavors',
        'A natural source of capsaicin, known for metabolism support',
    ],
    proTip:
        'Adjust the quantity based on spice level preference — add gradually during cooking for best results.',

    ingredientName: '100% Dried Red Chillies',
    ingredientScientific: 'Capsicum annuum',
    nutrition: [
        { label: 'Energy', value: '264 Kcal' },
        { label: 'Carbohydrate', value: '46.7 g' },
        { label: 'Protein', value: '14.6 g' },
        { label: 'Fat', value: '2.1 g' },
    ],
}

export default function ChiliPowderPage() {
    return <ProductPage data={data} />
}