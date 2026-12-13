export type ProductCategory = 'Spices' | 'Food' | 'Herbal'

export type ProductVariant = { size: string; price: number; inStock: boolean }

// Matches what convex/products.ts returns to the website. The list below is only a
// fallback shown for a moment while products load from Convex.
export type Product = {
  _id?: string
  slug: string
  name: string
  category: ProductCategory
  image: string
  heroTitle: string
  shortDescription: string
  tags: string[]
  descriptionTitle: string
  description: string[]
  usage: string[]
  ingredients: string[]
  storage: string[]
  nutrition: string[]
  proTip: string[]
  gallery: string[]
  cookingVideos: string[]
  recipes: string[]
  price?: number
  isPremium?: boolean
  discountActive?: boolean
  discountLabel?: string
  sizeType?: 'solid' | 'liquid'
  sizes?: string[]
  variants?: ProductVariant[]
  inShop?: boolean
  isPublished?: boolean
  sortOrder?: number
}

export const initialProducts: Product[] = [
  {
    slug: 'chilli-powder',
    name: 'Chilli Powder',
    category: 'Spices',
    image: '/assets/images/products/chili.webp',
    heroTitle: 'Chilli Powder',
    shortDescription: 'Rich red colour, strong aroma, and bold spicy flavour for authentic Sri Lankan cooking.',
    tags: ['Hot', 'Natural', 'Premium'],
    descriptionTitle: 'Bold Heat for Authentic Sri Lankan Taste',
    description: [
      'Nestraa Chilli Powder is produced from carefully selected red chillies.',
      'It brings strong heat, vibrant colour, and natural aroma to curries, sambols, and marinades.',
    ],
    usage: ['Use in curries, sambols, sauces, and fried dishes.'],
    ingredients: ['100% Ground Red Chillies'],
    storage: ['Keep in a cool, dry place.', 'Close pack tightly after use.'],
    nutrition: ['Energy', 'Carbohydrate', 'Protein', 'Fat'],
    proTip: ['Start with a small pinch and adjust heat gradually.', 'Store in a sealed jar to preserve colour and aroma.'],
    gallery: ['/assets/images/products/chili.webp', '/assets/images/products/chili.webp', '/assets/images/products/chili.webp'],
    cookingVideos: ['https://www.youtube.com/watch?v=EXAMPLE1'],
    recipes: ['Chilli powder is ideal for sambols, curries, and marinades.', 'Combine with coconut milk for a creamy heat layer.'],
  },
  {
    slug: 'turmeric-powder',
    name: 'Turmeric Powder',
    category: 'Spices',
    image: '/assets/images/products/turmeric.webp',
    heroTitle: 'Turmeric Powder',
    shortDescription: 'Bright golden turmeric crafted for rich traditional recipes and everyday cooking.',
    tags: ['Golden', 'Natural', 'Pure'],
    descriptionTitle: 'Golden Flavour from Sri Lankan Harvests',
    description: [
      'Our turmeric powder is carefully prepared to retain its vibrant colour and earthy aroma.',
      'It is a staple for curries, rice dishes, and wellness blends.',
    ],
    usage: ['Mix into curries and rice dishes.', 'Use in wellness tonics and spice blends.'],
    ingredients: ['100% Sri Lankan Turmeric Powder'],
    storage: ['Store in a sealed jar away from moisture.', 'Keep out of direct sunlight.'],
    nutrition: ['Energy', 'Carbohydrate', 'Protein', 'Fat'],
    proTip: ['Use with milk-based curries for a brighter colour.', 'Combine with black pepper for better absorption.'],
    gallery: ['/assets/images/products/turmeric.webp', '/assets/images/products/turmeric.webp', '/assets/images/products/turmeric.webp'],
    cookingVideos: ['https://www.youtube.com/watch?v=EXAMPLE2'],
    recipes: ['Golden turmeric is perfect in dhal, rice, and vegetable curries.', 'Blend turmeric into warm milk for a soothing drink.'],
  },
  {
    slug: 'ginger-powder',
    name: 'Ginger Powder',
    category: 'Spices',
    image: '/assets/images/products/ginger.webp',
    heroTitle: 'Ginger Powder',
    shortDescription: 'Warm, pungent, and packed with natural goodness — made from premium Sri Lankan ginger roots.',
    tags: ['Natural', 'Aromatic', 'Strong Aroma'],
    descriptionTitle: 'Pure Warmth from Sri Lanka’s Rich Soils',
    description: [
      'Sri Lanka is known for producing high-quality ginger cultivated in fertile soils and ideal climatic conditions.',
      'Nestraa Ginger Powder is made from carefully selected ginger roots, hygienically dried and finely ground to preserve its natural aroma, taste, and quality.',
    ],
    usage: ['Mix ½ teaspoon with warm water or tea.', 'Use in curries, soups, stir-fries, and marinades.', 'Add sugar or honey as preferred.'],
    ingredients: ['100% Sri Lankan Ginger Powder'],
    storage: ['Store in a cool, dry place away from sunlight.', 'Always close the pack tightly after use.'],
    nutrition: ['Energy', 'Carbohydrate', 'Protein', 'Fat'],
    proTip: ['Add to tea for a warming boost.', 'Use ginger powder in doughs and spice blends for depth.'],
    gallery: ['/assets/images/products/ginger.webp', '/assets/images/products/ginger.webp', '/assets/images/products/ginger.webp'],
    cookingVideos: ['https://www.youtube.com/watch?v=EXAMPLE3'],
    recipes: ['Use ginger powder in karahi, stews, and ginger tea.', 'Add a pinch to sweet treats like cookies or cakes for warm spice.'],
  },
  {
    slug: 'pepper-powder',
    name: 'Pepper Powder',
    category: 'Spices',
    image: '/assets/images/products/pepper.webp',
    heroTitle: 'Pepper Powder',
    shortDescription: 'Bold and aromatic pepper powder for seasoning, curries, and everyday meals.',
    tags: ['Aromatic', 'Bold', 'Premium'],
    descriptionTitle: 'Full Aroma and Deep Heat',
    description: [
      'This pepper powder is made for cooks who want rich flavour and a strong finish in every dish.',
      'It is fine, fragrant, and ideal for curries, soups, and marinades.',
    ],
    usage: ['Sprinkle into soups and curries.', 'Use as a finishing spice for meals.'],
    ingredients: ['100% Black Pepper Powder'],
    storage: ['Keep sealed in a dry place.', 'Avoid damp storage conditions.'],
    nutrition: ['Energy', 'Carbohydrate', 'Protein', 'Fat'],
    proTip: ['Grind fresh if possible.', 'Use a small pinch to boost flavour without overpowering.'],
    gallery: ['/assets/images/products/pepper.webp', '/assets/images/products/pepper.webp', '/assets/images/products/pepper.webp'],
    cookingVideos: [],
    recipes: ['Season soups, rice, and stews with pepper powder.', 'Combine with cinnamon in marinades for a warm spice profile.'],
  },
  {
    slug: 'whole-black-pepper',
    name: 'Whole Black Pepper',
    category: 'Spices',
    image: '/products/whole-pepper.png',
    heroTitle: 'Whole Black Pepper',
    shortDescription: 'Premium whole peppercorns for a richer flavour and a more traditional cooking experience.',
    tags: ['Whole', 'Premium', 'Aromatic'],
    descriptionTitle: 'Classic Pepper for Serious Flavour',
    description: [
      'Whole peppercorns preserve their fragrance until the moment they are ground.',
      'They are ideal for those who value freshness and robust flavour.',
    ],
    usage: ['Crush and use in curries or rice.', 'Add to spice blends for extra depth.'],
    ingredients: ['100% Whole Black Pepper'],
    storage: ['Store in a sealed container.', 'Keep away from high humidity.'],
    nutrition: ['Energy', 'Carbohydrate', 'Protein', 'Fat'],
    proTip: ['Grind whole pepper just before use for best aroma.', 'Use peppercorns in pickles and brines.'],
    gallery: ['/products/whole-pepper.png', '/products/whole-pepper.png', '/products/whole-pepper.png'],
    cookingVideos: [],
    recipes: ['Toast whole peppercorns before grinding for a deeper flavour.', 'Use crushed peppercorns in rubs and sauces.'],
  },
  {
    slug: 'cinnamon-powder',
    name: 'Cinnamon Powder',
    category: 'Spices',
    image: '/assets/images/products/cinnamon.webp',
    heroTitle: 'Cinnamon Powder',
    shortDescription: 'Sweet, fragrant Ceylon cinnamon powder for baking, beverages, and desserts.',
    tags: ['Ceylon', 'Sweet Aroma', 'Premium'],
    descriptionTitle: 'Aromatic Ceylon Cinnamon for Everyday Luxury',
    description: [
      'Our cinnamon powder is prepared from hand-selected Ceylon cinnamon bark.',
      'Its gentle sweetness makes it perfect for both savoury and sweet recipes.',
    ],
    usage: ['Use in baking and desserts.', 'Add to tea, porridge, and spice mixes.'],
    ingredients: ['100% Ceylon Cinnamon Powder'],
    storage: ['Store airtight and away from sunlight.'],
    nutrition: ['Energy', 'Carbohydrate', 'Protein', 'Fat'],
    proTip: ['Add a pinch to coffee or smoothies for warmth.', 'Use cinnamon powder in pancake batter for extra aroma.'],
    gallery: ['/assets/images/products/cinnamon.webp', '/assets/images/products/cinnamon.webp', '/assets/images/products/cinnamon.webp'],
    cookingVideos: ['https://www.youtube.com/watch?v=EXAMPLE4'],
    recipes: ['Sprinkle cinnamon powder on oatmeal and desserts.', 'Use in spiced rice, kheer, or chai.'],
  },
  {
    slug: 'cinnamon-sticks',
    name: 'Cinnamon Sticks',
    category: 'Spices',
    image: '/products/cinnamon-sticks.png',
    heroTitle: 'Cinnamon Sticks',
    shortDescription: 'Naturally fragrant Ceylon cinnamon sticks that add warmth to drinks and dishes.',
    tags: ['Ceylon', 'Sticks', 'Aromatic'],
    descriptionTitle: 'Classic Cinnamon Sticks for Rich Flavour',
    description: [
      'These cinnamon sticks are selected for their aroma and strength.',
      'They are ideal for brewing, slow cooking, and spice blends.',
    ],
    usage: ['Steep in tea and beverages.', 'Use in rice, curries, and desserts.'],
    ingredients: ['100% Ceylon Cinnamon Sticks'],
    storage: ['Keep dry and sealed for best aroma.'],
    nutrition: ['Energy', 'Carbohydrate', 'Protein', 'Fat'],
    proTip: ['Use cinnamon sticks to infuse rice and slow-cooked dishes.', 'Store sticks in a sealed jar to keep them fresh.'],
    gallery: ['/products/cinnamon-sticks.png', '/products/cinnamon-sticks.png', '/products/cinnamon-sticks.png'],
    cookingVideos: [],
    recipes: ['Use cinnamon sticks in fragrant rice dishes and mulled drinks.', 'Infuse milk with a stick for warm desserts.'],
  },
  {
    slug: 'roasted-curry-powder',
    name: 'Roasted Curry Powder',
    category: 'Food',
    image: '/assets/images/products/roasted-curry.webp',
    heroTitle: 'Roasted Curry Powder',
    shortDescription: 'A traditional roasted spice blend with deep colour and authentic Sri Lankan character.',
    tags: ['Traditional', 'Roasted', 'Village Recipe'],
    descriptionTitle: 'Village Recipe with Deep, Rich Flavour',
    description: [
      'This blend is inspired by classic Haldummulla recipes.',
      'It delivers rich taste and a distinctive roasted finish to everyday meals.',
    ],
    usage: ['Use for curries and rice dishes.', 'Mix into sambols and marinades.'],
    ingredients: ['Roasted chili, turmeric, curry leaves, and spices'],
    storage: ['Keep sealed and stored away from humidity.'],
    nutrition: ['Energy', 'Carbohydrate', 'Protein', 'Fat'],
    proTip: ['Add a spoonful to coconut milk for richer gravy.', 'Use with roasted vegetables for deeper flavour.'],
    gallery: ['/assets/images/products/roasted-curry.webp', '/assets/images/products/roasted-curry.webp', '/assets/images/products/roasted-curry.webp'],
    cookingVideos: ['https://www.youtube.com/watch?v=EXAMPLE5'],
    recipes: ['Use roasted curry powder in meat and vegetable curries.', 'Mix with coconut yoghurt for a quick marinade.'],
  },
  {
    slug: 'heen-bovitiya-powder',
    name: 'Heen Bovitiya Powder',
    category: 'Herbal',
    image: '/assets/images/products/heenbovitiya.webp',
    heroTitle: 'Heen Bovitiya Powder',
    shortDescription: 'A traditional herbal powder rooted in Sri Lankan wellness traditions and natural ingredients.',
    tags: ['Herbal', 'Traditional', 'Wellness'],
    descriptionTitle: 'Herbal Goodness from Sri Lankan Traditions',
    description: [
      'Heen Bovitiya Powder is made using time-honoured herbal preparation methods.',
      'It reflects the natural richness of traditional Sri Lankan wellness ingredients.',
    ],
    usage: ['Use as directed for wellness support.', 'Store safely and use consistently.'],
    ingredients: ['100% Traditional Herbal Ingredients'],
    storage: ['Store in a cool, dry place.'],
    nutrition: ['Energy', 'Carbohydrate', 'Protein', 'Fat'],
    proTip: ['Use the powder in warm water or milk for better absorption.', 'Keep the pack sealed to preserve its herbal potency.'],
    gallery: ['/assets/images/products/heenbovitiya.webp', '/assets/images/products/heenbovitiya.webp', '/assets/images/products/heenbovitiya.webp'],
    cookingVideos: [],
    recipes: ['Mix with warm milk or water for a herbal drink.', 'Use as part of a daily wellness routine.'],
  },
]
