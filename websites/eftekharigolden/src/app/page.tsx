import { getSiteData } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const site = await getSiteData();

  if (!site) {
    return (
      <main className="shell">
        <section className="hero">
          <h1>سایت در حال توسعه می باشد</h1>
          <p>اطلاعات این وب‌سایت به‌زودی نمایش داده می‌شود.</p>
        </section>
      </main>
    );
  }

  const name = site.business_name ?? site.store.name;

  return (
    <div className="page">
      <header className="topbar">{name}</header>
      <main className="shell">
        <section className="hero">
          <h1>{name}</h1>
          {site.business_activity ? <p>{site.business_activity}</p> : null}
        </section>

        <section className="details">
          {site.business_address ? (
            <div className="card">
              <span className="label">آدرس</span>
              <strong>{site.business_address}</strong>
            </div>
          ) : null}

          {site.description ? (
            <div className="card wide">
              <span className="label">توضیحات</span>
              <p className="description">{site.description}</p>
            </div>
          ) : null}

          {site.contacts.length > 0 ? (
            <div className="card wide">
              <span className="label">شماره‌های تماس</span>
              <ul className="contacts">
                {site.contacts.map((contact, index) => (
                  <li key={`${contact.phone_number}-${index}`}>
                    {contact.title ? <span>{contact.title}: </span> : null}
                    <span dir="ltr">{contact.phone_number}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      </main>
      <footer className="footer">© {name}</footer>
    </div>
  );
}
