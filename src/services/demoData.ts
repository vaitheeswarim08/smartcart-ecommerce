import accessoriesImg from '../assets/images/prod_accessories_fashion_1798780601125.jpg';
import electronicsImg from '../assets/images/prod_electronics_audio_1798780600094.jpg';
import appliancesImg from '../assets/images/prod_home_appliance_1798780601240.jpg';
import laptopImg from '../assets/images/prod_laptop_studio_1798780599903.jpg';
import smartphoneImg from '../assets/images/prod_smartphone_studio_1798780599433.jpg';
import type { AppMeta, Category, ComparisonResponse, Product, Review } from '../types';

const now = new Date('2026-12-01T10:00:00.000Z').toISOString();
const daysAgo = (d: number) =>
  new Date(new Date('2026-12-28T10:00:00.000Z').getTime() - d * 86400000).toISOString();

const IMG = {
  smartphones: smartphoneImg,
  laptops: laptopImg,
  electronics: electronicsImg,
  appliances: appliancesImg,
  accessories: accessoriesImg,
};

const staticCategories: Category[] = [
  {
    id: 'cat-smartphones',
    name: 'Smartphones',
    slug: 'smartphones',
    description: 'Flagship and value handsets compared by display, camera optics, chipset, and battery life.',
    image: IMG.smartphones,
    createdAt: now,
  },
  {
    id: 'cat-laptops',
    name: 'Laptops',
    slug: 'laptops',
    description: 'Ultrabooks, creator workstations, and everyday machines indexed by thermals, memory, and screen.',
    image: IMG.laptops,
    createdAt: now,
  },
  {
    id: 'cat-electronics',
    name: 'Electronics',
    slug: 'electronics',
    description: 'Noise-cancelling headphones, reference speakers, monitors, and daily audio hardware.',
    image: IMG.electronics,
    createdAt: now,
  },
  {
    id: 'cat-accessories',
    name: 'Accessories',
    slug: 'accessories',
    description: 'Wireless earbuds, precision chargers, hubs, and desk peripherals built for daily carry.',
    image: IMG.accessories,
    createdAt: now,
  },
  {
    id: 'cat-home-appliances',
    name: 'Home Appliances',
    slug: 'home-appliances',
    description: 'Espresso brewers, air purifiers, and quiet countertop appliances evaluated on wattage and durability.',
    image: IMG.appliances,
    createdAt: now,
  },
  {
    id: 'cat-fashion',
    name: 'Fashion',
    slug: 'fashion',
    description: 'Minimalist timepieces, structured leather bags, and tailored travel essentials.',
    image: IMG.accessories,
    createdAt: now,
  },
];

