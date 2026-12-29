import Link from "next/link";
import { Search } from "lucide-react";
import type { Filters } from "@/lib/directory-filters";
import type { Country } from "@/lib/public-directory";

export function DirectorySearch({filters,countries}: {filters: Filters;countries: Country[]}) {
  const groups = [
    {label: "Africa", entries: countries.filter(c=>c.africa_priority)},
    {label: "Rest of the world", entries: countries.filter(c=>!c.africa_priority)},
  ];
  const known = !filters.country || countries.some(c=>c.code===filters.country);
  return <form className="directory-search" action="/coffee-shops" method="get" role="search" aria-label="Search coffee shops">
    <div className="directory-field"><label htmlFor="shop-country">Country</label>
      <select id="shop-country" name="country" defaultValue={filters.country}>
        <option value="">All countries</option>
        {!known && <option value={filters.country}>{filters.country}</option>}
        {groups.map(group=><optgroup key={group.label} label={group.label}>{group.entries.map(country=><option key={country.code} value={country.code}>{country.name}</option>)}</optgroup>)}
      </select>
    </div>
    <div className="directory-field"><label htmlFor="shop-city">City or town</label><input id="shop-city" name="city" type="search" defaultValue={filters.city} maxLength={120} placeholder="e.g. Nairobi"/></div>
    <div className="directory-field"><label htmlFor="shop-name">Coffee shop name</label><input id="shop-name" name="name" type="search" defaultValue={filters.name} maxLength={120} placeholder="Name of the café"/></div>
    <div className="directory-search-action"><button type="submit" className="btn btn-primary"><Search size={17}/> Search</button><Link href="/coffee-shops" className="directory-clear">Clear filters</Link></div>
  </form>;
}
