import { memberCompanies } from "@/lib/community";

/** "Founders building at…" logo strip. Renders nothing until approved logos are added. */
export default function MemberCompanies() {
  if (memberCompanies.length === 0) return null;
  return (
    <section className="logo-strip" aria-labelledby="logo-strip-heading">
      <div className="container">
        <p id="logo-strip-heading" className="logo-strip-title">Founders in the Circle are building</p>
        <ul className="logo-strip-list">
          {memberCompanies.map((company) => {
            const logo = <img src={company.logo} alt={company.name} loading="lazy" />;
            return (
              <li key={company.name}>
                {company.url ? <a href={company.url} target="_blank" rel="noopener noreferrer">{logo}</a> : logo}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
