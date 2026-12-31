import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import Footer from '../components/common/Footer';

const CITIES = ['Harare', 'Bulawayo', 'Mutare', 'Gweru', 'Masvingo'];
const DOSAGE_FORMS = ['Tablets', 'Capsules', 'Syrup', 'Inhaler', 'Powder'];
const STOCK_STATUSES = ['In Stock', 'Low Stock', 'Out of Stock'];
const DEMO_STORAGE_KEY = 'farma_find_demo_listings';
const DEMO_SHOP_KEY = 'farma_find_demo_pharmacy';

const STATUS_STYLES = {
  'In Stock': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  'Low Stock': 'bg-amber-100 text-amber-800 border-amber-200',
  'Out of Stock': 'bg-rose-100 text-rose-800 border-rose-200',
};

const DEFAULT_DEMO_SHOP = {
  id: 'demo-pharmacy',
  name: 'Sample Central Pharmacy',
  city: 'Harare',
  phone: '+263 77 000 0101',
  address: 'Samora Machel Ave, Harare',
  hours: '08:00 - 20:00',
  mcaz_license_no: 'DEMO-0101',
  is_verified: false,
};

const INITIAL_DEMO_LISTINGS = [
  {
    id: 'demo-inv-1',
    generic_name: 'Paracetamol',
    brand_names: 'Alpha Paracetamol, CP-Paracetamol',
    strength: '500 mg',
    dosage_form: 'Tablets',
    price_usd: 1.5,
    status: 'In Stock',
    updated_at: new Date().toISOString(),
  },
  {
    id: 'demo-inv-2',
    generic_name: 'Amoxicillin',
    brand_names: 'Amoxil, Moxypen',
    strength: '500 mg',
    dosage_form: 'Capsules',
    price_usd: 3.5,
    status: 'Low Stock',
    updated_at: new Date().toISOString(),
  },
];

