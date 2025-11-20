
import { Listing, Transaction, ChatContact, User, SystemConfig, AuditLog, Dispute } from './types';

// --- SYSTEM CONFIGURATION DEFAULTS ---
export const DEFAULT_SYSTEM_CONFIG: SystemConfig = {
  fees: {
    platformPercentage: 10,
    fixedFeeEur: 2.00,
    superHubberDiscount: 2,
  },
  referral: {
    isActive: true,
    bonusAmount: 10.00, // 10 Euro bonus per friend
  },
  cancellationPolicies: [
    { 
      id: 'flexible', 
      label: 'Flessibile', 
      description: 'Rimborso 100% fino a 24 ore prima.', 
      refundPercentage: 100, 
      cutoffHours: 24,
      color: 'green'
    },
    { 
      id: 'moderate', 
      label: 'Moderata', 
      description: 'Rimborso 100% fino a 5 giorni prima.', 
      refundPercentage: 100, 
      cutoffHours: 120,
      color: 'yellow'
    },
    { 
      id: 'strict', 
      label: 'Rigida', 
      description: 'Rimborso 50% fino a 7 giorni prima.', 
      refundPercentage: 50, 
      cutoffHours: 168,
      color: 'red'
    }
  ],
  completenessThreshold: 70,
  superHubberMinRating: 4.7,
  cms: {
    branding: {
      siteName: 'Renthubber',
      logoUrl: '',
      faviconUrl: '',
      primaryColor: '#0D414B'
    },
    pages: [
      { id: 'p1', slug: 'about', title: 'Chi Siamo', content: 'Siamo la piattaforma leader nel noleggio...', lastUpdated: '2023-10-01' },
      { id: 'p2', slug: 'terms', title: 'Termini e Condizioni', content: 'L\'uso della piattaforma implica l\'accettazione...', lastUpdated: '2023-09-15' },
      { id: 'p3', slug: 'privacy', title: 'Privacy Policy', content: 'I tuoi dati sono al sicuro con noi...', lastUpdated: '2023-09-15' },
      { id: 'p4', slug: 'help', title: 'Centro Assistenza', content: 'Come possiamo aiutarti oggi?', lastUpdated: '2023-10-20' }
    ]
  }
};

// --- USERS ---

export const DEMO_RENTER: User = {
  id: 'renter1',
  name: 'Mario Rossi',
  email: 'mario.renter@demo.com',
  avatar: 'https://ui-avatars.com/api/?name=Mario+Rossi&background=random',
  rating: 4.5,
  isSuperHubber: false,
  role: 'renter',
  roles: ['renter'], 
  status: 'active',
  renterBalance: 45.50, 
  hubberBalance: 0, 
  referralCode: 'MARIO24'
};

export const DEMO_HUBBER: User = {
  id: 'hubber1',
  name: 'Giulia Bianchi',
  email: 'giulia.hubber@demo.com',
  avatar: 'https://ui-avatars.com/api/?name=Giulia+Bianchi&background=random',
  rating: 5.0,
  reviewCount: 156,
  isSuperHubber: true,
  role: 'hubber',
  roles: ['renter', 'hubber'], 
  status: 'active',
  renterBalance: 10.00, 
  hubberBalance: 1240.50, 
  referralCode: 'GIULIAVIP',
  hubberSince: '2021-05-15T10:00:00Z',
  bio: "Ciao! Sono Giulia, architetto e appassionata di fotografia. Amo condividere i miei spazi e la mia attrezzatura con creativi e professionisti. Sono precisa, puntuale e tengo molto alla cura dei miei oggetti.",
  languages: ['Italiano', 'Inglese', 'Spagnolo'],
  responseTime: 'entro un\'ora',
  responseRate: 98,
  verifications: {
    email: true,
    phone: true,
    identity: true
  },
  bankDetails: {
    accountHolderName: 'Giulia',
    accountHolderSurname: 'Bianchi',
    iban: 'IT60X0542811101000000123456',
    bankName: 'Intesa Sanpaolo',
    bicSwift: 'BCITITMM'
  }
};

export const DEMO_ADMIN: User = {
  id: 'admin1',
  name: 'Admin System',
  email: 'admin@renthubber.com',
  avatar: 'https://ui-avatars.com/api/?name=Admin+System&background=000&color=fff',
  rating: 5.0,
  isSuperHubber: false,
  role: 'admin',
  roles: ['admin', 'renter', 'hubber'], 
  status: 'active',
  renterBalance: 0,
  hubberBalance: 0,
  referralCode: 'ADMIN'
};

// --- MOCK DATA ---

export const MOCK_AUDIT_LOGS: AuditLog[] = [
  { id: 'log1', adminName: 'Admin System', action: 'Update Fee', target: 'Global', timestamp: '2023-10-25 10:30', details: 'Commissioni portate al 10%' },
  { id: 'log2', adminName: 'Admin System', action: 'Ban User', target: 'user_x99', timestamp: '2023-10-24 14:15', details: 'Violazione termini ripetuta' },
  { id: 'log3', adminName: 'Moderator A', action: 'Suspend Listing', target: 'listing_3', timestamp: '2023-10-23 09:00', details: 'Foto non conformi' },
];

