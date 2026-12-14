export type Continent =
  | 'Europe'
  | 'Asia'
  | 'Africa'
  | 'North America'
  | 'South America'
  | 'Oceania';

export const CONTINENTS: Continent[] = [
  'Europe',
  'Asia',
  'Africa',
  'North America',
  'South America',
  'Oceania',
];

export interface CountryEntry {
  id: string; // ISO 3166-1 numeric matching world-atlas/countries-110m.json
  isoAlpha2: string; // lowercase ISO 3166-1 alpha-2 matching public/flags/*.svg
  name: string;
  capital: string;
  continent: Continent;
  cities: string[]; // Notable cities (excluding capital where possible for richer quiz questions)
}

export const COUNTRIES: CountryEntry[] = [
  // Europe
  { id: '250', isoAlpha2: 'fr', name: 'France', capital: 'Paris', continent: 'Europe', cities: ['Lyon', 'Marseille', 'Nice'] },
  { id: '276', isoAlpha2: 'de', name: 'Germany', capital: 'Berlin', continent: 'Europe', cities: ['Munich', 'Hamburg', 'Frankfurt'] },
  { id: '380', isoAlpha2: 'it', name: 'Italy', capital: 'Rome', continent: 'Europe', cities: ['Milan', 'Venice', 'Florence'] },
  { id: '724', isoAlpha2: 'es', name: 'Spain', capital: 'Madrid', continent: 'Europe', cities: ['Barcelona', 'Seville', 'Valencia'] },
  { id: '620', isoAlpha2: 'pt', name: 'Portugal', capital: 'Lisbon', continent: 'Europe', cities: ['Porto', 'Faro', 'Coimbra'] },
  { id: '826', isoAlpha2: 'gb', name: 'United Kingdom', capital: 'London', continent: 'Europe', cities: ['Manchester', 'Edinburgh', 'Liverpool'] },
  { id: '372', isoAlpha2: 'ie', name: 'Ireland', capital: 'Dublin', continent: 'Europe', cities: ['Cork', 'Galway', 'Limerick'] },
  { id: '528', isoAlpha2: 'nl', name: 'Netherlands', capital: 'Amsterdam', continent: 'Europe', cities: ['Rotterdam', 'Utrecht', 'The Hague'] },
  { id: '056', isoAlpha2: 'be', name: 'Belgium', capital: 'Brussels', continent: 'Europe', cities: ['Antwerp', 'Ghent', 'Bruges'] },
  { id: '756', isoAlpha2: 'ch', name: 'Switzerland', capital: 'Bern', continent: 'Europe', cities: ['Zurich', 'Geneva', 'Basel'] },
  { id: '040', isoAlpha2: 'at', name: 'Austria', capital: 'Vienna', continent: 'Europe', cities: ['Salzburg', 'Innsbruck', 'Graz'] },
  { id: '616', isoAlpha2: 'pl', name: 'Poland', capital: 'Warsaw', continent: 'Europe', cities: ['Kraków', 'Gdańsk', 'Wrocław'] },
  { id: '203', isoAlpha2: 'cz', name: 'Czechia', capital: 'Prague', continent: 'Europe', cities: ['Brno', 'Ostrava', 'Plzeň'] },
  { id: '752', isoAlpha2: 'se', name: 'Sweden', capital: 'Stockholm', continent: 'Europe', cities: ['Gothenburg', 'Malmö', 'Uppsala'] },
  { id: '578', isoAlpha2: 'no', name: 'Norway', capital: 'Oslo', continent: 'Europe', cities: ['Bergen', 'Tromsø', 'Trondheim'] },
  { id: '246', isoAlpha2: 'fi', name: 'Finland', capital: 'Helsinki', continent: 'Europe', cities: ['Tampere', 'Turku', 'Oulu'] },
  { id: '208', isoAlpha2: 'dk', name: 'Denmark', capital: 'Copenhagen', continent: 'Europe', cities: ['Aarhus', 'Odense', 'Aalborg'] },
  { id: '352', isoAlpha2: 'is', name: 'Iceland', capital: 'Reykjavik', continent: 'Europe', cities: ['Akureyri', 'Keflavík', 'Húsavík'] },
  { id: '300', isoAlpha2: 'gr', name: 'Greece', capital: 'Athens', continent: 'Europe', cities: ['Thessaloniki', 'Heraklion', 'Rhodes'] },
  { id: '804', isoAlpha2: 'ua', name: 'Ukraine', capital: 'Kyiv', continent: 'Europe', cities: ['Lviv', 'Odesa', 'Kharkiv'] },
  { id: '642', isoAlpha2: 'ro', name: 'Romania', capital: 'Bucharest', continent: 'Europe', cities: ['Cluj-Napoca', 'Brașov', 'Timișoara'] },
  { id: '348', isoAlpha2: 'hu', name: 'Hungary', capital: 'Budapest', continent: 'Europe', cities: ['Debrecen', 'Szeged', 'Pécs'] },
  { id: '191', isoAlpha2: 'hr', name: 'Croatia', capital: 'Zagreb', continent: 'Europe', cities: ['Split', 'Dubrovnik', 'Rijeka'] },
  { id: '688', isoAlpha2: 'rs', name: 'Serbia', capital: 'Belgrade', continent: 'Europe', cities: ['Novi Sad', 'Niš', 'Subotica'] },
  { id: '100', isoAlpha2: 'bg', name: 'Bulgaria', capital: 'Sofia', continent: 'Europe', cities: ['Plovdiv', 'Varna', 'Burgas'] },
  { id: '703', isoAlpha2: 'sk', name: 'Slovakia', capital: 'Bratislava', continent: 'Europe', cities: ['Košice', 'Prešov', 'Žilina'] },
  { id: '112', isoAlpha2: 'by', name: 'Belarus', capital: 'Minsk', continent: 'Europe', cities: ['Gomel', 'Brest', 'Grodno'] },
  { id: '440', isoAlpha2: 'lt', name: 'Lithuania', capital: 'Vilnius', continent: 'Europe', cities: ['Kaunas', 'Klaipėda', 'Šiauliai'] },
  { id: '428', isoAlpha2: 'lv', name: 'Latvia', capital: 'Riga', continent: 'Europe', cities: ['Daugavpils', 'Liepāja', 'Jūrmala'] },
  { id: '233', isoAlpha2: 'ee', name: 'Estonia', capital: 'Tallinn', continent: 'Europe', cities: ['Tartu', 'Narva', 'Pärnu'] },

  // Asia
  { id: '392', isoAlpha2: 'jp', name: 'Japan', capital: 'Tokyo', continent: 'Asia', cities: ['Kyoto', 'Osaka', 'Sapporo'] },
  { id: '410', isoAlpha2: 'kr', name: 'South Korea', capital: 'Seoul', continent: 'Asia', cities: ['Busan', 'Incheon', 'Daegu'] },
  { id: '156', isoAlpha2: 'cn', name: 'China', capital: 'Beijing', continent: 'Asia', cities: ['Shanghai', 'Chengdu', 'Xi’an'] },
  { id: '356', isoAlpha2: 'in', name: 'India', capital: 'New Delhi', continent: 'Asia', cities: ['Mumbai', 'Bengaluru', 'Jaipur'] },
  { id: '360', isoAlpha2: 'id', name: 'Indonesia', capital: 'Jakarta', continent: 'Asia', cities: ['Surabaya', 'Bandung', 'Denpasar'] },
  { id: '764', isoAlpha2: 'th', name: 'Thailand', capital: 'Bangkok', continent: 'Asia', cities: ['Chiang Mai', 'Phuket', 'Pattaya'] },
  { id: '704', isoAlpha2: 'vn', name: 'Vietnam', capital: 'Hanoi', continent: 'Asia', cities: ['Ho Chi Minh City', 'Da Nang', 'Huế'] },
  { id: '608', isoAlpha2: 'ph', name: 'Philippines', capital: 'Manila', continent: 'Asia', cities: ['Cebu City', 'Davao City', 'Baguio'] },
  { id: '458', isoAlpha2: 'my', name: 'Malaysia', capital: 'Kuala Lumpur', continent: 'Asia', cities: ['George Town', 'Johor Bahru', 'Kota Kinabalu'] },
  { id: '586', isoAlpha2: 'pk', name: 'Pakistan', capital: 'Islamabad', continent: 'Asia', cities: ['Karachi', 'Lahore', 'Peshawar'] },
  { id: '050', isoAlpha2: 'bd', name: 'Bangladesh', capital: 'Dhaka', continent: 'Asia', cities: ['Chittagong', 'Sylhet', 'Khulna'] },
  { id: '144', isoAlpha2: 'lk', name: 'Sri Lanka', capital: 'Sri Jayawardenepura Kotte', continent: 'Asia', cities: ['Colombo', 'Kandy', 'Galle'] },
  { id: '524', isoAlpha2: 'np', name: 'Nepal', capital: 'Kathmandu', continent: 'Asia', cities: ['Pokhara', 'Lalitpur', 'Biratnagar'] },
  { id: '398', isoAlpha2: 'kz', name: 'Kazakhstan', capital: 'Astana', continent: 'Asia', cities: ['Almaty', 'Shymkent', 'Karaganda'] },
  { id: '860', isoAlpha2: 'uz', name: 'Uzbekistan', capital: 'Tashkent', continent: 'Asia', cities: ['Samarkand', 'Bukhara', 'Khiva'] },
  { id: '364', isoAlpha2: 'ir', name: 'Iran', capital: 'Tehran', continent: 'Asia', cities: ['Isfahan', 'Shiraz', 'Mashhad'] },
  { id: '368', isoAlpha2: 'iq', name: 'Iraq', capital: 'Baghdad', continent: 'Asia', cities: ['Basra', 'Erbil', 'Mosul'] },
  { id: '682', isoAlpha2: 'sa', name: 'Saudi Arabia', capital: 'Riyadh', continent: 'Asia', cities: ['Jeddah', 'Mecca', 'Dammam'] },
  { id: '784', isoAlpha2: 'ae', name: 'United Arab Emirates', capital: 'Abu Dhabi', continent: 'Asia', cities: ['Dubai', 'Sharjah', 'Al Ain'] },
  { id: '634', isoAlpha2: 'qa', name: 'Qatar', capital: 'Doha', continent: 'Asia', cities: ['Al Wakrah', 'Al Khor', 'Lusail'] },
  { id: '376', isoAlpha2: 'il', name: 'Israel', capital: 'Jerusalem', continent: 'Asia', cities: ['Tel Aviv', 'Haifa', 'Eilat'] },
  { id: '400', isoAlpha2: 'jo', name: 'Jordan', capital: 'Amman', continent: 'Asia', cities: ['Aqaba', 'Irbid', 'Zarqa'] },
  { id: '496', isoAlpha2: 'mn', name: 'Mongolia', capital: 'Ulaanbaatar', continent: 'Asia', cities: ['Erdenet', 'Darkhan', 'Choibalsan'] },
  { id: '104', isoAlpha2: 'mm', name: 'Myanmar', capital: 'Naypyidaw', continent: 'Asia', cities: ['Yangon', 'Mandalay', 'Bagan'] },
  { id: '116', isoAlpha2: 'kh', name: 'Cambodia', capital: 'Phnom Penh', continent: 'Asia', cities: ['Siem Reap', 'Battambang', 'Sihanoukville'] },
  { id: '792', isoAlpha2: 'tr', name: 'Turkey', capital: 'Ankara', continent: 'Asia', cities: ['Istanbul', 'İzmir', 'Antalya'] },

  // Africa
  { id: '818', isoAlpha2: 'eg', name: 'Egypt', capital: 'Cairo', continent: 'Africa', cities: ['Alexandria', 'Luxor', 'Aswan'] },
  { id: '504', isoAlpha2: 'ma', name: 'Morocco', capital: 'Rabat', continent: 'Africa', cities: ['Marrakech', 'Casablanca', 'Fez'] },
  { id: '012', isoAlpha2: 'dz', name: 'Algeria', capital: 'Algiers', continent: 'Africa', cities: ['Oran', 'Constantine', 'Annaba'] },
  { id: '788', isoAlpha2: 'tn', name: 'Tunisia', capital: 'Tunis', continent: 'Africa', cities: ['Sfax', 'Sousse', 'Kairouan'] },
  { id: '566', isoAlpha2: 'ng', name: 'Nigeria', capital: 'Abuja', continent: 'Africa', cities: ['Lagos', 'Kano', 'Ibadan'] },
  { id: '288', isoAlpha2: 'gh', name: 'Ghana', capital: 'Accra', continent: 'Africa', cities: ['Kumasi', 'Tamale', 'Takoradi'] },
  { id: '686', isoAlpha2: 'sn', name: 'Senegal', capital: 'Dakar', continent: 'Africa', cities: ['Saint-Louis', 'Thiès', 'Touba'] },
  { id: '404', isoAlpha2: 'ke', name: 'Kenya', capital: 'Nairobi', continent: 'Africa', cities: ['Mombasa', 'Kisumu', 'Eldoret'] },
  { id: '834', isoAlpha2: 'tz', name: 'Tanzania', capital: 'Dodoma', continent: 'Africa', cities: ['Dar es Salaam', 'Arusha', 'Mwanza'] },
  { id: '231', isoAlpha2: 'et', name: 'Ethiopia', capital: 'Addis Ababa', continent: 'Africa', cities: ['Gondar', 'Dire Dawa', 'Bahir Dar'] },
  { id: '710', isoAlpha2: 'za', name: 'South Africa', capital: 'Pretoria', continent: 'Africa', cities: ['Cape Town', 'Johannesburg', 'Durban'] },
  { id: '516', isoAlpha2: 'na', name: 'Namibia', capital: 'Windhoek', continent: 'Africa', cities: ['Swakopmund', 'Walvis Bay', 'Lüderitz'] },
  { id: '072', isoAlpha2: 'bw', name: 'Botswana', capital: 'Gaborone', continent: 'Africa', cities: ['Francistown', 'Maun', 'Kasane'] },
  { id: '716', isoAlpha2: 'zw', name: 'Zimbabwe', capital: 'Harare', continent: 'Africa', cities: ['Bulawayo', 'Victoria Falls', 'Mutare'] },
  { id: '450', isoAlpha2: 'mg', name: 'Madagascar', capital: 'Antananarivo', continent: 'Africa', cities: ['Toamasina', 'Antsirabe', 'Mahajanga'] },
  { id: '024', isoAlpha2: 'ao', name: 'Angola', capital: 'Luanda', continent: 'Africa', cities: ['Huambo', 'Lobito', 'Benguela'] },
  { id: '180', isoAlpha2: 'cd', name: 'DR Congo', capital: 'Kinshasa', continent: 'Africa', cities: ['Lubumbashi', 'Mbuji-Mayi', 'Goma'] },
  { id: '120', isoAlpha2: 'cm', name: 'Cameroon', capital: 'Yaoundé', continent: 'Africa', cities: ['Douala', 'Bamenda', 'Garoua'] },
  { id: '800', isoAlpha2: 'ug', name: 'Uganda', capital: 'Kampala', continent: 'Africa', cities: ['Entebbe', 'Jinja', 'Gulu'] },
  { id: '729', isoAlpha2: 'sd', name: 'Sudan', capital: 'Khartoum', continent: 'Africa', cities: ['Omdurman', 'Port Sudan', 'Kassala'] },
  { id: '466', isoAlpha2: 'ml', name: 'Mali', capital: 'Bamako', continent: 'Africa', cities: ['Timbuktu', 'Sikasso', 'Mopti'] },
  { id: '508', isoAlpha2: 'mz', name: 'Mozambique', capital: 'Maputo', continent: 'Africa', cities: ['Beira', 'Nampula', 'Pemba'] },

  // North America
  { id: '840', isoAlpha2: 'us', name: 'United States', capital: 'Washington, D.C.', continent: 'North America', cities: ['Chicago', 'New York', 'San Francisco'] },
  { id: '124', isoAlpha2: 'ca', name: 'Canada', capital: 'Ottawa', continent: 'North America', cities: ['Toronto', 'Vancouver', 'Montreal'] },
  { id: '484', isoAlpha2: 'mx', name: 'Mexico', capital: 'Mexico City', continent: 'North America', cities: ['Guadalajara', 'Monterrey', 'Cancún'] },
  { id: '192', isoAlpha2: 'cu', name: 'Cuba', capital: 'Havana', continent: 'North America', cities: ['Santiago de Cuba', 'Trinidad', 'Varadero'] },
  { id: '388', isoAlpha2: 'jm', name: 'Jamaica', capital: 'Kingston', continent: 'North America', cities: ['Montego Bay', 'Ocho Rios', 'Negril'] },
  { id: '332', isoAlpha2: 'ht', name: 'Haiti', capital: 'Port-au-Prince', continent: 'North America', cities: ['Cap-Haïtien', 'Jacmel', 'Les Cayes'] },
  { id: '214', isoAlpha2: 'do', name: 'Dominican Republic', capital: 'Santo Domingo', continent: 'North America', cities: ['Santiago', 'Punta Cana', 'Puerto Plata'] },
  { id: '320', isoAlpha2: 'gt', name: 'Guatemala', capital: 'Guatemala City', continent: 'North America', cities: ['Antigua Guatemala', 'Quetzaltenango', 'Flores'] },
  { id: '188', isoAlpha2: 'cr', name: 'Costa Rica', capital: 'San José', continent: 'North America', cities: ['Liberia', 'Limón', 'Alajuela'] },
  { id: '591', isoAlpha2: 'pa', name: 'Panama', capital: 'Panama City', continent: 'North America', cities: ['Colón', 'David', 'Boquete'] },
  { id: '340', isoAlpha2: 'hn', name: 'Honduras', capital: 'Tegucigalpa', continent: 'North America', cities: ['San Pedro Sula', 'La Ceiba', 'Comayagua'] },
  { id: '558', isoAlpha2: 'ni', name: 'Nicaragua', capital: 'Managua', continent: 'North America', cities: ['Granada', 'León', 'Masaya'] },

  // South America
  { id: '076', isoAlpha2: 'br', name: 'Brazil', capital: 'Brasília', continent: 'South America', cities: ['Rio de Janeiro', 'São Paulo', 'Salvador'] },
  { id: '032', isoAlpha2: 'ar', name: 'Argentina', capital: 'Buenos Aires', continent: 'South America', cities: ['Córdoba', 'Mendoza', 'Bariloche'] },
  { id: '152', isoAlpha2: 'cl', name: 'Chile', capital: 'Santiago', continent: 'South America', cities: ['Valparaíso', 'Concepción', 'Antofagasta'] },
  { id: '170', isoAlpha2: 'co', name: 'Colombia', capital: 'Bogotá', continent: 'South America', cities: ['Medellín', 'Cartagena', 'Cali'] },
  { id: '604', isoAlpha2: 'pe', name: 'Peru', capital: 'Lima', continent: 'South America', cities: ['Cusco', 'Arequipa', 'Trujillo'] },
  { id: '218', isoAlpha2: 'ec', name: 'Ecuador', capital: 'Quito', continent: 'South America', cities: ['Guayaquil', 'Cuenca', 'Manta'] },
  { id: '068', isoAlpha2: 'bo', name: 'Bolivia', capital: 'Sucre', continent: 'South America', cities: ['La Paz', 'Santa Cruz', 'Cochabamba'] },
  { id: '862', isoAlpha2: 've', name: 'Venezuela', capital: 'Caracas', continent: 'South America', cities: ['Maracaibo', 'Valencia', 'Mérida'] },
  { id: '858', isoAlpha2: 'uy', name: 'Uruguay', capital: 'Montevideo', continent: 'South America', cities: ['Punta del Este', 'Salto', 'Colonia'] },
  { id: '600', isoAlpha2: 'py', name: 'Paraguay', capital: 'Asunción', continent: 'South America', cities: ['Ciudad del Este', 'Encarnación', 'Luque'] },

  // Oceania
  { id: '036', isoAlpha2: 'au', name: 'Australia', capital: 'Canberra', continent: 'Oceania', cities: ['Sydney', 'Melbourne', 'Perth'] },
  { id: '554', isoAlpha2: 'nz', name: 'New Zealand', capital: 'Wellington', continent: 'Oceania', cities: ['Auckland', 'Christchurch', 'Queenstown'] },
  { id: '598', isoAlpha2: 'pg', name: 'Papua New Guinea', capital: 'Port Moresby', continent: 'Oceania', cities: ['Lae', 'Mount Hagen', 'Madang'] },
  { id: '242', isoAlpha2: 'fj', name: 'Fiji', capital: 'Suva', continent: 'Oceania', cities: ['Nadi', 'Lautoka', 'Labasa'] },
  { id: '090', isoAlpha2: 'sb', name: 'Solomon Islands', capital: 'Honiara', continent: 'Oceania', cities: ['Gizo', 'Auki', 'Noro'] },
];
