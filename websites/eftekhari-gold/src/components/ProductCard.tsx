import type { SiteProduct, SiteShop } from "@/lib/site";
import { formatGoldPrice } from "@/lib/format";
import { Gem } from "./Icons";

export function ProductCard({
  product,
  basePath,
}: {
  product: SiteProduct;
  basePath: string;
  shop: SiteShop | null;
}) {
  const image = product.images.find((item) => item.is_primary) ?? product.images[0];
  const href = `${basePath}/products/${product.slug}`;

  return (
    <a
      href={href}
      className="group flex flex-col overflow-hidden rounded-3xl border border-[#e3d2ad] bg-white shadow-[0_20px_44px_-26px_rgba(166,124,28,0.55)] ring-1 ring-transparent transition duration-300 hover:-translate-y-1.5 hover:border-[#c9a75f] hover:shadow-[0_30px_60px_-24px_rgba(166,124,28,0.65)] hover:ring-[#d4a94a]/30"
    >
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-[#f6ecd8] via-[#fbf5e8] to-[#efe0c2]">
        {image?.url ? (
          <img
            src={image.url}
            alt={image.alt_text ?? product.name}
            className="size-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid size-full place-items-center">
            <Gem className="size-12 text-[#c9a75f]/60" />
          </div>
        )}
        {product.category ? (
          <span className="absolute top-3 right-3 rounded-full border border-[#cfe3d9] bg-white/95 px-3 py-1 text-[0.68rem] font-medium text-[#0b3d31] shadow-[0_10px_22px_-14px_rgba(200,175,130,0.7)] backdrop-blur">
            {product.category.name}
          </span>
        ) : null}
        {product.is_available === false ? (
          <span className="absolute top-3 left-3 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-[0.68rem] font-bold text-red-600 shadow-sm">
            ناموجود
          </span>
        ) : (
          <span className="absolute top-3 left-3 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[0.68rem] font-bold text-emerald-700 shadow-sm">
            موجود
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-bold text-[#1c1917] transition-colors group-hover:text-[#8a6417]">
          {product.name}
        </h3>

        {product.product_code ? (
          <p className="mt-2 text-xs text-[#78716c]">
            کد کالا:{" "}
            <span dir="ltr" className="font-medium text-[#57534e]">
              {product.product_code}
            </span>
          </p>
        ) : null}

        {product.is_available === false ? (
          <p className="mt-4 text-sm font-bold text-[#b91c1c]">به‌زودی موجود می‌شود</p>
        ) : typeof product.final_price === "number" && product.final_price > 0 ? (
          <p className="mt-4 text-sm font-bold text-[#8a6417]">
            {formatGoldPrice(product.final_price)}
          </p>
        ) : null}
      </div>
    </a>
  );
}
