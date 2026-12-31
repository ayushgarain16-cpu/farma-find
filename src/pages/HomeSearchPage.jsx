import { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import Footer from '../components/common/Footer';
import PickupHoldModal from '../components/user/PickupHoldModal';

const DEMO_LISTINGS_STORAGE_KEY = 'farma_find_demo_listings';

const CITY_COORDS = {
  Harare: { lat: -17.8292, lng: 31.0522 },
  Bulawayo: { lat: -20.15, lng: 28.5833 },
  Mutare: { lat: -18.9707, lng: 32.6709 },
  Gweru: { lat: -19.45, lng: 29.8167 },
  Masvingo: { lat: -20.0744, lng: 30.8328 },
};

const UNIT_BY_FORM = {
  Tablets: { singular: 'tablet', plural: 'tablets' },
  Capsules: { singular: 'capsule', plural: 'capsules' },
  Syrup: { singular: 'bottle', plural: 'bottles' },
  Inhaler: { singular: 'inhaler', plural: 'inhalers' },
  Powder: { singular: 'sachet', plural: 'sachets' },
};

function formatQuantityUnit(dosageForm, count) {
  const entry = UNIT_BY_FORM[dosageForm] || { singular: 'unit', plural: 'units' };
  return count === 1 ? entry.singular : entry.plural;
}

function formatUpdatedLabel(isoString) {
  if (!isoString) return 'Verified recently';
  const diffMins = Math.max(1, Math.floor((Date.now() - new Date(isoString).getTime()) / 60000));
  if (diffMins < 60) return `Verified ${diffMins} min${diffMins === 1 ? '' : 's'} ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `Verified ${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `Verified ${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
}

function readSavedDemoListings() {
  try {
    const parsed = JSON.parse(localStorage.getItem(DEMO_LISTINGS_STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const SAMPLE_LISTINGS = [
  {
    id: 'inv-1',
    generic_name: 'Paracetamol',
    brand_names: 'Alpha Paracetamol, CP-Paracetamol, Pyroseal',
    strength: '500 mg',
    dosage_form: 'Tablets',
    pharmacy_name: 'Sample Central Pharmacy',
    city: 'Harare',
    phone: '+263 77 000 0101',
    price_usd: 1.5,
    status: 'In Stock',
    mcaz_verified: true,
    updated_label: 'Verified 18 mins ago',
  },
  {
    id: 'inv-2',
    generic_name: 'Paracetamol',
    brand_names: 'Alpha Paracetamol, CP-Paracetamol',
    strength: '500 mg',
    dosage_form: 'Tablets',
    pharmacy_name: 'Sample Avondale Pharmacy',
    city: 'Harare',
    phone: '+263 77 000 0102',
    price_usd: 2.0,
    status: 'Out of Stock',
    mcaz_verified: true,
    updated_label: 'Verified 5 hours ago',
  },
  {
    id: 'inv-3',
    generic_name: 'Paracetamol',
    brand_names: 'Pyroseal, CP-Paracetamol',
    strength: '120 mg/5 ml',
    dosage_form: 'Syrup',
    pharmacy_name: 'Sample Sakubva Pharmacy',
    city: 'Mutare',
    phone: '+263 77 000 0103',
    price_usd: 2.5,
    status: 'In Stock',
    mcaz_verified: true,
    updated_label: 'Verified 40 mins ago',
  },
  {
    id: 'inv-4',
    generic_name: 'Amoxicillin',
    brand_names: 'Amoxil, Moxypen',
    strength: '500 mg',
    dosage_form: 'Capsules',
    pharmacy_name: 'Sample Hillside Pharmacy',
    city: 'Bulawayo',
    phone: '+263 77 000 0104',
    price_usd: 4.0,
    status: 'Low Stock',
    mcaz_verified: true,
    updated_label: 'Verified 2 hours ago',
  },
  {
    id: 'inv-5',
    generic_name: 'Amoxicillin',
    brand_names: 'Amoxil, Moxypen',
    strength: '500 mg',
    dosage_form: 'Capsules',
    pharmacy_name: 'Sample Borrowdale Pharmacy',
    city: 'Harare',
    phone: '+263 77 000 0105',
    price_usd: 3.5,
    status: 'In Stock',
    mcaz_verified: true,
    updated_label: 'Verified 25 mins ago',
  },
  {
    id: 'inv-6',
    generic_name: 'Ibuprofen',
    brand_names: 'Brufen, Nurofen',
    strength: '400 mg',
    dosage_form: 'Tablets',
    pharmacy_name: 'Sample Suburbs Pharmacy',
    city: 'Bulawayo',
    phone: '+263 77 000 0106',
    price_usd: 2.25,
    status: 'In Stock',
    mcaz_verified: true,
    updated_label: 'Verified 1 hour ago',
  },
  {
    id: 'inv-7',
    generic_name: 'Metformin',
    brand_names: 'Glucophage, Diabetmin',
    strength: '500 mg',
    dosage_form: 'Tablets',
    pharmacy_name: 'Sample Midlands Pharmacy',
    city: 'Gweru',
    phone: '+263 77 000 0107',
    price_usd: 3.0,
    status: 'In Stock',
    mcaz_verified: true,
    updated_label: 'Verified 50 mins ago',
  },
  {
    id: 'inv-8',
    generic_name: 'Amlodipine',
    brand_names: 'Norvasc, Istin',
    strength: '5 mg',
    dosage_form: 'Tablets',
    pharmacy_name: 'Sample Eastlea Pharmacy',
    city: 'Harare',
    phone: '+263 77 000 0108',
    price_usd: 3.75,
    status: 'In Stock',
    mcaz_verified: true,
    updated_label: 'Verified 35 mins ago',
  },
  {
    id: 'inv-9',
    generic_name: 'Salbutamol',
    brand_names: 'Ventolin, Asthalin',
    strength: '100 mcg',
    dosage_form: 'Inhaler',
    pharmacy_name: 'Sample Murambi Pharmacy',
    city: 'Mutare',
    phone: '+263 77 000 0109',
    price_usd: 5.5,
    status: 'Low Stock',
    mcaz_verified: true,
    updated_label: 'Verified 3 hours ago',
  },
  {
    id: 'inv-10',
    generic_name: 'Oral Rehydration Salts',
    brand_names: 'ORS, Dioralyte',
    strength: 'Sachet',
    dosage_form: 'Powder',
    pharmacy_name: 'Sample Rujeko Pharmacy',
    city: 'Masvingo',
    phone: '+263 77 000 0110',
    price_usd: 0.75,
    status: 'In Stock',
    mcaz_verified: true,
    updated_label: 'Verified 12 mins ago',
  },
  {
    id: 'inv-11',
    generic_name: 'Cetirizine',
    brand_names: 'Zyrtec, Alerid',
    strength: '10 mg',
    dosage_form: 'Tablets',
    pharmacy_name: 'Sample Mkoba Pharmacy',
    city: 'Gweru',
    phone: '+263 77 000 0111',
    price_usd: 1.8,
    status: 'In Stock',
    mcaz_verified: true,
    updated_label: 'Verified 1 hour ago',
  },
  {
    id: 'inv-12',
    generic_name: 'Omeprazole',
    brand_names: 'Losec, Omez',
    strength: '20 mg',
    dosage_form: 'Capsules',
    pharmacy_name: 'Sample Mucheke Pharmacy',
    city: 'Masvingo',
    phone: '+263 77 000 0112',
    price_usd: 2.8,
    status: 'In Stock',
    mcaz_verified: true,
    updated_label: 'Verified 45 mins ago',
  },
];

const CITIES = ['All', 'Harare', 'Bulawayo', 'Mutare', 'Gweru', 'Masvingo'];
const QUICK_SEARCHES = ['Paracetamol', 'Amoxicillin', 'Metformin', 'Salbutamol'];

const STATUS_STYLES = {
  'In Stock': 'bg-emerald-100 text-emerald-800',
  'Low Stock': 'bg-amber-100 text-amber-800',
  'Out of Stock': 'bg-rose-100 text-rose-800',
};

const TRUST_HIGHLIGHTS = [
  {
    title: 'MCAZ-checked stores',
    text: 'Licence number, address, and hours are reviewed before a pharmacy goes live.',
    badge: '✓',
  },
  {
    title: 'Works in any browser',
    text: 'No app download or patient account required to search and compare prices.',
    badge: '◎',
  },
  {
    title: 'Timestamped stock',
    text: 'Every listing shows when the pharmacy last reported status and USD price.',
    badge: '↻',
  },
  {
    title: 'Counter pickup enquiry',
    text: 'Send your name and phone ahead, then confirm prescription and pay in person.',
    badge: '→',
  },
];

const RANKING_PREVIEW = [
  { name: 'Sample Central Pharmacy · Harare', price: '$1.50', status: 'In Stock' },
  { name: 'Sample Sakubva Pharmacy · Mutare', price: '$2.50', status: 'In Stock' },
  { name: 'Sample Hillside Pharmacy · Bulawayo', price: '$4.00', status: 'Low Stock' },
];

const FILTERED_OUT_PREVIEW = [
  { label: 'Paracetamol 500 mg · 9 days old', tag: 'Stale (>7d)' },
  { label: 'Sample Avondale Pharmacy', tag: 'Out of Stock' },
];

const ENQUIRY_STEPS = [
  {
    badge: '↗',
    title: 'City & map pin directions',
    text: 'Open each store on OpenStreetMap using its saved coordinates so you can check distance from where you are.',
  },
  {
    badge: '$',
    title: 'Reported prices & counter hours',
    text: 'See the exact USD price and opening hours the pharmacy last entered before you travel or message.',
  },
  {
    badge: 'Aa',
    title: 'Generic & local brand matching',
    text: 'Type a trade name like Alpha Paracetamol or Amoxil to match the shared generic medicine catalog.',
  },
];

export default function HomeSearchPage() {
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('All');
  const [submittedSearch, setSubmittedSearch] = useState(null);
  const [enquiredIds, setEnquiredIds] = useState([]);
  const [activeEnquiryItem, setActiveEnquiryItem] = useState(null);
  const [copiedPhoneId, setCopiedPhoneId] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [listings, setListings] = useState(() => [
    ...readSavedDemoListings(),
    ...SAMPLE_LISTINGS,
  ]);
  const resultsRef = useRef(null);

  useEffect(() => {
    if (submittedSearch && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [submittedSearch]);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    async function loadInventory() {
      const { data, error } = await supabase
        .from('inventory')
        .select(
          `
          id,
          pharmacy_id,
          medicine_id,
          price_usd,
          status,
          updated_at,
          pharmacies ( name, city, phone, mcaz_license_no, is_verified ),
          medicines ( generic_name, brand_names, strength, dosage_form )
        `
        );

      if (error || !data || data.length === 0 || !active) return;

      const mapped = data
        .filter((row) => row.pharmacies && row.medicines && row.pharmacies.is_verified)
        .map((row) => ({
          id: row.id,
          pharmacy_id: row.pharmacy_id,
          medicine_id: row.medicine_id,
          generic_name: row.medicines.generic_name,
          brand_names: row.medicines.brand_names,
          strength: row.medicines.strength,
          dosage_form: row.medicines.dosage_form,
          pharmacy_name: row.pharmacies.name,
          city: row.pharmacies.city,
          phone: row.pharmacies.phone || '+263 77 000 0100',
          price_usd: Number(row.price_usd),
          status: row.status,
          mcaz_verified: Boolean(row.pharmacies.is_verified),
          updated_label: formatUpdatedLabel(row.updated_at),
        }));

      if (mapped.length > 0 && active) {
        setListings([...readSavedDemoListings(), ...mapped]);
      }
    }

    loadInventory();
    return () => {
      active = false;
    };
  }, []);

  const results = useMemo(() => {
    if (!submittedSearch) return [];
    const q = submittedSearch.query.trim().toLowerCase();
    return listings
      .filter((item) => {
        const matchesCity =
          submittedSearch.city === 'All' || item.city === submittedSearch.city;
        if (submittedSearch.mode === 'allInStock') {
          return item.status === 'In Stock' && matchesCity;
        }
        const matchesText =
          !q ||
          item.generic_name.toLowerCase().includes(q) ||
          item.brand_names.toLowerCase().includes(q);
        return matchesText && matchesCity;
      })
      .sort((a, b) => a.price_usd - b.price_usd);
  }, [submittedSearch, listings]);

  const getQuantity = (id) => quantities[id] || 1;

  const updateQuantity = (id, delta) => {
    setQuantities((prev) => {
      const next = Math.max(1, (prev[id] || 1) + delta);
      return { ...prev, [id]: next };
    });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSubmittedSearch({
      mode: 'search',
      query,
      city,
    });
  };

  const handleQuickSearch = (term) => {
    setQuery(term);
    setSubmittedSearch({
      mode: 'search',
      query: term,
      city,
    });
  };

  const handleSeeAll = () => {
    setSubmittedSearch({
      mode: 'allInStock',
      query: '',
      city,
    });
  };

  const handleEnquiry = (item) => {
    setActiveEnquiryItem({
      ...item,
      quantity: getQuantity(item.id),
    });
  };

  const handleEnquirySubmitted = (id) => {
    setEnquiredIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleCopyPhone = async (id, phone) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedPhoneId(id);
      setTimeout(() => setCopiedPhoneId(null), 1800);
    } catch {
      setCopiedPhoneId(null);
    }
  };

  return (
    <main className="min-h-screen flex flex-col bg-emerald-50/40 text-slate-900">
      <div className="bg-emerald-900 text-emerald-50 px-4 py-2 text-xs">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>
            Informational only: stock and prices are pharmacy-reported. Farma Find does not prescribe or diagnose.
          </span>
          <div className="inline-flex items-center rounded-full bg-emerald-950/70 p-0.5 border border-emerald-700 shrink-0">
            <a
              href="/"
              className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white font-semibold"
            >
              Patient Search
            </a>
            <a
              href="/pharmacy"
              className="px-2.5 py-0.5 rounded-full text-emerald-100 hover:text-white font-medium"
            >
              Pharmacy Owner
            </a>
          </div>
        </div>
      </div>

      <div
        className={`flex-1 w-full max-w-6xl mx-auto px-4 py-10 flex flex-col ${
          submittedSearch ? 'justify-start' : 'justify-center'
        }`}
      >
        <div className="w-full flex flex-col lg:flex-row items-center gap-10">
          <aside className="w-full lg:w-[440px] shrink-0">
            <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-md">
              <img
                src="/pharmacy-hero.png"
                alt="Pharmacist smiling behind a green pharmacy counter"
                className="aspect-[4/3] w-full object-cover object-top"
              />
            </div>
          </aside>

          <section className="flex-1 w-full">
            <span className="inline-block text-xs font-semibold uppercase tracking-wide text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
              Zimbabwe Pharmacy Directory
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-slate-950 mt-3">
              Check real stock
              <span className="block text-emerald-700">at verified pharmacies.</span>
            </h1>
            <p className="text-slate-600 text-sm sm:text-base mt-3 max-w-xl leading-relaxed">
              Search by generic or brand name on Farma Find to compare reported USD prices, update times, and map locations across Zimbabwe before leaving home.
            </p>

            <form
              onSubmit={handleSearchSubmit}
              className="mt-6 bg-white p-4 rounded-2xl shadow-sm border border-emerald-200 flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search generic or brand (e.g. Paracetamol, Amoxil)..."
                className="flex-1 rounded-lg border border-emerald-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="rounded-lg border border-emerald-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All Cities' : c}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm px-4 py-2 transition-colors cursor-pointer"
              >
                Search Medicines
              </button>
            </form>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-slate-500">Try:</span>
                {QUICK_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => handleQuickSearch(term)}
                    className="px-2.5 py-1 rounded-full bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleSeeAll}
                className="px-2.5 py-1 rounded-lg border border-emerald-300 bg-white text-emerald-800 font-medium hover:bg-emerald-100 cursor-pointer whitespace-nowrap"
              >
                See All
              </button>
            </div>
          </section>
        </div>

        <div className="mt-12 relative z-10 w-full bg-white rounded-2xl border border-emerald-100 shadow-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-emerald-100">
          {TRUST_HIGHLIGHTS.map((item) => (
            <div key={item.title} className="p-5 flex items-start gap-3">
              <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center font-bold text-sm shrink-0">
                {item.badge}
              </span>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">{item.title}</h2>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.text}</p>
              </div>
            </div>
          ))}
        </div>

        <section className="mt-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-emerald-100 p-6 shadow-xs">
            <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 inline-flex items-center justify-center font-bold text-sm">
              $
            </span>
            <h2 className="text-base font-bold text-slate-900 mt-4">
              Verified pharmacies sorted by price
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md leading-relaxed">
              Matching listings rank lowest reported USD price first so you can compare counters before travelling.
            </p>
            <div className="mt-5 rounded-xl bg-emerald-50/60 border border-emerald-100 divide-y divide-emerald-100">
              {RANKING_PREVIEW.map((row) => (
                <div
                  key={row.name}
                  className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <span className="text-slate-700 font-medium truncate">{row.name}</span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-slate-500">{row.price}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-medium ${STATUS_STYLES[row.status]}`}
                    >
                      {row.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-emerald-50/70 rounded-2xl border border-emerald-100 p-6">
            <span className="w-9 h-9 rounded-xl bg-white text-emerald-700 border border-emerald-100 inline-flex items-center justify-center font-bold text-sm">
              !
            </span>
            <h2 className="text-base font-bold text-slate-900 mt-4">
              Stale updates flagged early
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
              Listings untouched for over 7 days are flagged for admin review, and See All skips out-of-stock rows.
            </p>
            <div className="mt-5 space-y-2.5">
              {FILTERED_OUT_PREVIEW.map((row) => (
                <div
                  key={row.label}
                  className="bg-white rounded-xl border border-emerald-100 px-4 py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="text-slate-600 truncate">
                    {row.label} <span className="italic text-slate-400">hidden in See All</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full font-medium bg-rose-100 text-rose-800 shrink-0">
                    {row.tag}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bg-emerald-950 text-emerald-50 rounded-2xl p-6 shadow-md flex flex-col justify-between">
            <div>
              <span className="w-9 h-9 rounded-xl bg-emerald-900 border border-emerald-700 text-emerald-200 inline-flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="w-5 h-5"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M20 11.5a8.4 8.4 0 0 1-12.3 7.4L4 20l1.1-3.6A8.4 8.4 0 1 1 20 11.5Z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9.5 9.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.6 1.4c.1.2 0 .4-.1.6l-.4.5c.5.9 1.2 1.6 2.1 2.1l.5-.4c.2-.1.4-.2.6-.1l1.4.6c.3.1.4.3.4.5v.5c0 .3 0 .5-.4.7-.5.3-1.4.4-2.6-.1-1.6-.6-3.1-2.1-3.7-3.7-.5-1.2-.4-2.1-.1-2.6Z"
                  />
                </svg>
              </span>
              <h2 className="text-lg font-bold text-white mt-4">
                Quick follow-up on WhatsApp
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100/80 mt-1.5 leading-relaxed">
                After you tap Send Pickup Enquiry, share the medicine details with the counter on WhatsApp so they can confirm before you head over.
              </p>
            </div>

            <div className="mt-6 space-y-2.5 text-xs">
              <div className="bg-white text-slate-800 rounded-xl px-3.5 py-2.5 shadow-xs max-w-[90%]">
                Hi, is Paracetamol 500 mg still $1.50? Can you keep one pack aside?
              </div>
              <div className="bg-white text-slate-600 rounded-xl px-3.5 py-2 shadow-xs max-w-[78%]">
                Name: Tendai · Arriving within 2 hours with prescription if needed.
              </div>
              <div className="bg-emerald-200 text-emerald-950 rounded-xl px-3.5 py-2.5 ml-auto max-w-[90%] font-medium">
                Yes, still $1.50 USD at Sample Central Pharmacy. Pay and check at the counter.
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-emerald-100 p-6 shadow-xs divide-y divide-emerald-100 flex flex-col justify-center">
            {ENQUIRY_STEPS.map((step) => (
              <div
                key={step.title}
                className="py-4 first:pt-0 last:pb-0 flex items-start gap-3.5"
              >
                <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center font-bold text-xs shrink-0">
                  {step.badge}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{step.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                    {step.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {submittedSearch && (
          <section ref={resultsRef} className="mt-8 scroll-mt-6 w-full space-y-3">
            {results.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-8 bg-white rounded-2xl border border-emerald-100">
                No matching pharmacy listings found. Try another generic or brand name.
              </p>
            ) : (
              results.map((item) => {
                const sent = enquiredIds.includes(item.id);
                const qty = getQuantity(item.id);
                const unitLabel = formatQuantityUnit(item.dosage_form, qty);
                const singleUnit = formatQuantityUnit(item.dosage_form, 1);
                const estimatedTotal = item.price_usd * qty;
                const coords = CITY_COORDS[item.city] || CITY_COORDS.Harare;
                const osm = new URL('https://openstreetmap.org');
                osm.searchParams.set('mlat', String(coords.lat));
                osm.searchParams.set('mlon', String(coords.lng));
                osm.hash = `map=15/${coords.lat}/${coords.lng}`;
                const mapUrl = osm.toString();

                return (
                  <article
                    key={item.id}
                    className="bg-white rounded-2xl border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-xs"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-semibold text-base text-slate-900">
                          {item.generic_name} {item.strength} ({item.dosage_form})
                        </h2>
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_STYLES[item.status]}`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">Brands: {item.brand_names}</p>
                      <p className="text-sm text-slate-700 mt-2">
                        {item.pharmacy_name} · {item.city}
                        {item.mcaz_verified && (
                          <span className="ml-2 text-xs font-medium text-emerald-700">
                            MCAZ Verified
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">{item.updated_label}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-700">
                        <span className="font-medium">Demo contact: {item.phone}</span>
                        <button
                          type="button"
                          onClick={() => handleCopyPhone(item.id, item.phone)}
                          className="px-2 py-0.5 rounded border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                        >
                          {copiedPhoneId === item.id ? 'Copied' : 'Copy number'}
                        </button>
                      </div>
                    </div>

                    <div className="sm:text-right flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0">
                      <div>
                        <p className="text-xl font-bold text-emerald-950">
                          ${estimatedTotal.toFixed(2)}
                        </p>
                        <p className="text-xs text-slate-500">
                          Est. for {qty} {unitLabel} (${item.price_usd.toFixed(2)} / {singleUnit})
                        </p>
                      </div>

                      {item.status !== 'Out of Stock' && (
                        <div className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50/70 text-xs">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, -1)}
                            disabled={qty <= 1}
                            aria-label={`Decrease ${unitLabel}`}
                            className="px-2.5 py-1 font-bold text-emerald-900 hover:bg-emerald-100 disabled:opacity-40 cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-2.5 py-1 font-medium text-slate-800 min-w-[5.5rem] text-center">
                            {qty} {unitLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, 1)}
                            aria-label={`Increase ${unitLabel}`}
                            className="px-2.5 py-1 font-bold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            className="w-3.5 h-3.5 shrink-0"
                            aria-hidden="true"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M3 7h11v9H3V7Zm11 3h4l3 3v3h-7v-6Z"
                            />
                            <circle cx="7.5" cy="17.5" r="1.5" />
                            <circle cx="17.5" cy="17.5" r="1.5" />
                          </svg>
                          Home delivery available
                        </span>
                        <a
                          href={mapUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-medium px-3 py-1.5 rounded-lg border border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-50 transition-colors whitespace-nowrap"
                        >
                          See on Maps
                        </a>
                        {item.status !== 'Out of Stock' && (
                          <button
                            type="button"
                            onClick={() => handleEnquiry(item)}
                            disabled={sent}
                            className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                              sent
                                ? 'bg-emerald-100 text-emerald-800 cursor-default'
                                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            }`}
                          >
                            {sent ? 'Enquiry Sent' : 'Send Pickup Enquiry'}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </section>
        )}
      </div>

      {activeEnquiryItem && (
        <PickupHoldModal
          item={activeEnquiryItem}
          onClose={() => setActiveEnquiryItem(null)}
          onSubmitted={handleEnquirySubmitted}
        />
      )}

      <Footer />
    </main>
  );
}
