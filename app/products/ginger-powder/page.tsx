import ProductPage, { type ProductData } from '../_components/ProductPage'

const data: ProductData = {
    name: 'Ginger',
    tagline:
        'Warm, pungent, and packed with natural goodness — made from premium Sri Lankan ginger roots hygienically dried and finely ground to lock in every bit of aroma and flavor.',
    badges: ['100% Natural', 'Strong Aroma', 'No Additives', 'Export Quality'],
    image: '/assets/images/products/ginger.png',

    descHeading: 'Pure Warmth from',
    descHeadingHighlight: "Sri Lanka's Rich Soils",
    descParagraphs: [
        'Sri Lanka is known for producing high-quality ginger cultivated in fertile soils and ideal climatic conditions. Naturally grown and carefully processed, Sri Lankan ginger is valued for its strong aroma, rich flavor, and health benefits.',
        'We proudly introduce Nestraa Ginger Powder, made from carefully selected, premium ginger roots that are hygienically dried and finely ground to preserve their natural taste, aroma, and nutritional value — bringing you pure and authentic quality in every pack.',
    ],
    whyUs: [
        '100% pure and natural',
        'Made from high-quality ginger roots',
        'Strong aroma and natural flavor',
        'No additives or preservatives',
    ],

    sriLankanUses: [
        'Add to curries (fish, chicken, vegetable) for enhanced flavor',
        'Use in traditional herbal drinks (kola kenda, ginger tea)',
        'Mix into spice blends and pastes',
        'Add to soups and rasam',
        'Use in home remedies for digestion and colds',
    ],
    commonUses: [
        'Add to soups, sauces, and stir-fries',
        'Use in marinades for meat and seafood',
        'Mix into baked goods (cookies, cakes, gingerbread)',
        'Add to smoothies and juices',
        'Use in Asian dishes and spice mixes',
    ],
    healthUses: [
        'Add to warm water or tea for digestion',
        'Combine with honey and lemon for cold relief',
    ],
    proTip:
        'Add ginger powder during cooking or at the final stage depending on the desired strength of flavor.',

    ingredientName: '100% Ginger',
    ingredientScientific: 'Zingiber officinale',
    nutrition: [
        { label: 'Energy', value: '345 Kcal' },
        { label: 'Carbohydrate', value: '70 g' },
        { label: 'Protein', value: '8 g' },
        { label: 'Fat', value: '1 g' },
    ],
}

export default function GingerPowderPage() {
    return <ProductPage data={data} />
}