export default function PharmacyDashboard() {
  const [sessionUser, setSessionUser] = useState(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authMode, setAuthMode] = useState('signin');
  const [authError, setAuthError] = useState('');
  const [notice, setNotice] = useState('');

  const [pharmacy, setPharmacy] = useState(() => {
    try {
      const savedShop = JSON.parse(localStorage.getItem(DEMO_SHOP_KEY) || 'null');
      return savedShop || DEFAULT_DEMO_SHOP;
    } catch {
      return DEFAULT_DEMO_SHOP;
    }
  });

  const [shopName, setShopName] = useState('');
  const [shopCity, setShopCity] = useState('Harare');
  const [shopPhone, setShopPhone] = useState('');
  const [shopAddress, setShopAddress] = useState('');
  const [shopHours, setShopHours] = useState('08:00 - 19:00');
  const [mcazLicense, setMcazLicense] = useState('');

  const [items, setItems] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(DEMO_STORAGE_KEY) || '[]');
      return [...saved, ...INITIAL_DEMO_LISTINGS];
    } catch {
      return INITIAL_DEMO_LISTINGS;
    }
  });
  const [enquiries, setEnquiries] = useState([]);

  const [genericName, setGenericName] = useState('');
  const [brandNames, setBrandNames] = useState('');
  const [strength, setStrength] = useState('');
  const [dosageForm, setDosageForm] = useState('Tablets');
  const [priceUsd, setPriceUsd] = useState('');
  const [status, setStatus] = useState('In Stock');

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (active) setSessionUser(data.session?.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) setSessionUser(nextSession?.user ?? null);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !sessionUser) return;
    let active = true;

    async function loadPortalData() {
      const { data: shop } = await supabase
        .from('pharmacies')
        .select('*')
        .eq('owner_id', sessionUser.id)
        .maybeSingle();

      if (!active || !shop) return;
      setPharmacy(shop);

      const { data: invRows } = await supabase
        .from('inventory')
        .select(
          `
          id,
          price_usd,
          status,
          updated_at,
          medicines ( generic_name, brand_names, strength, dosage_form )
        `
        )
        .eq('pharmacy_id', shop.id)
        .order('updated_at', { ascending: false });

      if (active && invRows) {
        setItems(
          invRows.map((row) => ({
            id: row.id,
            generic_name: row.medicines?.generic_name || 'Medicine',
            brand_names: row.medicines?.brand_names || '',
            strength: row.medicines?.strength || '',
            dosage_form: row.medicines?.dosage_form || 'Tablets',
            price_usd: Number(row.price_usd),
            status: row.status,
            updated_at: row.updated_at,
          }))
        );
      }

      const { data: resRows } = await supabase
        .from('reservations')
        .select('*')
        .eq('pharmacy_id', shop.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (active && resRows) setEnquiries(resRows);
    }

    loadPortalData();
    return () => {
      active = false;
    };
  }, [sessionUser]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!supabase) return;

    const action =
      authMode === 'signup'
        ? supabase.auth.signUp({ email: authEmail.trim(), password: authPassword })
        : supabase.auth.signInWithPassword({ email: authEmail.trim(), password: authPassword });

    const { error } = await action;
    if (error) {
      setAuthError(error.message);
      return;
    }
    setNotice(
      authMode === 'signup'
        ? 'Account created. Register your pharmacy details below.'
        : 'Signed in to Pharmacy Portal.'
    );
  };

  const handleRegisterShop = async (e) => {
    e.preventDefault();
    setNotice('');
    if (!shopName.trim() || !shopPhone.trim() || !mcazLicense.trim()) {
      setNotice('Enter shop name, phone number, and MCAZ licence number.');
      return;
    }

    if (!supabase || !sessionUser) {
      const nextShop = {
        id: 'demo-' + Date.now(),
        name: shopName.trim(),
        city: shopCity,
        phone: shopPhone.trim(),
        address: shopAddress.trim(),
        hours: shopHours.trim(),
        mcaz_license_no: mcazLicense.trim(),
        is_verified: false,
      };
      setPharmacy(nextShop);
      try {
        localStorage.setItem(DEMO_SHOP_KEY, JSON.stringify(nextShop));
      } catch {
        // ignore storage quota errors
      }
      setNotice('Pharmacy saved locally. New listings will use this shop name and city.');
      return;
    }

    await supabase.from('profiles').upsert({
      id: sessionUser.id,
      role: 'pharmacy',
      full_name: shopName.trim(),
      phone: shopPhone.trim(),
    });

    const { data, error } = await supabase
      .from('pharmacies')
      .insert({
        owner_id: sessionUser.id,
        name: shopName.trim(),
        city: shopCity,
        phone: shopPhone.trim(),
        address: shopAddress.trim(),
        hours: shopHours.trim(),
        mcaz_license_no: mcazLicense.trim(),
        is_verified: false,
      })
      .select()
      .single();

    if (error) {
      setNotice(error.message);
      return;
    }
    setPharmacy(data);
    setNotice('Pharmacy registered. Public search displays it once MCAZ verification is approved.');
  };

  const handleAddListing = async (e) => {
    e.preventDefault();
    setNotice('');
    const parsedPrice = Number(priceUsd);
    if (!genericName.trim() || !strength.trim() || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setNotice('Enter generic name, strength, and a valid USD price.');
      return;
    }

    if (!supabase || !sessionUser || !pharmacy?.id || String(pharmacy.id).startsWith('demo-')) {
      const newEntry = {
        id: 'demo-inv-' + Date.now(),
        generic_name: genericName.trim(),
        brand_names: brandNames.trim() || genericName.trim(),
        strength: strength.trim(),
        dosage_form: dosageForm,
        pharmacy_name: pharmacy?.name || 'Sample Central Pharmacy',
        city: pharmacy?.city || 'Harare',
        phone: pharmacy?.phone || '+263 77 000 0101',
        price_usd: parsedPrice,
        status,
        mcaz_verified: true,
        updated_at: new Date().toISOString(),
        updated_label: 'Added just now',
      };
      try {
        const existing = JSON.parse(localStorage.getItem(DEMO_STORAGE_KEY) || '[]');
        localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify([newEntry, ...existing]));
      } catch {
        // ignore storage quota errors
      }
      setItems((prev) => [newEntry, ...prev]);
      setGenericName('');
      setBrandNames('');
      setStrength('');
      setPriceUsd('');
      setNotice('Listing saved. Go back to Patient Search to see it live.');
      return;
    }

    const { data: medRow, error: medError } = await supabase
      .from('medicines')
      .insert({
        generic_name: genericName.trim(),
        brand_names: brandNames.trim() || genericName.trim(),
        strength: strength.trim(),
        dosage_form: dosageForm,
      })
      .select()
      .single();

    if (medError) {
      setNotice(medError.message);
      return;
    }

    const { data: invRow, error: invError } = await supabase
      .from('inventory')
      .insert({
        pharmacy_id: pharmacy.id,
        medicine_id: medRow.id,
        price_usd: parsedPrice,
        status,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (invError) {
      setNotice(invError.message);
      return;
    }

    setItems((prev) => [
      {
        id: invRow.id,
        generic_name: medRow.generic_name,
        brand_names: medRow.brand_names,
        strength: medRow.strength,
        dosage_form: medRow.dosage_form,
        price_usd: Number(invRow.price_usd),
        status: invRow.status,
        updated_at: invRow.updated_at,
      },
      ...prev,
    ]);
    setGenericName('');
    setBrandNames('');
    setStrength('');
    setPriceUsd('');
    setNotice('Listing saved to Supabase.');
  };

  const handleStatusChange = async (id, nextStatus) => {
    const nowIso = new Date().toISOString();
    setItems((prev) =>
      prev.map((row) => (row.id === id ? { ...row, status: nextStatus, updated_at: nowIso } : row))
    );

    try {
      const saved = JSON.parse(localStorage.getItem(DEMO_STORAGE_KEY) || '[]');
      const updated = saved.map((row) =>
        row.id === id ? { ...row, status: nextStatus, updated_at: nowIso } : row
      );
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage quota errors
    }

    if (supabase && sessionUser && !String(id).startsWith('demo-')) {
      await supabase
        .from('inventory')
        .update({ status: nextStatus, updated_at: nowIso })
        .eq('id', id);
    }
  };

  return (
    <main className="min-h-screen flex flex-col bg-emerald-50/40 text-slate-900">
      <div className="bg-emerald-900 text-emerald-50 px-4 py-2 text-xs flex items-center justify-between max-w-full">
        <a href="/" className="font-semibold hover:underline">
          ← Back to Farma Find Search
        </a>
        <span>{supabase ? 'Supabase Connected' : 'Demo Mode (Local State)'}</span>
      </div>

      <div className="flex-1 w-full max-w-5xl mx-auto px-4 py-8 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-block text-xs font-semibold uppercase tracking-wide text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
              Pharmacy Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 mt-2">
              Manage Pharmacy Stock & Listings
            </h1>
          </div>
          {supabase && sessionUser && (
            <button
              type="button"
              onClick={() => supabase.auth.signOut()}
              className="px-3 py-1.5 rounded-lg border border-emerald-300 bg-white text-xs font-medium text-emerald-800 hover:bg-emerald-50 cursor-pointer"
            >
              Sign out
            </button>
          )}
        </header>

        {notice && (
          <p className="text-xs font-medium text-emerald-900 bg-emerald-100 border border-emerald-200 rounded-xl px-4 py-2.5">
            {notice}
          </p>
        )}

        {false ? (
          <form
            onSubmit={handleAuth}
            className="max-w-md bg-white rounded-2xl border border-emerald-200 p-6 shadow-xs space-y-3.5"
          >
            <h2 className="text-base font-bold text-slate-900">
              {authMode === 'signup' ? 'Create pharmacy account' : 'Pharmacy sign in'}
            </h2>
            <input
              type="email"
              required
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder="pharmacy@example.co.zw"
              className="w-full rounded-lg border border-emerald-200 px-3 py-2 text-sm"
            />
            <input
              type="password"
              required
              minLength={6}
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              placeholder="Password (min 6 characters)"
              className="w-full rounded-lg border border-emerald-200 px-3 py-2 text-sm"
            />
            {authError && <p className="text-xs text-rose-700">{authError}</p>}
            <button
              type="submit"
              className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium py-2 cursor-pointer"
            >
              {authMode === 'signup' ? 'Register Account' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={() => setAuthMode((m) => (m === 'signup' ? 'signin' : 'signup'))}
              className="w-full text-xs text-emerald-700 hover:underline cursor-pointer"
            >
              {authMode === 'signup'
                ? 'Already registered? Sign in'
                : 'New pharmacy? Create an account'}
            </button>
          </form>
        ) : (
          <>
            <section className="bg-white rounded-2xl border border-emerald-200 p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  {pharmacy ? pharmacy.name : 'Register your pharmacy'}
                </h2>
                {pharmacy && (
                  <span
                    className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                      pharmacy.is_verified
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        : 'bg-amber-100 text-amber-800 border-amber-200'
                    }`}
                  >
                    {pharmacy.is_verified ? 'MCAZ Verified' : 'Pending MCAZ Review'}
                  </span>
                )}
              </div>

              <form
                onSubmit={handleRegisterShop}
                className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm"
              >
                <input
                  type="text"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="Pharmacy name"
                  className="rounded-lg border border-emerald-200 px-3 py-2"
                />
                <select
                  value={shopCity}
                  onChange={(e) => setShopCity(e.target.value)}
                  className="rounded-lg border border-emerald-200 px-3 py-2 bg-white"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  value={shopPhone}
                  onChange={(e) => setShopPhone(e.target.value)}
                  placeholder="Phone (+263 77 ...)"
                  className="rounded-lg border border-emerald-200 px-3 py-2"
                />
                <input
                  type="text"
                  value={shopAddress}
                  onChange={(e) => setShopAddress(e.target.value)}
                  placeholder="Street address"
                  className="rounded-lg border border-emerald-200 px-3 py-2"
                />
                <input
                  type="text"
                  value={shopHours}
                  onChange={(e) => setShopHours(e.target.value)}
                  placeholder="Hours (e.g. 08:00 - 19:00)"
                  className="rounded-lg border border-emerald-200 px-3 py-2"
                />
                <input
                  type="text"
                  value={mcazLicense}
                  onChange={(e) => setMcazLicense(e.target.value)}
                  placeholder="MCAZ licence number"
                  className="rounded-lg border border-emerald-200 px-3 py-2"
                />
                <button
                  type="submit"
                  className="sm:col-span-3 justify-self-start px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium cursor-pointer"
                >
                  {pharmacy ? 'Update Shop Registration' : 'Register Pharmacy'}
                </button>
              </form>
            </section>

            <section className="bg-white rounded-2xl border border-emerald-200 p-6 shadow-xs">
              <h2 className="text-base font-bold text-slate-900">Add medicine listing</h2>
              <form
                onSubmit={handleAddListing}
                className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm"
              >
                <input
                  type="text"
                  value={genericName}
                  onChange={(e) => setGenericName(e.target.value)}
                  placeholder="Generic name (e.g. Paracetamol)"
                  className="rounded-lg border border-emerald-200 px-3 py-2"
                />
                <input
                  type="text"
                  value={brandNames}
                  onChange={(e) => setBrandNames(e.target.value)}
                  placeholder="Brand names (comma-separated)"
                  className="rounded-lg border border-emerald-200 px-3 py-2"
                />
                <input
                  type="text"
                  value={strength}
                  onChange={(e) => setStrength(e.target.value)}
                  placeholder="Strength (e.g. 500 mg)"
                  className="rounded-lg border border-emerald-200 px-3 py-2"
                />
                <select
                  value={dosageForm}
                  onChange={(e) => setDosageForm(e.target.value)}
                  className="rounded-lg border border-emerald-200 px-3 py-2 bg-white"
                >
                  {DOSAGE_FORMS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={priceUsd}
                  onChange={(e) => setPriceUsd(e.target.value)}
                  placeholder="Reported USD price"
                  className="rounded-lg border border-emerald-200 px-3 py-2"
                />
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="rounded-lg border border-emerald-200 px-3 py-2 bg-white"
                >
                  {STOCK_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="sm:col-span-3 justify-self-start px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium cursor-pointer"
                >
                  Add Listing
                </button>
              </form>
            </section>

            <section className="bg-white rounded-2xl border border-emerald-200 p-6 shadow-xs space-y-3">
              <h2 className="text-base font-bold text-slate-900">
                Current inventory ({items.length})
              </h2>
              {items.map((item) => (
                <div
                  key={item.id}
                  className="border border-emerald-100 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-sm text-slate-900">
                      {item.generic_name} {item.strength} ({item.dosage_form})
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.brand_names} · ${Number(item.price_usd).toFixed(2)} USD
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {STOCK_STATUSES.map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => handleStatusChange(item.id, option)}
                        className={`text-xs px-2.5 py-1 rounded-full border cursor-pointer ${
                          item.status === option
                            ? STATUS_STYLES[option] + ' font-semibold'
                            : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </section>

            {enquiries.length > 0 && (
              <section className="bg-white rounded-2xl border border-emerald-200 p-6 shadow-xs space-y-2.5">
                <h2 className="text-base font-bold text-slate-900">Recent pickup enquiries</h2>
                {enquiries.map((row) => (
                  <div
                    key={row.id}
                    className="border border-emerald-100 rounded-xl p-3 text-xs text-slate-700"
                  >
                    <span className="font-semibold text-emerald-800">{row.ref_code}</span> ·{' '}
                    {row.patient_name} ({row.patient_phone}) · Qty {row.quantity} ·{' '}
                    {row.patient_address}
                  </div>
                ))}
              </section>
            )}
          </>
        )}
      </div>

      <Footer />
    </main>
  );
}
