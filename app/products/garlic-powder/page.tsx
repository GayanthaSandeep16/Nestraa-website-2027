import ProductPage, { type ProductData } from '../_components/ProductPage'

const data: ProductData = {
    name: 'Garlic',
    tagline:
        'Pure, intense garlic with no fillers and no additives — made from high-quality Sri Lankan garlic cloves, hygienically dried and finely ground for consistent, rich flavor every time.',
    badges: ['100% Natural', 'No Fillers', 'No Additives', 'Export Quality'],
    image: '/assets/images/products/garlic.png',

    descHeading: 'Pure Garlic Goodness from',
    descHeadingHighlight: 'Sri Lankan Farms',
    descParagraphs: [
        'Garlic is widely used in Sri Lankan cuisine for its strong aroma, rich flavor, and health benefits. Grown under suitable climatic conditions and carefully processed, Sri Lankan garlic is valued for its quality and freshness.',
        'We proudly introduce Nestraa Garlic Powder, made from carefully selected, high-quality garlic cloves that are hygienically dried and finely ground to preserve their natural taste, aroma, and nutritional value — bringing you pure and authentic quality in every pack.',
    ],
    whyUs: [
        '100% pure and natural',
        'Made from high-quality garlic cloves',
        'Strong aroma and rich flavor',
        'No additives or preservatives',
    ],

    sriLankanUses: [
        'Add to curries (fish, chicken, vegetable) for enhanced flavor',
        'Use in lunu miris and sambols',
        'Mix into parippu (dhal curry)',
        'Add to mallung and stir-fried dishes',
        'Use in traditional spice pastes and blends',
    ],
    commonUses: [
        'Add to soups, sauces, and gravies',
        'Use in marinades for meat and seafood',
        'Sprinkle on pizza, pasta, and snacks',
        'Mix into seasoning blends and rubs',
        'Add to roasted vegetables and salads',
    ],
    healthUses: [
        'Naturally rich in allicin, known for immune support',
        "A convenient way to enjoy garlic's health benefits daily",
    ],
    proTip:
        'Garlic powder provides a smooth and consistent garlic flavor compared to fresh garlic. Use in small quantities to balance flavor without overpowering the dish.',

    ingredientName: '100% Garlic',
    ingredientScientific: 'Allium sativum',
    nutrition: [
        { label: 'Energy', value: '331 Kcal' },
        { label: 'Carbohydrate', value: '72 g' },
        { label: 'Protein', value: '16 g' },
        { label: 'Fat', value: '0.7 g' },
    ],
}

export default function GarlicPowderPage() {
    return <ProductPage data={data} />
}