const staticProducts: Product[] = [
  {
    id: 'prod-titan-x15',
    name: 'Aurelia Titan X15 Pro',
    slug: 'aurelia-titan-x15-pro',
    brand: 'Aurelia',
    category: 'smartphones',
    categoryName: 'Smartphones',
    image: IMG.smartphones,
    price: 999,
    originalPrice: 1099,
    rating: 5,
    reviewCount: 2,
    description:
      'Brushed titanium chassis with a 6.7-inch LTPO OLED panel, stabilized 50MP triple camera array, and full-day endurance tuned for photography and productivity.',
    features: [
      'Grade 5 brushed titanium frame',
      'Adaptive 1–120Hz OLED display',
      'Triple 50MP optical zoom camera system',
      'IP68 dust and water resistance',
      '65W wired & 25W magnetic wireless charging',
    ],
    specifications: {
      Display: '6.7" LTPO OLED, 120Hz, 2600 nits',
      Processor: 'Aurelia Core S4 (3nm)',
      RAM: '12 GB LPDDR5X',
      Storage: '256 GB NVMe',
      Battery: '5100 mAh',
      Camera: '50MP Main + 48MP Ultrawide + 50MP 5x Tele',
      Weight: '198 g',
      Connectivity: '5G, Wi-Fi 7, Bluetooth 5.4, USB-C 3.2',
    },
    warranty: '2 years manufacturer hardware warranty',
    availability: 'in_stock',
    isTrending: true,
    isSampleData: true,
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
  },
  {
    id: 'prod-kestrel-9',
    name: 'Kestrel One 9',
    slug: 'kestrel-one-9',
    brand: 'Kestrel',
    category: 'smartphones',
    categoryName: 'Smartphones',
    image: IMG.smartphones,
    price: 749,
    originalPrice: 799,
    rating: 5,
    reviewCount: 1,
    description:
      'Clean software experience, color-accurate compact 6.3-inch OLED display, and reliable two-day battery tuning without unnecessary bulk.',
    features: [
      'Compact one-handed 6.3-inch form factor',
      '7 years of OS & security updates',
      'Natural-tone HDR computational photography',
      'Stereo speakers with spatial balance',
    ],
    specifications: {
      Display: '6.3" OLED, 120Hz, 2100 nits',
      Processor: 'Kestrel Tensor K4',
      RAM: '12 GB LPDDR5X',
      Storage: '128 GB UFS 4.0',
      Battery: '4850 mAh',
      Camera: '50MP Main + 12MP Ultrawide',
      Weight: '181 g',
      Connectivity: '5G, Wi-Fi 6E, Bluetooth 5.3, USB-C 3.2',
    },
    warranty: '1 year limited warranty',
    availability: 'in_stock',
    isTrending: true,
    isSampleData: true,
    createdAt: daysAgo(9),
    updatedAt: daysAgo(9),
  },
  {
    id: 'prod-verve-a7',
    name: 'Verve Pulse A7',
    slug: 'verve-pulse-a7',
    brand: 'Verve',
    category: 'smartphones',
    categoryName: 'Smartphones',
    image: IMG.smartphones,
    price: 499,
    originalPrice: null,
    rating: 4,
    reviewCount: 1,
    description:
      'Value-focused 5G smartphone featuring an unusually bright AMOLED panel, large 5500 mAh battery, and fast 80W top-ups.',
    features: [
      'Large 5500 mAh high-density battery',
      '80W fast wired charger included',
      '120Hz flat AMOLED display with slim bezels',
      'Dual-SIM + eSIM flexibility',
    ],
    specifications: {
      Display: '6.6" AMOLED, 120Hz, 1800 nits',
      Processor: 'Snapdragon 7s Gen 3',
      RAM: '8 GB LPDDR5',
      Storage: '256 GB UFS 3.1',
      Battery: '5500 mAh',
      Camera: '50MP OIS Main + 8MP Ultrawide',
      Weight: '192 g',
      Connectivity: '5G, Wi-Fi 6, Bluetooth 5.3, USB-C 2.0',
    },
    warranty: '1 year standard warranty',
    availability: 'limited',
    isTrending: false,
    isSampleData: true,
    createdAt: daysAgo(15),
    updatedAt: daysAgo(15),
  },
  {
    id: 'prod-solis-air-14',
    name: 'Solis Book Air 14',
    slug: 'solis-book-air-14',
    brand: 'Solis',
    category: 'laptops',
    categoryName: 'Laptops',
    image: IMG.laptops,
    price: 1299,
    originalPrice: 1399,
    rating: 5,
    reviewCount: 2,
    description:
      'Fanless machined aluminum ultrabook delivering silent operation, 17-hour real-world battery endurance, and a calibrated 2.8K matte IPS display.',
    features: [
      'Silent fanless thermal architecture',
      'Machined unibody recycled aluminum',
      '17-hour video and productivity battery life',
      'Backlit low-travel scissor keyboard',
    ],
    specifications: {
      Display: '14.0" IPS, 2880x1800, 90Hz, 500 nits',
      Processor: 'Solis M3 10-Core',
      RAM: '16 GB Unified',
      Storage: '512 GB PCIe 4.0 SSD',
      Battery: '66 Wh (Up to 17 hrs)',
      Weight: '1.22 kg',
      Ports: '2x Thunderbolt 4, MagCharge, 3.5mm Audio',
      Connectivity: 'Wi-Fi 7, Bluetooth 5.4',
    },
    warranty: '2 years carry-in warranty',
    availability: 'in_stock',
    isTrending: true,
    isSampleData: true,
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
  },
  {
    id: 'prod-meridian-pro-16',
    name: 'Meridian Studio 16',
    slug: 'meridian-studio-16',
    brand: 'Meridian',
    category: 'laptops',
    categoryName: 'Laptops',
    image: IMG.laptops,
    price: 1899,
    originalPrice: 2049,
    rating: 5,
    reviewCount: 1,
    description:
      'Creator-grade 16-inch workstation pairing a mini-LED reference screen with generous 32 GB memory and vapor-chamber cooling.',
    features: [
      '100% DCI-P3 factory-calibrated Mini-LED screen',
      'Dual-fan vapor chamber sustained boost',
      'Full-size SD Express card reader',
      'Six-speaker studio tuning array',
    ],
    specifications: {
      Display: '16.0" Mini-LED, 3456x2160, 120Hz, 1000 nits',
      Processor: 'Intel Core Ultra 9 285H',
      RAM: '32 GB LPDDR5X',
      Storage: '1 TB PCIe 4.0 SSD',
      Battery: '96 Wh (Up to 13 hrs)',
      Weight: '1.88 kg',
      Ports: '3x Thunderbolt 4, HDMI 2.1, SD Express, 3.5mm',
      Connectivity: 'Wi-Fi 7, Bluetooth 5.4',
    },
    warranty: '2 years on-site hardware warranty',
    availability: 'in_stock',
    isTrending: true,
    isSampleData: true,
    createdAt: daysAgo(5),
    updatedAt: daysAgo(5),
  },
  {
    id: 'prod-nord-lite-13',
    name: 'Nord Slate 13',
    slug: 'nord-slate-13',
    brand: 'Nord',
    category: 'laptops',
    categoryName: 'Laptops',
    image: IMG.laptops,
    price: 899,
    originalPrice: null,
    rating: 4,
    reviewCount: 1,
    description:
      'Dependable student and commuter notebook combining an easy-to-service chassis, crisp 16:10 display, and all-day USB-C charging.',
    features: [
      'User-upgradeable SSD and battery module',
      '16:10 anti-glare productivity display',
      'Spill-resistant keyboard deck',
      '1080p webcam with physical privacy shutter',
    ],
    specifications: {
      Display: '13.3" IPS, 1920x1200, 60Hz, 400 nits',
      Processor: 'AMD Ryzen 7 8840U',
      RAM: '16 GB DDR5',
      Storage: '512 GB NVMe SSD',
      Battery: '58 Wh (Up to 12 hrs)',
      Weight: '1.18 kg',
      Ports: '2x USB-C 4.0, 1x USB-A, HDMI 2.0, 3.5mm',
      Connectivity: 'Wi-Fi 6E, Bluetooth 5.3',
    },
    warranty: '1 year standard warranty',
    availability: 'limited',
    isTrending: false,
    isSampleData: true,
    createdAt: daysAgo(12),
    updatedAt: daysAgo(12),
  },
  {
    id: 'prod-acoustix-h400',
    name: 'Acoustix QuietCore H400',
    slug: 'acoustix-quietcore-h400',
    brand: 'Acoustix',
    category: 'electronics',
    categoryName: 'Electronics',
    image: IMG.electronics,
    price: 349,
    originalPrice: 399,
    rating: 5,
    reviewCount: 2,
    description:
      'Reference-grade over-ear active noise-cancelling headphones with plush memory-foam pads, multipoint Bluetooth, and 45-hour endurance.',
    features: [
      'Hybrid 8-microphone adaptive noise cancellation',
      'Custom 40mm carbon-composite drivers',
      'Multipoint pairing across 2 devices',
      'Lossless USB-C wired listening mode',
    ],
    specifications: {
      Driver: '40mm Dynamic Carbon-Composite',
      Battery: '45 hrs (ANC on) / 60 hrs (ANC off)',
      Charging: 'USB-C, 10 min charge = 5 hrs playback',
      Codecs: 'LDAC, AAC, SBC, USB Lossless',
      Weight: '254 g',
      Connectivity: 'Bluetooth 5.4, 3.5mm AUX, USB-C',
    },
    warranty: '2 years limited warranty',
    availability: 'in_stock',
    isTrending: true,
    isSampleData: true,
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
  },
  {
    id: 'prod-monolith-s2',
    name: 'Monolith Cylinder S2 Speaker',
    slug: 'monolith-cylinder-s2-speaker',
    brand: 'Monolith',
    category: 'electronics',
    categoryName: 'Electronics',
    image: IMG.electronics,
    price: 279,
    originalPrice: null,
    rating: 5,
    reviewCount: 1,
    description:
      '360-degree wireless home speaker milled from brushed anodized aluminum with room-adaptive bass calibration and crisp vocal clarity.',
    features: [
      'Machined acoustic aluminum enclosure',
      'Omnidirectional 360-degree soundstage',
      'Stereo pairing support with a second unit',
      'IP65 splash-resistant portable design',
    ],
    specifications: {
      Output: '60W Class-D Bi-Amplified',
      Battery: '18 hrs portable playback',
      Charging: 'USB-C PD 30W',
      Frequency: '42 Hz – 22 kHz',
      Weight: '920 g',
      Connectivity: 'Wi-Fi 6, Bluetooth 5.3, AirPlay 2',
    },
    warranty: '2 years audio hardware warranty',
    availability: 'in_stock',
    isTrending: false,
    isSampleData: true,
    createdAt: daysAgo(7),
    updatedAt: daysAgo(7),
  },
  {
    id: 'prod-forma-studio-27',
    name: 'Forma Reference 27" Monitor',
    slug: 'forma-reference-27-monitor',
    brand: 'Forma',
    category: 'electronics',
    categoryName: 'Electronics',
    image: IMG.electronics,
    price: 629,
    originalPrice: 699,
    rating: 4.7,
    reviewCount: 0,
    description:
      'Ultra-sharp 4K IPS matte monitor engineered for coding, editing, and glare-free workspaces with single-cable 96W laptop charging.',
    features: [
      'Hardware-calibrated Delta E < 1.5 accuracy',
      'Single-cable USB-C video + 96W power delivery',
      'Height, tilt, swivel, and pivot ergonomic stand',
      'Built-in KVM switch for dual hosts',
    ],
    specifications: {
      Display: '27" IPS Matte, 3840x2160, 60Hz',
      Color: '99% sRGB, 98% DCI-P3',
      Brightness: '400 nits typical',
      Ports: 'USB-C (96W PD), HDMI 2.1, DisplayPort 1.4, Hub',
      Weight: '5.8 kg (with stand)',
    },
    warranty: '3 years panel and backlight warranty',
    availability: 'in_stock',
    isTrending: false,
    isSampleData: true,
    createdAt: daysAgo(18),
    updatedAt: daysAgo(18),
  },
  {
    id: 'prod-acoustix-buds-air',
    name: 'Acoustix AirPods Matte Pro',
    slug: 'acoustix-airpods-matte-pro',
    brand: 'Acoustix',
    category: 'accessories',
    categoryName: 'Accessories',
    image: IMG.accessories,
    price: 189,
    originalPrice: 219,
    rating: 5,
    reviewCount: 1,
    description:
      'Pocketable true-wireless earbuds inside a matte soft-touch charging case with wind-resistant call mics and clear transparency mode.',
    features: [
      'Active noise cancellation + natural transparency',
      'Soft-touch matte Qi2 charging case',
      'IPX5 sweat and rain resistance',
      'Low-latency gaming and call audio mode',
    ],
    specifications: {
      Driver: '11mm Dual-Magnet Dynamic',
      Battery: '7.5 hrs earbuds / 32 hrs with case',
      Charging: 'USB-C & Qi2 Wireless',
      Weight: '4.8 g per bud / 44 g case',
      Connectivity: 'Bluetooth 5.4 Multipoint',
    },
    warranty: '1 year limited warranty',
    availability: 'in_stock',
    isTrending: true,
    isSampleData: true,
    createdAt: daysAgo(4),
    updatedAt: daysAgo(4),
  },
  {
    id: 'prod-solis-gan-140',
    name: 'Solis GaN 140W Desk Charger',
    slug: 'solis-gan-140w-desk-charger',
    brand: 'Solis',
    category: 'accessories',
    categoryName: 'Accessories',
    image: IMG.accessories,
    price: 89,
    originalPrice: null,
    rating: 4.7,
    reviewCount: 0,
    description:
      'Compact 4-port Gallium Nitride power adapter capable of charging a studio laptop, tablet, and smartphone simultaneously without overheating.',
    features: [
      'Dynamic power allocation across 4 ports',
      'Foldable travel prongs with anodized trim',
      'Real-time thermal protection sensors',
      'Supports PD 3.1 up to 140W single port',
    ],
    specifications: {
      Output: '140W max total (PD 3.1 / PPS)',
      Ports: '3x USB-C, 1x USB-A',
      Material: 'Matte polycarbonate & brushed aluminum',
      Weight: '248 g',
    },
    warranty: '2 years replacement warranty',
    availability: 'in_stock',
    isTrending: false,
    isSampleData: true,
    createdAt: daysAgo(11),
    updatedAt: daysAgo(11),
  },
  {
    id: 'prod-meridian-dock-tb4',
    name: 'Meridian Thunderbolt 4 Dock',
    slug: 'meridian-thunderbolt-4-dock',
    brand: 'Meridian',
    category: 'accessories',
    categoryName: 'Accessories',
    image: IMG.accessories,
    price: 229,
    originalPrice: 259,
    rating: 4.5,
    reviewCount: 0,
    description:
      'Low-profile aluminum workstation hub expanding a single laptop cable into dual 4K display output, 2.5G Ethernet, and SD 4.0 card access.',
    features: [
      'Supports dual 4K 60Hz or single 8K display',
      '98W host laptop charging throughput',
      '2.5 Gigabit RJ45 wired networking',
      'Braided 0.8m Thunderbolt 4 cable included',
    ],
    specifications: {
      Ports: '3x TB4, 3x USB-A 10Gbps, 2.5GbE, SD 4.0, Audio',
      Power: '98W host delivery (150W brick)',
      Enclosure: 'Extruded anodized aluminum',
      Weight: '410 g',
    },
    warranty: '2 years limited warranty',
    availability: 'limited',
    isTrending: false,
    isSampleData: true,
    createdAt: daysAgo(20),
    updatedAt: daysAgo(20),
  },
  {
    id: 'prod-breva-barista-one',
    name: 'Breva Barista One Espresso',
    slug: 'breva-barista-one-espresso',
    brand: 'Breva',
    category: 'home-appliances',
    categoryName: 'Home Appliances',
    image: IMG.appliances,
    price: 649,
    originalPrice: 729,
    rating: 5,
    reviewCount: 1,
    description:
      'Dual-thermoblock countertop espresso machine with PID temperature accuracy, brushed stainless steel front, and walnut-handled 58mm portafilter.',
    features: [
      'Precision PID digital temperature controller',
      'Commercial-grade 58mm stainless portafilter',
      'Fast 35-second heat-up time',
      'Powerful dry-steam microfoam wand',
    ],
    specifications: {
      Power: '1600 W',
      Pressure: '9-bar OPV regulated (15-bar pump)',
      WaterTank: '2.2 L removable',
      Material: 'Brushed 304 steel & matte coated steel',
      Weight: '8.4 kg',
      Dimensions: '235 x 320 x 345 mm',
    },
    warranty: '2 years domestic appliance warranty',
    availability: 'in_stock',
    isTrending: true,
    isSampleData: true,
    createdAt: daysAgo(6),
    updatedAt: daysAgo(6),
  },
  {
    id: 'prod-breva-pour-kettle',
    name: 'Breva Precision Pour Kettle',
    slug: 'breva-precision-pour-kettle',
    brand: 'Breva',
    category: 'home-appliances',
    categoryName: 'Home Appliances',
    image: IMG.appliances,
    price: 139,
    originalPrice: null,
    rating: 4.5,
    reviewCount: 0,
    description:
      'Matte black gooseneck electric kettle engineered for controlled pour-over coffee and tea steeping with 1°C dial precision.',
    features: [
      'Variable 40°C–100°C temperature hold',
      'Counterbalanced gooseneck flow spout',
      '60-minute automatic keep-warm mode',
      'Minimal OLED base readout',
    ],
    specifications: {
      Power: '1200 W',
      Capacity: '0.9 L',
      Material: '304 stainless steel interior',
      Weight: '1.15 kg',
    },
    warranty: '1 year limited warranty',
    availability: 'in_stock',
    isTrending: false,
    isSampleData: true,
    createdAt: daysAgo(14),
    updatedAt: daysAgo(14),
  },
  {
    id: 'prod-aeris-pure-300',
    name: 'Aeris Pure 300 Air Purifier',
    slug: 'aeris-pure-300-air-purifier',
    brand: 'Aeris',
    category: 'home-appliances',
    categoryName: 'Home Appliances',
    image: IMG.appliances,
    price: 319,
    originalPrice: 369,
    rating: 4.6,
    reviewCount: 0,
    description:
      'Whisper-quiet bedroom and studio air purifier featuring True HEPA-13 filtration, activated carbon odor layer, and auto PM2.5 adjustment.',
    features: [
      'True HEPA-13 captures 99.97% of 0.3µm particles',
      'Ultra-quiet 21 dB sleep mode',
      'Auto fan curve based on particulate sensor',
      'Tool-free 360-degree filter replacement',
    ],
    specifications: {
      Coverage: 'Up to 45 m² (485 sq ft)',
      CADR: '310 m³/h',
      Noise: '21 dB – 48 dB',
      Power: '42 W max',
      Weight: '4.6 kg',
    },
    warranty: '2 years motor and housing warranty',
    availability: 'out_of_stock',
    isTrending: false,
    isSampleData: true,
    createdAt: daysAgo(22),
    updatedAt: daysAgo(22),
  },
  {
    id: 'prod-atelier-chrono-40',
    name: 'Atelier Steel Chrono 40mm',
    slug: 'atelier-steel-chrono-40mm',
    brand: 'Atelier',
    category: 'fashion',
    categoryName: 'Fashion',
    image: IMG.accessories,
    price: 295,
    originalPrice: 340,
    rating: 5,
    reviewCount: 1,
    description:
      'Minimalist brushed stainless steel chronograph featuring a sapphire crystal face, sunray slate dial, and Swiss-regulated quartz movement.',
    features: [
      'Scratch-resistant flat sapphire crystal',
      '316L brushed stainless steel case & bracelet',
      '100m water resistance for daily wear',
      'Quick-release spring bars for strap swaps',
    ],
    specifications: {
      CaseSize: '40 mm diameter / 10.5 mm thick',
      Movement: 'Ronda 5030.D Quartz Chronograph',
      Crystal: 'Anti-reflective Sapphire',
      WaterResistance: '10 ATM / 100 m',
      Strap: '20 mm Brushed Steel Link',
    },
    warranty: '2 years international movement warranty',
    availability: 'in_stock',
    isTrending: true,
    isSampleData: true,
    createdAt: daysAgo(8),
    updatedAt: daysAgo(8),
  },
  {
    id: 'prod-atelier-tote-noir',
    name: 'Atelier Structured Leather Tote',
    slug: 'atelier-structured-leather-tote',
    brand: 'Atelier',
    category: 'fashion',
    categoryName: 'Fashion',
    image: IMG.accessories,
    price: 265,
    originalPrice: null,
    rating: 4.7,
    reviewCount: 0,
    description:
      'Full-grain matte black work tote tailored with a padded 16-inch laptop compartment, reinforced rolled handles, and subtle brushed steel hardware.',
    features: [
      'Vegetable-tanned full-grain calfskin leather',
      'Padded sleeve fits laptops up to 16 inches',
      'Magnetic top clasp + interior zip pocket',
      'Cotton-linen structured interior lining',
    ],
    specifications: {
      Material: 'Full-grain Italian leather',
      Capacity: '18 L',
      Dimensions: '400 x 305 x 135 mm',
      Weight: '980 g',
      Color: 'Matte Noir',
    },
    warranty: '2 years stitching & hardware warranty',
    availability: 'in_stock',
    isTrending: false,
    isSampleData: true,
    createdAt: daysAgo(13),
    updatedAt: daysAgo(13),
  },
  {
    id: 'prod-nord-transit-pack',
    name: 'Nord Transit Weekender 28L',
    slug: 'nord-transit-weekender-28l',
    brand: 'Nord',
    category: 'fashion',
    categoryName: 'Fashion',
    image: IMG.accessories,
    price: 175,
    originalPrice: 199,
    rating: 4.5,
    reviewCount: 0,
    description:
      'Weather-sealed minimalist carry-on pack crafted from matte recycled ballistic nylon with flat-lay luggage opening and concealed passport pocket.',
    features: [
      'PFC-free weatherproof matte nylon shell',
      'Clamshell main compartment for easy packing',
      'Suspended laptop compartment (up to 16")',
      'Rear pass-through luggage trolley sleeve',
    ],
    specifications: {
      Material: '840D Recycled Ballistic Nylon',
      Capacity: '28 L',
      Dimensions: '490 x 320 x 180 mm',
      Weight: '1.15 kg',
      Color: 'Charcoal Slate',
    },
    warranty: '3 years carry durability warranty',
    availability: 'limited',
    isTrending: false,
    isSampleData: true,
    createdAt: daysAgo(19),
    updatedAt: daysAgo(19),
  },
];

