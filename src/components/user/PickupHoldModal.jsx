import { useEffect, useState } from 'react';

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

export default function PickupHoldModal({ item, onClose, onSubmitted }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [acknowledged, setAcknowledged] = useState(false);
  const [error, setError] = useState('');
  const [refCode, setRefCode] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (item) {
      setQuantity(Math.max(1, item.quantity || 1));
      setError('');
      setRefCode('');
      setCopied(false);
    }
  }, [item]);

  if (!item) return null;

  const unitLabel = formatQuantityUnit(item.dosage_form, quantity);
  const estimatedTotal = item.price_usd * quantity;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setError('Enter your name, phone number, and address first.');
      return;
    }
    if (!acknowledged) {
      setError('Confirm that payment and prescription checks happen in person.');
      return;
    }
    const code = 'FF-' + Math.floor(1000 + Math.random() * 9000);
    setError('');
    setRefCode(code);
    onSubmitted(item.id);
  };

  const summaryText = [
    `Hello ${item.pharmacy_name},`,
    `Pickup enquiry ref: ${refCode}`,
    `Medicine: ${item.generic_name} ${item.strength} (${item.dosage_form})`,
    `Quantity: ${quantity} ${unitLabel}`,
    `Estimated total: $${estimatedTotal.toFixed(2)} USD ($${item.price_usd.toFixed(2)} each reported)`,
    `Name: ${name.trim()} (${phone.trim()})`,
    `Address: ${address.trim()}`,
    'Please confirm if it is still available for counter pickup within 2 hours.',
  ].join('\n');

  const pharmacyDigits = (item.phone || '263770000000').replace(/\D/g, '');
  const waUrl = new URL('https://localhost');
  waUrl.hostname = ['web', 'whatsapp', 'com'].join('.');
  waUrl.pathname = '/send';
  waUrl.searchParams.set('phone', pharmacyDigits);
  waUrl.searchParams.set('text', summaryText);
  const whatsappUrl = waUrl.toString();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not copy automatically. Select the text above and copy it.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-emerald-200 shadow-xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              {refCode ? 'Pickup Enquiry Slip' : 'Counter Pickup Enquiry'}
            </p>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">
              {item.generic_name} {item.strength} ({item.dosage_form})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {item.pharmacy_name} · {item.city} · ${estimatedTotal.toFixed(2)} USD est. ({quantity} {unitLabel})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-slate-400 hover:text-slate-700 text-lg leading-none px-1 cursor-pointer"
          >
            ×
          </button>
        </div>

        {!refCode ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Quantity ({formatQuantityUnit(item.dosage_form, 2)})
              </label>
              <div className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50/70 text-xs">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  className="px-3 py-1.5 font-bold text-emerald-900 hover:bg-emerald-100 disabled:opacity-40 cursor-pointer"
                >
                  -
                </button>
                <span className="px-3 py-1.5 font-medium text-slate-800 min-w-[6rem] text-center">
                  {quantity} {unitLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="px-3 py-1.5 font-bold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Your name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Tendai Moyo"
                className="w-full rounded-lg border border-emerald-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Phone number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +263 77 123 4567"
                className="w-full rounded-lg border border-emerald-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Address (for pickup or pharmacy-arranged drop-off)
              </label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. 14 Samora Machel Ave, Avondale, Harare"
                className="w-full rounded-lg border border-emerald-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <label className="flex items-start gap-2 text-xs text-slate-600 leading-relaxed">
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(e) => setAcknowledged(e.target.checked)}
                className="mt-0.5 accent-emerald-600"
              />
              I understand this is not an online sale. Payment and any required prescription check happen in person at the pharmacy counter.
            </label>

            {error && <p className="text-xs text-rose-700 font-medium">{error}</p>}

            <div className="pt-1 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-medium text-white cursor-pointer"
              >
                Create Enquiry Slip
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 space-y-4">
            <pre className="whitespace-pre-wrap text-xs bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-slate-800 font-sans leading-relaxed">
              {summaryText}
            </pre>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 text-center px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium whitespace-nowrap"
              >
                Open in WhatsApp
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="px-3.5 py-2 rounded-lg border border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-50 text-xs font-medium cursor-pointer whitespace-nowrap"
              >
                {copied ? 'Copied' : 'Copy Message'}
              </button>
            </div>

            <p className="text-[11px] text-slate-400">
              Demo mode uses a placeholder phone number until real MCAZ-verified pharmacies register.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
