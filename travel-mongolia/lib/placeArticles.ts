import type { PlaceArticleConfig } from '@/components/places/PlaceArticle';

// «Үзэх, хийх зүйлс» доторх газрын нийтлэлийн тохиргоо: монгол (app/(site)/(sec-things)/...) болон орчуулгын
// (app/(i18n)/[lang]/(sec-things)/...) хуудас хоёулаа ашиглана.

// Музей, театр, соёлын төвийн нийтлэл (Contentful `place`, TIC cate17)
export const MUSEUM_ARTICLE: PlaceArticleConfig = {
  base: '/things-to-do/museums',
  listLabel: 'Музей, театр',
  listKey: 'place.museumsList',
  categories: ['museum', 'theatre', 'culture-center'],
  schemaType: 'TouristAttraction',
};

// Рашаан сувиллын нийтлэл (Contentful `place`, TIC cate8). Жагсаалт: /things-to-do/wellness#sanatorium
export const WELLNESS_ARTICLE: PlaceArticleConfig = {
  base: '/things-to-do/wellness',
  listLabel: 'Амралт, рашаан сувилал',
  listKey: 'place.wellnessList',
  categories: ['sanatorium'],
  schemaType: 'HealthAndBeautyBusiness',
};
