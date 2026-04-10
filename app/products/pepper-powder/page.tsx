import ProductPage, { type ProductData } from '../_components/ProductPage'

const data: ProductData = {
    name: 'Pepper',
    tagline:
        'Bold, sharp, and freshly ground from the finest Ceylon black pepper — sourced from the fertile highlands of Haldummulla, Uva Province.',
    badges: ['100% Natural', 'No Additives', 'Highland Origin', 'Export Quality'],
    image: '/assets/images/products/pepper.png',

    descHeading: 'From the Heart of',
    descHeadingHighlight: 'Haldummulla',
    descParagraphs: [
        "Located in the heart of Sri Lanka's Uva Province, Haldummulla is a region renowned for its natural beauty and rich agricultural heritage. Known for producing high-quality, long-lasting crops, this area is especially famous for its premium pepper cultivation.",
        'We proudly introduce Haldummulla Pepper Powder, made from carefully selected, high-grade pepper grown in this fertile region — bringing you authentic flavor and exceptional quality in every pack.',
    ],
    whyUs: [
        '100% pure and natural',
        'Sourced from Haldummulla up-country farms',
        'Rich aroma and strong flavor',
        'No additives or preservatives',
    ],

    sriLankanUses: [
        'Add to meat curries (chicken, beef, mutton) for a rich spicy flavor',
        'Mix into fish and seafood curries for enhanced taste',
        'Sprinkle into parippu (dhal curry) for extra warmth',
        'Use in pepper rasam / soup for a healthy, spicy drink',
        'Add to stir-fried vegetables and mallung',
    ],
    commonUses: [
        'Sprinkle on pasta, pizza, and salads',
        'Add to grilled meats and steaks',
        'Use in soups and sauces for extra flavor',
        'Mix into egg dishes (omelettes, scrambled eggs)',
        'Season roasted vegetables',
    ],
    healthUses: [
        'Add a pinch to herbal tea or warm water',
        'Combine with turmeric for immune support drinks',
    ],
    proTip:
        'Add pepper at the final stage of cooking to keep its strong aroma and flavor.',

    ingredientName: '100% Black Pepper',
    ingredientScientific: 'Piper nigrum',
    nutrition: [
        { label: 'Energy', value: '323 Kcal' },
        { label: 'Carbohydrate', value: '6 g' },
        { label: 'Protein', value: '12.6 g' },
        { label: 'Fat', value: '3.6 g' },
    ],
}

export default function PepperPowderPage() {
    return <ProductPage data={data} />
}