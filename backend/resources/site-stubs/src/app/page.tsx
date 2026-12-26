import { getSiteData } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const site = await getSiteData();

  if (!site) {
    return (
      <main className="min-h-screen bg-[#fbf8f2] px-5 py-12 font-[var(--font-vazirmatn)] text-[#1c1917]">
        <section className="mx-auto max-w-[760px] rounded-3xl border border-[#eadfc9] bg-gradient-to-br from-[#fffaf0] to-[#f2e6cf] px-6 py-12 text-center">
          <h1 className="mb-3 text-[26px] font-bold">سایت در حال توسعه می باشد</h1>
          <p className="text-sm leading-8 text-[#57534e]">اطلاعات این وب‌سایت به‌زودی نمایش داده می‌شود.</p>
        </section>
      </main>
    );
  }

  const name = site.business_name ?? site.store.name;

  return (
    <div className="flex min-h-screen flex-col bg-[#fbf8f2] font-[var(--font-vazirmatn)] text-[#1c1917]">
      <header className="border-b border-[#e9dfcc] px-5 py-4 text-center font-bold">{name}</header>
      <main className="mx-auto w-full max-w-[760px] flex-1 px-5 py-12">
        <section className="rounded-3xl border border-[#eadfc9] bg-gradient-to-br from-[#fffaf0] to-[#f2e6cf] px-6 py-12 text-center">
          <h1 className="mb-3 text-[26px] font-bold">{name}</h1>
          {site.business_activity ? (
            <p className="text-sm leading-8 text-[#57534e]">{site.business_activity}</p>
          ) : null}
        </section>

        <section className="mt-6 grid gap-3 sm:grid-cols-2">
          {site.business_address ? (
            <div className="rounded-2xl border border-[#eadfc9] bg-white p-4">
              <span className="mb-1.5 block text-xs text-[#8a7a5c]">آدرس</span>
              <strong className="text-sm leading-7">{site.business_address}</strong>
            </div>
          ) : null}

          {site.contacts.length > 0 ? (
            <div className="rounded-2xl border border-[#eadfc9] bg-white p-4 sm:col-span-2">
              <span className="mb-1.5 block text-xs text-[#8a7a5c]">شماره‌های تماس</span>
              <ul className="space-y-1 text-sm">
                {site.contacts.map((contact, index) => (
                  <li key={`${contact.phone_number}-${index}`} className="leading-7">
                    {contact.title ? <span>{contact.title}: </span> : null}
                    <span dir="ltr">{contact.phone_number}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      </main>
      <footer className="border-t border-[#e9dfcc] bg-[#fffdf9] px-5 py-5 text-center text-xs text-[#78716c]">
        © {name}
      </footer>
    </div>
  );
}