const staticReviews: Review[] = [
  {
    id: 'rev-1',
    productId: 'prod-titan-x15',
    userId: 'sample-user-1',
    userName: 'Ananya Rao',
    rating: 5,
    title: 'Balanced camera and strong battery endurance',
    comment: 'Used this across a four-day work trip. The 5x telephoto holds sharp detail in daylight and the battery easily lasts until midnight.',
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
  },
  {
    id: 'rev-2',
    productId: 'prod-titan-x15',
    userId: 'sample-user-2',
    userName: 'Daniel Kim',
    rating: 5,
    title: 'Clean titanium finish',
    comment: 'Noticeably lighter in the hand than older steel flagships and runs cool under heavy navigation.',
    createdAt: daysAgo(4),
    updatedAt: daysAgo(4),
  },
  {
    id: 'rev-3',
    productId: 'prod-solis-air-14',
    userId: 'sample-user-1',
    userName: 'Ananya Rao',
    rating: 5,
    title: 'Completely silent coding laptop',
    comment: 'Zero fan noise while running local builds and dozens of tabs. The matte 2.8K display prevents overhead office glare.',
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
  },
  {
    id: 'rev-4',
    productId: 'prod-solis-air-14',
    userId: 'sample-user-3',
    userName: 'Marcus Chen',
    rating: 5,
    title: 'Great keyboard and trackpad',
    comment: 'Easily gets me through two full lecture days without carrying the power brick.',
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
  },
  {
    id: 'rev-5',
    productId: 'prod-acoustix-h400',
    userId: 'sample-user-2',
    userName: 'Daniel Kim',
    rating: 5,
    title: 'Calm, accurate tuning',
    comment: 'Doesn’t overboost bass like many consumer pairs. Great for long flights and focused desk work.',
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
  },
  {
    id: 'rev-6',
    productId: 'prod-acoustix-h400',
    userId: 'sample-user-3',
    userName: 'Marcus Chen',
    rating: 5,
    title: 'Comfortable clamping force',
    comment: 'Wearable for four hours straight with glasses on.',
    createdAt: daysAgo(5),
    updatedAt: daysAgo(5),
  },
  {
    id: 'rev-7',
    productId: 'prod-meridian-pro-16',
    userId: 'sample-user-1',
    userName: 'Ananya Rao',
    rating: 5,
    title: 'Reference screen quality',
    comment: 'Mini-LED contrast makes color grading reliable even without an external studio panel.',
    createdAt: daysAgo(5),
    updatedAt: daysAgo(5),
  },
  {
    id: 'rev-8',
    productId: 'prod-kestrel-9',
    userId: 'sample-user-2',
    userName: 'Daniel Kim',
    rating: 5,
    title: 'Refreshing compact size',
    comment: 'Easy to type with one hand and still has crisp battery longevity.',
    createdAt: daysAgo(8),
    updatedAt: daysAgo(8),
  },
  {
    id: 'rev-9',
    productId: 'prod-verve-a7',
    userId: 'sample-user-3',
    userName: 'Marcus Chen',
    rating: 4,
    title: 'Solid value for the price',
    comment: 'Great screen and fast charger; camera dips slightly in dim indoor rooms.',
    createdAt: daysAgo(12),
    updatedAt: daysAgo(12),
  },
  {
    id: 'rev-10',
    productId: 'prod-nord-lite-13',
    userId: 'sample-user-2',
    userName: 'Daniel Kim',
    rating: 4,
    title: 'Practical commuter machine',
    comment: 'Appreciate the physical webcam shutter and serviceable bottom panel.',
    createdAt: daysAgo(10),
    updatedAt: daysAgo(10),
  },
  {
    id: 'rev-11',
    productId: 'prod-monolith-s2',
    userId: 'sample-user-1',
    userName: 'Ananya Rao',
    rating: 5,
    title: 'Fills a mid-sized room effortlessly',
    comment: 'Warm midrange and clean industrial look on a bookshelf.',
    createdAt: daysAgo(6),
    updatedAt: daysAgo(6),
  },
  {
    id: 'rev-12',
    productId: 'prod-acoustix-buds-air',
    userId: 'sample-user-3',
    userName: 'Marcus Chen',
    rating: 5,
    title: 'Reliable multipoint switching',
    comment: 'Switches seamlessly between my laptop call and phone.',
    createdAt: daysAgo(4),
    updatedAt: daysAgo(4),
  },
  {
    id: 'rev-13',
    productId: 'prod-breva-barista-one',
    userId: 'sample-user-1',
    userName: 'Ananya Rao',
    rating: 5,
    title: 'Consistent morning extractions',
    comment: 'Fast warm-up and steady steam pressure without taking up the whole counter.',
    createdAt: daysAgo(5),
    updatedAt: daysAgo(5),
  },
  {
    id: 'rev-14',
    productId: 'prod-atelier-chrono-40',
    userId: 'sample-user-2',
    userName: 'Daniel Kim',
    rating: 5,
    title: 'Subtle everyday chronograph',
    comment: 'The brushed steel finish avoids loud reflections and fits nicely under a shirt cuff.',
    createdAt: daysAgo(7),
    updatedAt: daysAgo(7),
  },
];

