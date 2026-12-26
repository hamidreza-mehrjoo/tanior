import type { SiteProduct, SiteShop } from "@/lib/site";
import { formatPurity, formatWeight, formatWorkmanship, toPersianDigits } from "@/lib/format";
import { ArrowLeft, Gem } from "./Icons";

function SpecChip({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#eadfc9] bg-[#fbf4e4] px-2.5 py-1 text-[#6b5a3a] shadow-[0_6px_14px_-12px_rgba(166,124,28,0.8)]">
      <span className="text-[#a8977a]">{label}:</span>
      <span className="font-medium text-[#3f3423]">{value}</span>
    </span>
  );
}

export function ProductCard({
  product,
  basePath,
  shop,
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
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-bold text-[#1c1917] transition-colors group-hover:text-[#8a6417]">
          {product.name}
        </h3>

        <div className="mt-4 flex flex-wrap gap-1.5 text-[0.68rem]">
          <SpecChip label="عیار" value={formatPurity(product.purity)} />
          {product.weight ? <SpecChip label="وزن" value={formatWeight(product.weight)} /> : null}
          {product.workmanship_type && product.workmanship_value && shop ? (
            <SpecChip
              label="اجرت"
              value={formatWorkmanship(product.workmanship_type, product.workmanship_value, shop.currency)}
            />
          ) : null}
          {product.product_code ? (
            <SpecChip label="کد" value={toPersianDigits(product.product_code)} />
          ) : null}
        </div>

        <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#a67c1c] transition-colors group-hover:text-[#0b3d31]">
          مشاهده جزئیات
          <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
        </span>
      </div>
    </a>
  );
}