export const MOCK_DISPUTES: Dispute[] = [
  { id: 'd1', reporterName: 'Mario Rossi', targetName: 'Alessandro V.', type: 'damage', description: 'Oggetto restituito graffiato e senza custodia.', status: 'open', date: '2023-10-26' },
  { id: 'd2', reporterName: 'Anna Verdi', targetName: 'Garage Centro', type: 'scam', description: 'Lo spazio non corrisponde alle foto.', status: 'resolved', date: '2023-10-20' },
];

export const MOCK_LISTINGS: Listing[] = [
  {
    id: '1',
    title: 'Trapano Professionale Bosch 18V',
    category: 'oggetto',
    subCategory: 'Attrezzatura',
    description: 'Trapano avvitatore professionale a batteria, perfetto per lavori di fai-da-te o ristrutturazioni. Include due batterie e valigetta.',
    price: 15,
    priceUnit: 'giorno',
    images: ['https://picsum.photos/600/400?random=1', 'https://picsum.photos/600/400?random=2'],
    location: 'Milano, MI',
    coordinates: { lat: 45.4642, lng: 9.1900 },
    rating: 4.8,
    reviewCount: 24,
    owner: { ...DEMO_HUBBER }, 
    features: ['2 Batterie incluse', 'Punte incluse', 'Valigetta'],
    rules: ['Restituire pulito', 'Documento richiesto'],
    deposit: 50,
    status: 'published',
    cancellationPolicy: 'flexible',
    reviews: [
      { id: 'r1', userId: 'u2', userName: 'Luca B.', rating: 5, comment: 'Ottimo attrezzo, tenuto benissimo.', date: '2023-10-10' }
    ],
    zoneDescription: 'Zona Isola, servita da M5 e M3. Facile parcheggio.',
    manualBadges: ['Offerta']
  },
  {
    id: '2',
    title: 'Loft Open Space per Eventi',
    category: 'spazio',
    subCategory: 'Eventi',
    description: 'Splendido loft industriale di 150mq, ideale per mostre, shooting fotografici o eventi aziendali. Luce naturale incredibile.',
    price: 50,
    priceUnit: 'ora',
    images: ['https://picsum.photos/800/600?random=3', 'https://picsum.photos/800/600?random=4'],
    location: 'Torino, TO',
    coordinates: { lat: 45.0703, lng: 7.6869 },
    rating: 4.9,
    reviewCount: 112,
    owner: { ...DEMO_HUBBER },
    features: ['Wi-Fi', 'Proiettore', 'Bagno', 'Cucina', 'Aria Condizionata'],
    rules: ['No feste notturne', 'Max 50 persone'],
    deposit: 200,
    status: 'published',
    cancellationPolicy: 'moderate',
    reviews: [],
    maxGuests: 50,
    openingHours: '08:00 - 22:00',
    zoneDescription: 'Quartiere Vanchiglia, pieno di locali e arte.'
  },
  {
    id: '3',
    title: 'Sony Alpha 7 III + Obiettivo 24-70mm',
    category: 'oggetto',
    subCategory: 'Elettronica',
    description: 'Fotocamera mirrorless full-frame. Perfetta per videoclip e fotografia professionale. Include scheda SD 128GB.',
    price: 45,
    priceUnit: 'giorno',
    images: ['https://picsum.photos/600/400?random=5', 'https://picsum.photos/600/400?random=6'],
    location: 'Roma, RM',
    coordinates: { lat: 41.9028, lng: 12.4964 },
    rating: 4.7,
    reviewCount: 8,
    owner: { id: 'u4', name: 'Alessandro V.', avatar: 'https://ui-avatars.com/api/?name=Alessandro+V', rating: 4.5, isSuperHubber: false, role: 'hubber', roles: ['renter', 'hubber'], status: 'active', renterBalance:0, hubberBalance:0, referralCode:'ALEX', hubberSince: '2022-01-10T10:00:00Z', responseTime: 'qualche ora', responseRate: 90, verifications: { email: true, phone: true, identity: false }, languages: ['Italiano'] },
    features: ['Scheda SD', 'Borsa', 'Caricatore'],
    rules: ['Attenzione alla lente', 'Penale per danni'],
    deposit: 500,
    status: 'published',
    cancellationPolicy: 'strict',
    reviews: [],
    manualBadges: ['Novità']
  }
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 't1', date: '2023-10-24', amount: 45.00, description: 'Noleggio Sony Alpha', type: 'debit', walletType: 'renter' },
  { id: 't2', date: '2023-10-20', amount: 120.00, description: 'Incasso Loft Eventi', type: 'credit', walletType: 'hubber' },
  { id: 't3', date: '2023-10-15', amount: 10.00, description: 'Bonus Invito Amico', type: 'credit', walletType: 'renter' },
  { id: 't4', date: '2023-10-10', amount: 250.00, description: 'Prelievo su IBAN', type: 'debit', walletType: 'hubber' },
];

export const MOCK_CONTACTS: ChatContact[] = [
  { id: 'c1', name: 'Marco Rossi', avatar: 'https://ui-avatars.com/api/?name=Marco+Rossi', lastMessage: 'Ciao, il trapano è disponibile per domani?', unreadCount: 1, lastMessageTime: '10:30' },
  { id: 'c2', name: 'Giulia Bianchi', avatar: 'https://ui-avatars.com/api/?name=Giulia+Bianchi', lastMessage: 'Grazie per aver lasciato il loft in ordine!', unreadCount: 0, lastMessageTime: 'Ieri' },
];