function computeCategoriesWithCounts(): Category[] {
  const counts = new Map<string, number>();
  for (const p of staticProducts) {
    counts.set(p.category, (counts.get(p.category) || 0) + 1);
  }
  return staticCategories.map((c) => ({
    ...c,
    productCount: counts.get(c.slug) || 0,
  }));
}

function computeStaticRecommendations(targetProduct?: Product | null, limit = 4): Product[] {
  const candidates = staticProducts.filter((p) => !targetProduct || p.id !== targetProduct.id);
  const scored = candidates.map((product) => {
    let score = 0;
    const matchReasons: string[] = [];

    if (targetProduct) {
      if (product.category === targetProduct.category) {
        score += 4.5;
        matchReasons.push(`Same category (${product.categoryName})`);
      }
      if (product.brand.toLowerCase() === targetProduct.brand.toLowerCase()) {
        score += 2.5;
        matchReasons.push(`Same brand (${product.brand})`);
      }
      const ratio = Math.abs(product.price - targetProduct.price) / Math.max(targetProduct.price, 1);
      if (ratio <= 0.35) {
        score += 2;
        matchReasons.push('Similar price bracket');
      }
    }

    if (product.rating >= 4.7) {
      score += 1.6;
      matchReasons.push('Top-rated by reviewers');
    } else {
      score += product.rating * 0.25;
    }

    if (product.availability === 'in_stock') score += 0.5;
    if (matchReasons.length === 0) matchReasons.push('Popular pick in catalog');

    return { product: { ...product, matchReasons: matchReasons.slice(0, 2) }, score };
  });

  scored.sort((a, b) => b.score - a.score || b.product.rating - a.product.rating);
  return scored.slice(0, limit).map((s) => s.product);
}

