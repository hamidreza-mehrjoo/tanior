declare module "*.css";

declare module "@/lib/site" {
  export type SiteContact = {
    title: string;
    phone_number: string;
  };

  export type SiteShop = {
    display_name: string | null;
    currency: string;
    default_purity: number | null;
    show_product_weight: boolean;
    show_workmanship: boolean;
    show_product_code: boolean;
  };

  export type SiteCategory = {
    id: number;
    parent_id: number | null;
    name: string;
    slug: string;
    description: string | null;
    products_count: number;
  };

  export type SiteProductImage = {
    id: number;
    url: string | null;
    alt_text: string | null;
    is_primary: boolean;
  };

  export type SiteProduct = {
    id: number;
    category_id: number | null;
    category: { id: number; name: string; slug: string } | null;
    name: string;
    slug: string;
    description: string | null;
    product_code?: string | null;
    weight?: string | null;
    purity: number;
    is_available?: boolean;
    final_price?: number | null;
    workmanship_type?: string | null;
    workmanship_value?: string | null;
    stone_description: string | null;
    images: SiteProductImage[];
  };

  export type SiteData = {
    store: { name: string; slug: string };
    business_name: string | null;
    business_activity: string | null;
    business_address: string | null;
    description: string | null;
    contacts: SiteContact[];
    store_image: string | null;
    map_url: string | null;
    map_embed_url: string | null;
    base_path: string;
    shop: SiteShop | null;
    categories: SiteCategory[];
    products: SiteProduct[];
    gold_prices?: {
      gold_24: number;
      gold_18: number;
      coin: number | null;
      updated_at: string | null;
    } | null;
  };

  export function getSiteData(): Promise<SiteData | null>;
}
