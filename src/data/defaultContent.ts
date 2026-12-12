export interface SiteContent {
  contact: {
    name: string;
    tagline: string;
    phone: string;
    displayPhone: string;
    email: string;
    address: string;
    workingHours: string;
    whatsappUrl: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    ctaText: string;
    secondaryCtaText: string;
    socialProofText: string;
    backgroundImage: string;
  };
  about: {
    kicker: string;
    title: string;
    description: string;
    image: string;
    badgeNumber: string;
    badgeTitle: string;
    badgeDesc: string;
    stats: Array<{ label: string; value: string }>;
  };
  whyChooseUs: {
    kicker: string;
    title: string;
    subtitle: string;
    items: Array<{ title: string; description: string }>;
  };
  services: Array<{
    id: string;
    title: string;
    slug: string;
    shortDesc: string;
    fullDesc: string;
    duration: string;
    type: string;
    focusArea: string;
    price: number;
    priceFormatted: string;
    image: string;
    category: 'relaxation' | 'therapeutic' | 'specialty' | 'couples';
    benefits: string[];
    whatToExpect: string;
  }>;
  therapists: Array<{
    id: string;
    name: string;
    age?: number;
    location?: string;
    role: string;
    specialty: string;
    experience: string;
    serviceMode?: string;
    available?: boolean;
    isTopRated?: boolean;
    isNew?: boolean;
    isSpecialDeal?: boolean;
    photo: string;
    bio: string;
  }>;
  testimonials: {
    kicker: string;
    title: string;
    image: string;
    tagline: string;
    items: Array<{
      id: string;
      quote: string;
      author: string;
      location: string;
      verified: boolean;
    }>;
  };
  howItWorks: {
    kicker: string;
    title: string;
    subtitle: string;
    steps: Array<{
      number: string;
      title: string;
      description: string;
    }>;
  };
  faq: {
    kicker: string;
    title: string;
    subtitle: string;
    items: Array<{
      id: string;
      question: string;
      answer: string;
    }>;
  };
  cta: {
    kicker: string;
    title: string;
    subtitle: string;
    buttonText: string;
    backgroundImage: string;
  };
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  contact: {
    name: 'Royal Massage Spa',
    tagline: 'Luxury Massage & Holistic Wellness Sanctuary in DHA Karachi',
    phone: '+92 322 2368393',
    displayPhone: '0322 2368393',
    email: 'royalmassagespakarachi@gmail.com',
    address: 'DHA Badar Commercial, Phase 5, Karachi, Pakistan',
    workingHours: 'Monday – Sunday: 12:00 PM – 11:00 PM',
    whatsappUrl: 'https://wa.me/923222368393',
  },
  hero: {
    kicker: 'DHA Phase 5 · Karachi',
    title: 'Relax, Refresh & Reconnect in Karachi',
    subtitle: 'Experience professional massage therapy in a calm and comfortable environment at Royal Massage Spa, DHA Karachi. Relax your body, ease everyday tension, and enjoy personalized care from our experienced team.',
    ctaText: 'Book Your Massage',
    secondaryCtaText: 'View Our Services',
    socialProofText: 'Trusted by Clients for a Relaxing Wellness Experience',
    backgroundImage: '/images/hero_spa_back.webp',
  },
  about: {
    kicker: 'ABOUT US',
    title: 'Professional Massage & Wellness Care in DHA Karachi',
    description: 'At Royal Massage Spa, we provide a calm and comfortable environment where you can relax, release everyday tension, and enjoy professional massage care. Located in DHA Karachi, our experienced therapists offer personalized treatments designed to support relaxation, comfort, and overall well-being.',
    image: '/images/service_about.webp',
    badgeNumber: '7+',
    badgeTitle: 'Massage Services',
    badgeDesc: 'Choose from a range of professional massage treatments, including body, Thai, deep tissue, hot stone, couples and four-hands massage.',
    stats: [
      { label: 'Private & Discreet', value: '100%' },
      { label: 'Female Therapists', value: 'Certified' },
      { label: 'Prime Location', value: 'DHA Phase 5' },
    ],
  },
  whyChooseUs: {
    kicker: 'WHY CHOOSE US',
    title: 'Why Choose Royal Massage Spa Karachi',
    subtitle: 'Enjoy professional massage care in a calm and comfortable environment at Royal Massage Spa, DHA Karachi. Our treatments are designed to help you relax, ease muscle tension, and enjoy a refreshing wellness experience.',
    items: [
      {
        title: 'Personalized Treatments',
        description: 'Choose a massage experience tailored to your comfort, relaxation needs, and wellness goals.',
      },
      {
        title: 'Relaxing Experience',
        description: 'Take a break from everyday stress and enjoy a peaceful environment designed for relaxation.',
      },
      {
        title: 'Professional Therapists',
        description: 'Receive attentive care from experienced therapists using professional massage techniques.',
      },
      {
        title: 'Quality Massage Care',
        description: 'From body and Thai massage to deep tissue and hot stone treatments, enjoy professional care in DHA Karachi.',
      },
    ],
  },
  services: [
    {
      id: 'full-body',
      title: 'Full Body Massage',
      slug: 'full-body-massage',
      shortDesc: 'A relaxing full body massage designed to ease everyday tension, support circulation, and leave you feeling refreshed and comfortable.',
      fullDesc: 'Our Full Body Massage delivers total head-to-toe relaxation through gentle, rhythmic pressure and soothing aromatic botanical oils. Ideal for relieving chronic fatigue and restoring mind-body equilibrium.',
      duration: '60 – 90 min',
      type: 'Full Body Massage',
      focusArea: 'Full-body',
      price: 7000,
      priceFormatted: 'PKR 7,000',
      image: '/images/service_about.webp',
      category: 'relaxation',
      benefits: [
        'Alleviates overall body stiffness and daily stress',
        'Boosts lymphatic circulation and energy flow',
        'Promotes deeper, uninterrupted sleep patterns',
        'Comfortable private treatment suite with warm lighting',
        'Customized pressure levels matched to your preference',
        'Leaves you feeling completely renewed and invigorated',
      ],
      whatToExpect: 'Your session begins with a brief consultation about your comfort preferences and pressure levels. You will relax on a plush, heated massage table draped in fresh linens, as our licensed therapist applies warmed organic oils to ease every muscle from neck to toe.',
    },
    {
      id: 'swedish',
      title: 'Swedish Massage',
      slug: 'swedish-massage',
      shortDesc: 'Enjoy gentle Swedish massage techniques that promote relaxation, reduce everyday muscle tension, and create a calm wellness experience.',
      fullDesc: 'A classic European treatment utilizing long gliding strokes, gentle kneading, and rhythmic friction to melt away superficial muscle tension and improve blood circulation.',
      duration: '45 – 60 min',
      type: 'Swedish Massage',
      focusArea: 'Full Body',
      price: 7000,
      priceFormatted: 'PKR 7,000',
      image: '/images/service_about.webp',
      category: 'relaxation',
      benefits: [
        'Gentle pressure ideal for first-time spa guests',
        'Increases oxygen flow and reduces physical fatigue',
        'Relieves stress in shoulders, neck, and lower back',
        'Nourishing essential oils for smooth skin hydration',
        'Calm ambient music and therapeutic aromas',
        'Safe, tranquil, and private DHA sanctuary',
      ],
      whatToExpect: 'Experience a peaceful European wellness journey. Your therapist utilizes light to medium rhythmic strokes to loosen tight muscles, accompanied by calming ambient sounds and gentle aroma scents.',
    },
    {
      id: 'deep-tissue',
      title: 'Deep Tissue Massage',
      slug: 'deep-tissue-massage',
      shortDesc: 'Target deeper muscle tension with focused massage techniques designed to ease stiffness, improve comfort, and support muscle relaxation.',
      fullDesc: 'A therapeutic technique targeting the inner layers of connective tissue and muscles. Highly recommended for chronic tightness, postural imbalances, and active individuals.',
      duration: '60 – 90 min',
      type: 'Deep Tissue Massage',
      focusArea: 'Muscles & Back',
      price: 7000,
      priceFormatted: 'PKR 7,000',
      image: '/images/service_about.webp',
      category: 'therapeutic',
      benefits: [
        'Releases deep-seated knots and fibrous adhesions',
        'Restores range of motion and postural alignment',
        'Alleviates chronic backache and stiff neck issues',
        'Attentive therapist communication to ensure comfort',
        'Targets high-stress tension hotspots',
        'Long-lasting pain relief and muscular rejuvenation',
      ],
      whatToExpect: 'Our therapist uses slower strokes and direct, sustained deep pressure across the grain of muscles to break down adhesions. The therapist constantly confirms your comfort level to ensure optimal therapy.',
    },
    {
      id: 'thai',
      title: 'Thai Massage',
      slug: 'thai-massage',
      shortDesc: 'Experience traditional Thai massage techniques combining stretching and pressure-based movements to promote flexibility, relaxation, and body comfort.',
      fullDesc: 'An ancient healing therapy blending gentle assisted yoga stretching with targeted acupressure along energy meridians to unblock tension and improve overall physical vitality.',
      duration: '60 – 90 min',
      type: 'Thai Massage',
      focusArea: 'Full Body',
      price: 7000,
      priceFormatted: 'PKR 7,000',
      image: '/images/service_thai.webp',
      category: 'therapeutic',
      benefits: [
        'Dramatically enhances joint flexibility and mobility',
        'Relieves spinal tension through assisted stretching',
        'Re-energizes the nervous system and circulation',
        'No oil applied — loose comfortable attire provided',
        'Authentic pressure-point technique by skilled experts',
        'Leaves you feeling open, tall, and refreshed',
      ],
      whatToExpect: 'Conducted on a traditional padded floor mat or therapy table. The therapist guides your body through restorative yoga-like stretches while applying rhythmic palm and thumb pressure along energy pathways.',
    },
    {
      id: 'hot-stone',
      title: 'Hot Stone Massage',
      slug: 'hot-stone-massage',
      shortDesc: 'Relax with the soothing warmth of hot stones combined with professional massage techniques to help release muscle tension and promote deep relaxation.',
      fullDesc: 'Smooth volcanic basalt stones are heated in natural mineral water and placed along energy points on your body, combining heat therapy with restorative massage strokes.',
      duration: '60 min',
      type: 'Hot Stone Massage',
      focusArea: 'Back & Muscles',
      price: 6000,
      priceFormatted: 'PKR 6,000',
      image: '/images/service_hotstone.webp',
      category: 'specialty',
      benefits: [
        'Deep penetrating warmth softens rigid muscle knots',
        'Significantly reduces anxiety and calms mind chatter',
        'Promotes blood vessel dilation and healthy detox',
        'Smooth volcanic basalt stones retain soothing heat',
        'Combines hot stone placement with manual strokes',
        'Luxurious, deeply comforting sensory experience',
      ],
      whatToExpect: 'Warm basalt stones are placed strategically along your spine, hands, and legs while the therapist holds additional smooth heated stones to stroke and knead tense muscle groups.',
    },
    {
      id: 'couples',
      title: 'Couples Massage',
      slug: 'couples-massage',
      shortDesc: 'Share a relaxing wellness experience with a couples massage designed to help two guests unwind together in a comfortable and peaceful setting.',
      fullDesc: 'Enjoy a relaxing couples massage experience at Royal Massage Spa in DHA Karachi. Share a peaceful wellness session together in a comfortable and professional environment designed for relaxation and quality time.',
      duration: '60 – 90 min',
      type: 'Couples Massage',
      focusArea: 'Full Body',
      price: 14000,
      priceFormatted: 'PKR 14,000',
      image: '/images/service_couples.webp',
      category: 'couples',
      benefits: [
        'Relax Together',
        'Shared Wellness Experience',
        'Professional Massage Care',
        'Comfortable Environment',
        'Personalized Comfort',
        'Refreshing Experience',
      ],
      whatToExpect: 'Your couples massage begins in a comfortable treatment environment where both guests can discuss their preferred pressure and comfort preferences. Two professional therapists provide the selected massage treatment in a calm and coordinated setting, allowing both guests to relax and enjoy the experience together.',
    },
    {
      id: 'chinese',
      title: 'Chinese Massage',
      slug: 'chinese-massage',
      shortDesc: 'Experience traditional Chinese massage techniques designed to ease muscle tension, promote relaxation, and support overall physical comfort.',
      fullDesc: 'Rooted in centuries-old Traditional Chinese Medicine principles, this therapy focuses on balancing qi (vital energy) through rhythmic rolling, pressing, and acupressure along meridian pathways.',
      duration: '60 min',
      type: 'Chinese Massage',
      focusArea: 'Full Body',
      price: 7000,
      priceFormatted: 'PKR 7,000',
      image: '/images/service_about.webp',
      category: 'therapeutic',
      benefits: [
        'Harmonizes internal energy and relieves fatigue',
        'Stimulates key meridian points for immune balance',
        'Eases joint tightness and muscular cramps',
        'Balances circulation throughout the body',
        'Professional technique tailored to individual needs',
        'A deeply grounding and therapeutic session',
      ],
      whatToExpect: 'The practitioner applies targeted pressure using rhythmic palm presses, finger kneading, and joint mobilization techniques to open blocked energy channels and restore bodily harmony.',
    },
  ],
  therapists: [
    {
      id: 'dania',
      name: 'Dania Khan',
      age: 24,
      location: 'DHA Phase 6, Karachi',
      role: 'Lead VIP Therapist & Spa Specialist',
      specialty: 'Swedish & Full Body Massage',
      experience: '6+ Years',
      serviceMode: 'Incall / Out',
      available: true,
      isTopRated: true,
      isNew: false,
      isSpecialDeal: true,
      photo: '/images/therapist_dania.webp',
      bio: 'Dania specializes in gentle Swedish and holistic stress-relief therapies. Her calming presence and mindful touch help guests achieve absolute peace of mind.',
    },
    {
      id: 'anam',
      name: 'Anam Fatima',
      age: 22,
      location: 'Clifton Block 4, Karachi',
      role: 'Warm Herbal Oil & Swedish Specialist',
      specialty: 'Deep Tissue & Chronic Tension',
      experience: '5+ Years',
      serviceMode: 'Incall / Out',
      available: true,
      isTopRated: true,
      isNew: false,
      isSpecialDeal: true,
      photo: '/images/therapist_anam.webp',
      bio: 'Anam combines targeted pressure techniques with soothing aromatherapy to dissolve stubborn knots, tension headaches, and everyday fatigue.',
    },
    {
      id: 'ayesha',
      name: 'Ayesha Khan',
      age: 25,
      location: 'PECHS / Shahrah-e-Faisal, Karachi',
      role: 'Elite Outcall & Hotel Therapy Specialist',
      specialty: 'Thai & Hot Stone Therapy',
      experience: '7+ Years',
      serviceMode: 'Outcall',
      available: true,
      isTopRated: true,
      isNew: false,
      isSpecialDeal: true,
      photo: '/images/therapist_ayesha.webp',
      bio: 'Certified in traditional Thai stretching and thermal basalt stone therapy, Ayesha excels in restoring bodily flexibility and natural posture.',
    },
    {
      id: 'fatima',
      name: 'Fatima Rehan',
      age: 23,
      location: 'DHA Phase 5, Karachi',
      role: 'VIP Specialist & Deep Tissue Expert',
      specialty: 'Full Body Rejuvenation',
      experience: '5+ Years',
      serviceMode: 'Incall / Out',
      available: true,
      isTopRated: false,
      isNew: true,
      isSpecialDeal: true,
      photo: '/images/therapist_fatima.webp',
      bio: 'Fatima is passionate about holistic body wellness, combining gentle lymphatic strokes with nourishing organic botanicals.',
    },
    {
      id: 'ifra',
      name: 'Ifra Saim',
      age: 21,
      location: 'DHA Phase 8, Karachi',
      role: 'Aromatherapy & Relaxing Touch Specialist',
      specialty: 'Chinese & Acupressure Care',
      experience: '4+ Years',
      serviceMode: 'Incall / Out',
      available: true,
      isTopRated: false,
      isNew: true,
      isSpecialDeal: true,
      photo: '/images/therapist_ifra.webp',
      bio: 'Ifra focuses on meridian balance and muscle recovery, providing guests with focused pressure tailored to individual comfort levels.',
    },
    {
      id: 'saira',
      name: 'Saira Khan',
      age: 23,
      location: 'Bahria Town / DHA, Karachi',
      role: 'Luxury Incall & Aromatherapy Oil Specialist',
      specialty: 'Couples & Swedish Massage',
      experience: '6+ Years',
      serviceMode: 'Incall / Out',
      available: true,
      isTopRated: true,
      isNew: true,
      isSpecialDeal: true,
      photo: '/images/therapist_saira.webp',
      bio: 'With an intuitive approach to client comfort, Saira creates customized, peaceful sessions that leave every guest refreshed.',
    },
  ],
  testimonials: {
    kicker: 'TESTIMONIAL',
    title: 'What Our Guests Say About Royal Massage Spa',
    image: '/images/testimonial_clients.webp',
    tagline: 'A Comfortable Choice for Massage & Wellness in DHA Karachi',
    items: [
      {
        id: '1',
        quote: 'The atmosphere was peaceful and comfortable, and the massage was exactly what I needed after a busy week. The therapist was professional and attentive throughout the session.',
        author: 'Ayesha K.',
        location: 'DHA Karachi',
        verified: true,
      },
      {
        id: '2',
        quote: 'I really enjoyed the professional service and relaxing environment. The therapist understood my comfort preferences and provided a pleasant massage experience.',
        author: 'Sara M.',
        location: 'Clifton, Karachi',
        verified: true,
      },
      {
        id: '3',
        quote: 'We booked the Couples Massage for our anniversary. The suite was immaculately clean, fragrant, and tranquil. Both therapists were exceptional.',
        author: 'Bilal & Zara',
        location: 'DHA Phase 5',
        verified: true,
      },
    ],
  },
  howItWorks: {
    kicker: 'HOW IT WORKS',
    title: 'Your Journey to Relaxation',
    subtitle: 'Booking your massage at Royal Massage Spa is simple. Choose your preferred treatment, schedule your visit, and enjoy a professional and comfortable wellness experience in DHA Karachi.',
    steps: [
      {
        number: '01',
        title: 'Choose Your Massage',
        description: 'Explore our massage services and select the treatment that best suits your relaxation and wellness needs.',
      },
      {
        number: '02',
        title: 'Book Your Appointment',
        description: 'Contact Royal Massage Spa to choose a convenient appointment time and plan your visit.',
      },
      {
        number: '03',
        title: 'Enjoy Your Treatment',
        description: 'Arrive at our DHA Karachi location and enjoy your selected massage in a clean, and comfortable environment.',
      },
      {
        number: '04',
        title: 'Leave Feeling Refreshed',
        description: 'Take time to relax and leave feeling refreshed after your professional massage experience.',
      },
    ],
  },
  faq: {
    kicker: 'FAQ',
    title: 'Frequently Asked Questions',
    subtitle: 'Find answers to common questions about our massage services, appointments, treatments, and visiting Royal Massage Spa in DHA Karachi.',
    items: [
      {
        id: 'faq-1',
        question: 'Is massage suitable for first-time guests?',
        answer: 'Yes, absolutely. Our experienced therapists will guide you through the process, discuss your comfort preferences, and tailor the pressure to ensure you have a comfortable and relaxing first session.',
      },
      {
        id: 'faq-2',
        question: 'Can I choose my preferred massage service?',
        answer: 'Yes. You can choose from our available massage services according to your preferred treatment and relaxation needs, including Full Body, Swedish, Deep Tissue, Thai, Hot Stone, and Couples Massage.',
      },
      {
        id: 'faq-3',
        question: 'How long does each massage session take?',
        answer: 'Session duration depends on the selected massage service. Available treatment durations typically range from 45 to 90 minutes. Please confirm the exact duration when booking your appointment.',
      },
      {
        id: 'faq-4',
        question: 'Do you offer couples massage?',
        answer: 'Yes. Royal Massage Spa offers couples massage for guests who want to enjoy a relaxing massage experience together in a dedicated private, tranquil suite with two therapists.',
      },
      {
        id: 'faq-5',
        question: 'What should I prepare before my massage?',
        answer: 'Arrive a few minutes before your appointment, wear comfortable clothing, and inform your therapist about any specific comfort preferences or focal areas before the session begins.',
      },
      {
        id: 'faq-6',
        question: 'Where is Royal Massage Spa located?',
        answer: 'Royal Massage Spa is located in DHA Badar Commercial, Phase 5, Karachi, Pakistan. It is an easily accessible, discreet, and tranquil location.',
      },
      {
        id: 'faq-7',
        question: 'How can I book a massage appointment?',
        answer: 'You can contact Royal Massage Spa directly by phone or WhatsApp at +92 322 2368393 to discuss your preferred service and appointment time, or use our website appointment booking form.',
      },
      {
        id: 'faq-8',
        question: 'What massage services do you offer?',
        answer: 'Our massage services include Full Body Massage, Swedish Massage, Deep Tissue Massage, Thai Massage, Hot Stone Massage, Couples Massage, and Chinese Massage.',
      },
    ],
  },
  cta: {
    kicker: 'GET STARTED',
    title: 'Relax Your Body & Refresh Your Mind',
    subtitle: 'Take a break from everyday stress and enjoy professional massage care at Royal Massage Spa in DHA Karachi. Choose your preferred treatment and experience a calm, comfortable environment designed for relaxation and wellness.',
    buttonText: 'Book Your Massage',
    backgroundImage: '/images/spa_room.webp',
  },
};
