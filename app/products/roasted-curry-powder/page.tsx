import ProductPage, { type ProductData } from '../_components/ProductPage'

// NOTE: Roasted Curry Powder is a multi-ingredient blend.
// ingredientSubtitle overrides the default "Single ingredient. Nothing else." text.

const data: ProductData = {
    name: 'Roasted Curry',
    nameSuffix: 'Powder',
    tagline:
        'A rich, deep-roasted signature blend — crafted from hand-selected Sri Lankan spices, roasted to perfection for authentic, aromatic flavour in every pack.',
    badges: ['Traditional Blend', 'Deep Roasted', 'No Additives', 'Export Quality'],
    image: '/assets/images/products/roasted-curry.png',

    descHeading: 'The Soul of',
    descHeadingHighlight: 'Sri Lankan Cooking',
    descParagraphs: [
        'Sri Lankan roasted curry powder is a traditional spice blend made by carefully roasting selected spices to enhance their aroma, depth, and flavor. This process gives a rich, dark color and a strong, distinctive taste that is essential in authentic Sri Lankan cooking.',
        'We proudly introduce Nestraa Roasted Curry Powder, crafted using high-quality spices sourced from trusted regions in Sri Lanka. Each ingredient is carefully roasted and finely ground to deliver a perfectly balanced, aromatic blend — bringing you rich and authentic flavor in every pack.',
    ],
    whyUs: [
        'Made from carefully selected, high-quality spices',
        'Traditional roasted process for rich aroma',
        'Well-balanced authentic Sri Lankan flavor',
        'No additives or preservatives',
    ],

    sriLankanUses: [
        'Add to meat curries (chicken, beef, mutton) for deep flavor',
        'Use in fish and seafood curries',
        'Mix into parippu (dhal curry) for richness',
        'Add to gravies and traditional rice dishes',
        'Use in spicy sambols and curry pastes',
    ],
    commonUses: [
        'Use in curries, stews, and sauces',
        'Add to marinades for grilled or roasted meats',
        'Mix into rice dishes and fusion recipes',
        'Use as a seasoning for vegetables',
        'Add to soups for extra depth of flavor',
    ],
    healthUses: [
        'A blend of naturally antioxidant-rich spices',
        'Coriander and cumin support healthy digestion',
    ],
    proTip:
        'Add roasted curry powder towards the middle or final stage of cooking to enhance aroma and taste. Use moderately — it gives a stronger, deeper flavor than regular curry powder.',

    ingredientSubtitle: 'A traditional blend of hand-selected spices.',
    ingredientName: 'Traditional Spice Blend',
    ingredientScientific: 'Coriander · Cumin · Fennel · Fenugreek · Mustard · Cinnamon · Cardamom · Ginger · Curry Leaves',
    nutrition: [
        { label: 'Energy', value: '360 Kcal' },
        { label: 'Carbohydrate', value: '52 g' },
        { label: 'Protein', value: '12 g' },
        { label: 'Fat', value: '14 g' },
    ],
}

export default function RoastedCurryPowderPage() {
    return <ProductPage data={data} />
}
