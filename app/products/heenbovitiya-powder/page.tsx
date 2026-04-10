import ProductPage, { type ProductData } from '../_components/ProductPage'

const data: ProductData = {
    name: 'Heenbovitiya',
    nameSuffix: 'Powder',
    tagline:
        'A rare Ayurvedic herb from the highlands of Sri Lanka — naturally grown, hygienically processed, and finely ground to preserve its traditional medicinal properties.',
    badges: ['100% Herbal', 'Ayurvedic', 'No Additives', 'Naturally Grown'],
    image: '/assets/images/products/heenbovitiya.png',

    descHeading: 'A Treasured Herb from',
    descHeadingHighlight: "Sri Lanka's Natural Highlands",
    descParagraphs: [
        'Heenbovitiya (Osbeckia octandra) is a well-known medicinal herb in Sri Lanka, traditionally used in Ayurvedic and indigenous treatments for its natural healing properties. Grown in clean, natural environments, this herb is valued for supporting overall wellness, especially liver health.',
        'We proudly introduce Nestraa Heenbovitiya Powder, made from carefully selected, naturally grown leaves that are hygienically dried and finely ground to preserve their medicinal properties, freshness, and purity — bringing you trusted herbal quality in every pack.',
    ],
    whyUs: [
        '100% natural herbal product',
        'Carefully selected and hygienically processed',
        'Preserves natural medicinal properties',
        'No additives or preservatives',
    ],

    sriLankanUses: [
        'Use in herbal drinks (kola kenda / herbal porridge)',
        'Mix with warm water as a natural daily drink',
        'Use as part of traditional remedies for liver wellness',
        'Add to Ayurvedic preparations',
        'Combine with other herbal powders for wellness blends',
    ],
    commonUses: [
        'Mix with warm water or herbal tea',
        'Combine with other herbal powders',
        'Use as a natural wellness supplement',
        'Add to detox and cleanse routines',
        'Use as directed by an Ayurvedic practitioner',
    ],
    healthUses: [
        'Traditionally known to support liver health',
        'Used in Ayurvedic practice for overall wellness',
    ],
    proTip:
        'Use in moderate quantities as part of a balanced herbal routine. This is a traditional herbal product — use based on personal needs or professional advice.',

    ingredientName: '100% Heenbovitiya Leaves',
    ingredientScientific: 'Osbeckia octandra',
    nutrition: [
        { label: 'Energy', value: '380 Kcal' },
        { label: 'Carbohydrate', value: '73 g' },
        { label: 'Protein', value: '16 g' },
        { label: 'Fat', value: '2.2 g' },
    ],
}

export default function HeenbovitiyaPowderPage() {
    return <ProductPage data={data} />
}