import { Mail, MapPin, Phone } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-10">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Contact Us
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Have questions about an existing order, delivery timeline, or return request? Our support team is ready to help.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/70">
            <Mail className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h2 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">Email Support</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">support@shopsphere.example</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/70">
            <Phone className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h2 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">Phone</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">+1 (800) 555-0199</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/70">
            <MapPin className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h2 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">Warehouse</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              450 Commerce Ave, Austin, TX 78701
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
