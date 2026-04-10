import ProductPage, { type ProductData } from '../_components/ProductPage'

const data: ProductData = {
    name: 'Turmeric',
    tagline:
        'Rich golden color, strong aroma, and powerful health benefits — made from premium turmeric roots hygienically dried and finely ground to preserve every bit of natural goodness.',
    badges: ['100% Natural', 'Rich Color', 'No Additives', 'Export Quality'],
    image: '/assets/images/products/turmeric.png',

    descHeading: 'Golden Goodness from',
    descHeadingHighlight: "Sri Lanka's Finest Soils",
    descParagraphs: [
        'Sri Lanka is well known for producing high-quality turmeric grown in fertile soils under ideal tropical conditions. Carefully cultivated and naturally processed, Sri Lankan turmeric is valued for its rich color, strong aroma, and health benefits.',
        'We proudly introduce Nestraa Turmeric Powder, made from carefully selected, premium turmeric roots that are hygienically dried and finely ground to preserve their natural color, flavor, and nutritional value — bringing you pure and authentic quality in every pack.',
    ],
    whyUs: [
        '100% pure and natural',
        'Made from high-quality turmeric roots',
        'Bright natural color and strong aroma',
        'No additives or preservatives',
    ],

    sriLankanUses: [
        'Add to curries (vegetable, fish, chicken) for color and flavor',
        'Use in parippu (dhal curry) as an essential ingredient',
        'Mix into mallung and stir-fried dishes',
        'Add to rice and traditional recipes',
        'Use in herbal drinks for wellness',
    ],
    commonUses: [
        'Add to soups, sauces, and stews',
        'Use in rice dishes and curries',
        'Mix into smoothies and health drinks',
        'Add to roasted vegetables',
        'Use in marinades for meat and seafood',
    ],
    healthUses: [
        'Mix with warm milk for golden milk',
        'Combine with pepper and honey for immunity drinks',
    ],
    proTip:
        'Use turmeric in small amounts during cooking to enhance both color and taste.',

    ingredientName: '100% Turmeric',
    ingredientScientific: 'Curcuma longa',
    nutrition: [
        { label: 'Energy', value: '336 Kcal' },
        { label: 'Carbohydrate', value: '72.9 g' },
        { label: 'Protein', value: '8.8 g' },
        { label: 'Fat', value: '1 g' },
    ],
}

export default function TurmericPowderPage() {
    return <ProductPage data={data} />
}