export function getStaticMeta(): AppMeta {
  return {
    mode: 'demo',
    detail:
      'Static Demo Preview on GitHub Pages — browsing sample catalog data locally. Express backend & MongoDB Atlas are not hosted on GitHub Pages.',
    adminClaimed: true,
    sampleNotice:
      'Product listings and prices shown in this preview are realistic sample data for discovery and comparison—not live retailer feeds.',
  };
}

export function handleStaticDemoGet(
  rawUrl: string,
  params?: Record<string, unknown>
): { status: number; data: unknown } | null {
  const [pathPart, queryPart] = rawUrl.split('?');
  const path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  const query = new URLSearchParams(queryPart || '');
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') {
        query.set(k, String(v));
      }
    }
  }

  if (path === '/meta') {
    return { status: 200, data: getStaticMeta() };
  }

  if (path === '/auth/admin-status') {
    return { status: 200, data: { adminClaimed: true, mode: 'demo' } };
  }

  if (path === '/categories') {
    return { status: 200, data: { categories: computeCategoriesWithCounts() } };
  }

  if (path === '/products/brands') {
    const brands = Array.from(new Set(staticProducts.map((p) => p.brand))).sort((a, b) =>
      a.localeCompare(b)
    );
    return { status: 200, data: { brands } };
  }

  if (path === '/products/home') {
    const trending = staticProducts.filter((p) => p.isTrending).slice(0, 6);
    const topRated = [...staticProducts]
      .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
      .slice(0, 6);
    const recentlyAdded = [...staticProducts]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 6);
    return {
      status: 200,
      data: {
        categories: computeCategoriesWithCounts(),
        trending,
        topRated,
        recentlyAdded,
        recommended: computeStaticRecommendations(null, 4),
      },
    };
  }

  if (path === '/products/recommendations') {
    const productId = query.get('productId') || '';
    const limit = Math.min(Math.max(Number(query.get('limit') || 4), 1), 12);
    const target = staticProducts.find((p) => p.id === productId || p.slug === productId) || null;
    return {
      status: 200,
      data: {
        recommendations: computeStaticRecommendations(target, limit),
        methodology:
          'Rule-based suggestions weighted by matching category, brand affinity, similar price range, and reviewer ratings.',
      },
    };
  }

  if (path === '/products') {
    let items = [...staticProducts];
    const search = (query.get('search') || '').trim().toLowerCase();
    const category = (query.get('category') || '').trim().toLowerCase();
    const brand = (query.get('brand') || '').trim().toLowerCase();
    const minPrice = query.get('minPrice') ? Number(query.get('minPrice')) : undefined;
    const maxPrice = query.get('maxPrice') ? Number(query.get('maxPrice')) : undefined;
    const minRating = query.get('minRating') ? Number(query.get('minRating')) : undefined;
    const availability = (query.get('availability') || '').trim();
    const sort = (query.get('sort') || 'newest').trim();
    const limit = query.get('limit') ? Number(query.get('limit')) : undefined;

    if (search) {
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.brand.toLowerCase().includes(search) ||
          p.categoryName.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search)
      );
    }
    if (category) items = items.filter((p) => p.category === category);
    if (brand) items = items.filter((p) => p.brand.toLowerCase() === brand);
    if (minPrice !== undefined && Number.isFinite(minPrice)) items = items.filter((p) => p.price >= minPrice);
    if (maxPrice !== undefined && Number.isFinite(maxPrice)) items = items.filter((p) => p.price <= maxPrice);
    if (minRating !== undefined && Number.isFinite(minRating)) items = items.filter((p) => p.rating >= minRating);
    if (availability) items = items.filter((p) => p.availability === availability);

    if (sort === 'price_asc') items.sort((a, b) => a.price - b.price);
    else if (sort === 'price_desc') items.sort((a, b) => b.price - a.price);
    else if (sort === 'rating_desc') items.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    else items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    if (limit && Number.isFinite(limit) && limit > 0) {
      items = items.slice(0, Math.floor(limit));
    }

    return { status: 200, data: { products: items, total: items.length } };
  }

  if (path.startsWith('/products/')) {
    const id = decodeURIComponent(path.replace('/products/', ''));
    const product = staticProducts.find((p) => p.id === id || p.slug === id);
    if (!product) {
      return { status: 404, data: { error: 'Product not found.' } };
    }
    const reviews = staticReviews
      .filter((r) => r.productId === product.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return {
      status: 200,
      data: {
        product,
        reviews,
        related: computeStaticRecommendations(product, 4),
      },
    };
  }

  if (path === '/compare') {
    const rawIds = query.get('ids') || '';
    const ids = rawIds
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 4);
    const products = ids
      .map((id) => staticProducts.find((p) => p.id === id || p.slug === id))
      .filter((p): p is Product => Boolean(p));

    if (products.length < 2) {
      return { status: 400, data: { error: 'Select at least 2 products to compare side by side.' } };
    }

    const minPrice = Math.min(...products.map((p) => p.price));
    const maxRating = Math.max(...products.map((p) => p.rating));
    const lowestPriceProductIds = products.filter((p) => p.price === minPrice).map((p) => p.id);
    const highestRatedProductIds =
      maxRating > 0 ? products.filter((p) => p.rating === maxRating).map((p) => p.id) : [];

    const allSpecKeys = Array.from(
      new Set(products.flatMap((p) => Object.keys(p.specifications || {})))
    );
    const specificationRows = allSpecKeys.map((key) => {
      const values = products.map((p) => p.specifications?.[key] || 'Not listed');
      return {
        label: key,
        values,
        hasDifference: new Set(values.map((v) => v.toLowerCase())).size > 1,
      };
    });

    const response: ComparisonResponse = {
      products,
      specificationRows,
      summary: {
        lowestPrice: minPrice,
        lowestPriceProductIds,
        highestRating: maxRating,
        highestRatedProductIds,
        categoriesCompared: Array.from(new Set(products.map((p) => p.categoryName))),
        incompleteSpecsCount: specificationRows.filter((row) =>
          row.values.some((v) => v === 'Not listed')
        ).length,
        explanation:
          'Highlights reflect only the listed catalog price (lowest numeric value) and reviewer rating average (highest numeric score). Because individual priorities differ and some specs may not be comparable across categories, SmartCart does not declare an absolute overall winner.',
      },
    };
    return { status: 200, data: response };
  }

  if (path.startsWith('/reviews/product/')) {
    const productId = decodeURIComponent(path.replace('/reviews/product/', ''));
    return {
      status: 200,
      data: {
        reviews: staticReviews
          .filter((r) => r.productId === productId)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      },
    };
  }

  return null;
}

export function isStaticHostingEnvironment(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hostname.endsWith('.github.io');
}
