import ProductPage, { type ProductData } from '../_components/ProductPage'

const data: ProductData = {
    name: 'Pepper',
    tagline:
        'Bold, sharp, and freshly ground from the finest Ceylon black pepper — sourced from the fertile highlands of Haldummulla, Uva Province.',
    badges: ['100% Natural', 'No Additives', 'Highland Origin', 'Export Quality'],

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
} import ProductPage, { type ProductData } from '../_components/ProductPage'

// NOTE: Roasted Curry Powder is a multi-ingredient blend.
// The ProductPage component shows "Single ingredient. Nothing else." as a subtitle
// under Ingredients. You may want to update the component to support a custom
// ingredientSubtitle prop, or change that subtitle to something like
// "A traditional blend of hand-selected spices." for this product.

const data: ProductData = {
    name: 'Roasted Curry',
    tagline:
        'A rich, deep-roasted signature blend — crafted from hand-selected Sri Lankan spices, roasted to perfection for authentic, aromatic flavour in every pack.',
    badges: ['Traditional Blend', 'Deep Roasted', 'No Additives', 'Export Quality'],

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