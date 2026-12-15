export type AnimatedPreset =
  | 'aurora'
  | 'ocean'
  | 'fireplace'
  | 'rain'
  | 'nebula'
  | 'bokeh';

export interface SlideshowSlide {
  url: string;
  title: string;
  location: string;
  region: string;
}

export interface ScenicBackground {
  id: string;
  name: string;
  subtitle: string;
  imageUrl: string;
  mediaType?: 'image' | 'gif' | 'video' | 'animated';
  animatedPreset?: AnimatedPreset;
  animatedSlideshow?: boolean;
  objectPosition?: string;
  slideshowUrls?: string[];
  slideshowSlides?: SlideshowSlide[];
  fallbackGradient: string;
  recommendedAccent: string;
}

function publicAsset(relativePath: string): string {
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${relativePath.replace(/^\/+/, '')}`;
}

export const SCENIC_BACKGROUNDS: ScenicBackground[] = [
  {
    id: 'world-landmarks-slideshow',
    name: 'World Landmarks Tour',
    subtitle: 'Canada · Europe · Asia animated Ken Burns slideshow',
    imageUrl: publicAsset('src/assets/images/landmark_banff_moraine_1797303434086.jpg'),
    animatedSlideshow: true,
    objectPosition: '50% 50%',
    slideshowSlides: [
      {
        url: publicAsset('src/assets/images/landmark_banff_moraine_1797303434086.jpg'),
        title: 'Moraine Lake & Ten Peaks',
        location: 'Banff National Park, Alberta',
        region: 'Canada',
      },
      {
        url: publicAsset('src/assets/images/landmark_paris_eiffel_1797303436013.jpg'),
        title: 'Eiffel Tower & River Seine',
        location: 'Paris, France',
        region: 'Europe',
      },
      {
        url: publicAsset('src/assets/images/landmark_japan_fuji_1797303437102.jpg'),
        title: 'Mount Fuji & Chureito Pagoda',
        location: 'Fujiyoshida, Japan',
        region: 'Asia',
      },
      {
        url: publicAsset('src/assets/images/landmark_quebec_frontenac_1797303435789.jpg'),
        title: 'Château Frontenac & Old Québec',
        location: 'Québec City, Québec',
        region: 'Canada',
      },
      {
        url: publicAsset('src/assets/images/landmark_rome_colosseum_1797303435735.jpg'),
        title: 'The Colosseum',
        location: 'Rome, Italy',
        region: 'Europe',
      },
      {
        url: publicAsset('src/assets/images/landmark_india_tajmahal_1797303438132.jpg'),
        title: 'Taj Mahal & Reflecting Pool',
        location: 'Agra, India',
        region: 'Asia',
      },
    ],
    fallbackGradient: 'linear-gradient(135deg, #0b192c 0%, #172a45 55%, #1e293b 100%)',
    recommendedAccent: '#38BDF8',
  },
  {
    id: 'animated-aurora',
    name: 'Northern Lights Aurora',
    subtitle: 'Flowing emerald & violet aurora ribbons over alpine peaks',
    imageUrl: '',
    mediaType: 'animated',
    animatedPreset: 'aurora',
    fallbackGradient: 'linear-gradient(135deg, #040917 0%, #0d2b36 55%, #1d183b 100%)',
    recommendedAccent: '#34D399',
  },
  {
    id: 'animated-ocean',
    name: 'Calm Ocean Waves',
    subtitle: 'Gently rolling twilight sea swells & moonlight shimmer',
    imageUrl: '',
    mediaType: 'animated',
    animatedPreset: 'ocean',
    fallbackGradient: 'linear-gradient(135deg, #061326 0%, #0e3554 60%, #154e73 100%)',
    recommendedAccent: '#38BDF8',
  },
  {
    id: 'animated-fireplace',
    name: 'Cozy Hearth & Embers',
    subtitle: 'Warm hearth glow with slowly rising ember sparks',
    imageUrl: '',
    mediaType: 'animated',
    animatedPreset: 'fireplace',
    fallbackGradient: 'linear-gradient(135deg, #160905 0%, #3a170a 60%, #5c240d 100%)',
    recommendedAccent: '#FBBF24',
  },
  {
    id: 'animated-rain',
    name: 'Midnight Rain & Bokeh',
    subtitle: 'Soft twilight city bokeh behind gentle falling rain',
    imageUrl: '',
    mediaType: 'animated',
    animatedPreset: 'rain',
    fallbackGradient: 'linear-gradient(135deg, #09101d 0%, #162235 60%, #1d2c3f 100%)',
    recommendedAccent: '#7DD3FC',
  },
  {
    id: 'animated-nebula',
    name: 'Deep Space Nebula',
    subtitle: 'Drifting cosmic stardust & twinkling starfield',
    imageUrl: '',
    mediaType: 'animated',
    animatedPreset: 'nebula',
    fallbackGradient: 'linear-gradient(135deg, #060512 0%, #19123a 55%, #2b1442 100%)',
    recommendedAccent: '#C4B5FD',
  },
  {
    id: 'animated-bokeh',
    name: 'Golden Sunbeam Drift',
    subtitle: 'Warm floating light orbs for quiet study & reading time',
    imageUrl: '',
    mediaType: 'animated',
    animatedPreset: 'bokeh',
    fallbackGradient: 'linear-gradient(135deg, #171009 0%, #332212 60%, #4a3118 100%)',
    recommendedAccent: '#FCD34D',
  },
  {
    id: 'taylor-swift-eras-slideshow',
    name: 'Taylor Swift · Midnights & Eras Tour',
    subtitle: 'Dynamic 3-photo Eras Tour slideshow (paired background)',
    imageUrl: publicAsset('assets/aistudio/tswift_slideshow1rfx_59ea6e33.jpg'),
    objectPosition: '50% 25%',
    slideshowUrls: [
      publicAsset('assets/aistudio/tswift_slideshow1rfx_59ea6e33.jpg'),
      publicAsset('assets/aistudio/tswift_slideshow2rfx_99f1f4aa.jpg'),
      publicAsset('assets/aistudio/tswift_slideshow3rfx_4117695f.jpg'),
    ],
    fallbackGradient: 'linear-gradient(135deg, #161030 0%, #37255c 100%)',
    recommendedAccent: '#E8B4C8',
  },
  {
    id: 'christmas-market',
    name: 'Christmas Market',
    subtitle: 'Twilight stalls, warm string lights & snowfall',
    imageUrl: publicAsset('src/assets/images/bg_christmas_market_1797299068458.jpg'),
    fallbackGradient: 'linear-gradient(135deg, #0c1f3a 0%, #2b1d12 100%)',
    recommendedAccent: '#F3C669',
  },
  {
    id: 'taylor-swift-lavender',
    name: 'Midnight Lavender Sparkle',
    subtitle: 'Iridescent twilight clouds, rose-gold bokeh & prism rays',
    imageUrl: publicAsset('src/assets/images/bg_taylor_swift_1797299248442.jpg'),
    fallbackGradient: 'linear-gradient(135deg, #161030 0%, #37255c 100%)',
    recommendedAccent: '#E8B4C8',
  },
  {
    id: 'starry-sky',
    name: 'Starry Night Sky',
    subtitle: 'Midnight lavender sky over mountain peaks',
    imageUrl: publicAsset('src/assets/images/bg_starry_sky_1797299069159.jpg'),
    fallbackGradient: 'linear-gradient(135deg, #0d0b21 0%, #241d46 100%)',
    recommendedAccent: '#E8B4C8',
  },
  {
    id: 'mountain-lake',
    name: 'Rocky Mountain Lake',
    subtitle: 'Calm alpine sunrise & misty pine reflection',
    imageUrl: publicAsset('src/assets/images/bg_mountain_lake_1797299068181.jpg'),
    fallbackGradient: 'linear-gradient(135deg, #102a2e 0%, #273e47 100%)',
    recommendedAccent: '#7DD3FC',
  },
  {
    id: 'cozy-library',
    name: 'Sunlit Study Hall',
    subtitle: 'Warm oak bookshelves & morning window light',
    imageUrl: publicAsset('src/assets/images/bg_cozy_library_1797299069463.jpg'),
    fallbackGradient: 'linear-gradient(135deg, #2b1e16 0%, #423022 100%)',
    recommendedAccent: '#FBBF24',
  },
  {
    id: 'rainy-cafe',
    name: 'Rainy Study Window',
    subtitle: 'Warm lamp glow & gentle raindrops on glass',
    imageUrl: publicAsset('src/assets/images/bg_rainy_cafe_1797299070302.jpg'),
    fallbackGradient: 'linear-gradient(135deg, #1c2224 0%, #2e251b 100%)',
    recommendedAccent: '#F59E0B',
  },
  {
    id: 'autumn-park',
    name: 'Autumn Maple Path',
    subtitle: 'Golden maple canopy & afternoon sunlight',
    imageUrl: publicAsset('src/assets/images/bg_autumn_park_1797299070925.jpg'),
    fallbackGradient: 'linear-gradient(135deg, #2b190d 0%, #4f2c12 100%)',
    recommendedAccent: '#FB923C',
  },
];

export type BackgroundMode = 'auto' | 'cycle' | 'none' | string;

export function findBackgroundById(id: string): ScenicBackground | null {
  return SCENIC_BACKGROUNDS.find((bg) => bg.id === id) ?? null;
}

/**
 * Maps each Smartboard theme to a matching scenic background when BackgroundMode is 'auto'.
 */
export function matchBackgroundForTheme(themeId: string): ScenicBackground | null {
  switch (themeId) {
    case 'winter-holidays':
    case 'new-year':
      return findBackgroundById('christmas-market');
    case 'taylor-swift':
      return findBackgroundById('taylor-swift-eras-slideshow');
    case 'midnight-slate':
    case 'halloween':
      return findBackgroundById('starry-sky');
    case 'winter-frost':
    case 'summer-sun':
    case 'spring-earth':
    case 'st-patricks':
      return findBackgroundById('mountain-lake');
    case 'back-to-school':
    case 'thanksgiving':
    case 'truth-reconciliation':
      return findBackgroundById('autumn-park');
    case 'warm-sandstone':
    case 'chalkboard':
      return findBackgroundById('cozy-library');
    case 'valentines':
    case 'remembrance':
    case 'daylight-paper':
      return findBackgroundById('rainy-cafe');
    default:
      return findBackgroundById('christmas-market');
  }
}
