export default function Footer() {
  return (
    <footer className="mt-12 border-t border-emerald-200 bg-white text-slate-600">
      <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
        <div>
          <p className="font-bold text-emerald-950 text-base">Farma Find</p>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Pharmacy-reported medicine availability and price comparison across Zimbabwe.
          </p>
        </div>

        <div>
          <p className="font-semibold text-emerald-950 text-xs uppercase tracking-wide">
            Directory
          </p>
          <ul className="mt-2 space-y-1.5 text-xs">
            <li>
              <a href="/" className="hover:text-emerald-700">
                Find Medicine
              </a>
            </li>
            <li>
              <a href="/stores" className="hover:text-emerald-700">
                Find Store
              </a>
            </li>
            <li>
              <a href="/login" className="hover:text-emerald-700">
                Pharmacy Portal
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-semibold text-emerald-950 text-xs uppercase tracking-wide">
            Safety Notice
          </p>
          <p className="text-xs text-slate-500 mt-2 leading-relaxed">
            Informational only. Farma Find does not prescribe medicines, diagnose conditions, or process online sales. Sample data shown in demo mode.
          </p>
        </div>
      </div>

      <div className="border-t border-emerald-100 py-3 px-4 text-center text-xs text-slate-400">
        Farma Find · Built for HackOut! 2027 (Biomedical Category)
      </div>
    </footer>
  );
}
