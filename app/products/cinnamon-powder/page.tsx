import ProductPage, { type ProductData } from '../_components/ProductPage'

const data: ProductData = {
    name: 'Cinnamon',
    tagline:
        'Delicate aroma, mild sweetness, and superior quality — made from true Ceylon cinnamon, the finest in the world, grown and harvested in Sri Lanka.',
    badges: ['100% Natural', 'True Ceylon', 'No Additives', 'Export Quality'],
    image: '/assets/images/products/cinnamon.png',

    descHeading: "The World's Finest",
    descHeadingHighlight: 'True Cinnamon',
    descParagraphs: [
        'Sri Lanka is world-renowned for producing the finest Ceylon Cinnamon, also known as "True Cinnamon." Grown in carefully maintained plantations and harvested using traditional methods, Sri Lankan cinnamon is valued for its delicate aroma, mild sweetness, and superior quality.',
        'We proudly introduce Nestraa Cinnamon Powder, made from carefully selected, high-grade Ceylon cinnamon, finely ground to preserve its natural fragrance and flavor — bringing you pure, authentic quality in every pack.',
    ],
    whyUs: [
        '100% pure and natural',
        'Made from premium Ceylon cinnamon',
        'Rich aroma and mild sweet flavor',
        'No additives or preservatives',
    ],

    sriLankanUses: [
        'Add to milk rice and traditional sweets for natural sweetness',
        'Use in kiri hodi and curries for enhanced aroma',
        'Add to tea and herbal drinks for flavor and warmth',
        'Mix into desserts and bakery items',
        'Use in spice blends and traditional recipes',
    ],
    commonUses: [
        'Sprinkle on cakes, pastries, and desserts',
        'Add to coffee, tea, and hot chocolate',
        'Use in oatmeal, cereals, and smoothies',
        'Add to baked goods (cookies, muffins, bread)',
        'Season roasted fruits and sweet dishes',
    ],
    healthUses: [
        'Add a pinch to warm water or herbal tea',
        'Combine with honey for natural wellness drinks',
    ],
    proTip:
        'Add cinnamon during cooking or at the final stage to retain its natural aroma and sweetness.',

    ingredientName: '100% Cinnamon',
    ingredientScientific: 'Cinnamomum verum',
    nutrition: [
        { label: 'Energy', value: '247 Kcal' },
        { label: 'Carbohydrate', value: '53 g' },
        { label: 'Protein', value: '4 g' },
        { label: 'Fat', value: '1.2 g' },
    ],
}

export default function CinnamonPowderPage() {
    return <ProductPage data={data} />
}