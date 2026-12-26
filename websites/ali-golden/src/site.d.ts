declare module "*.css";

declare module "@/lib/site" {
  export type SiteContact = {
    title: string;
    phone_number: string;
  };

  export type SiteData = {
    store: { name: string; slug: string };
    business_name: string | null;
    business_activity: string | null;
    business_address: string | null;
    description: string | null;
    contacts: SiteContact[];
  };

  export function getSiteData(): Promise<SiteData | null>;
}
