"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";

import { useSiteUrl } from "@/lib/site-url";

type SiteLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  slug: string;
  children: ReactNode;
};

/** Opens the customer website on its own domain (e.g. mehrjoo-golden.localhost or mehrjoo-golden.tanior.ir). */
export function SiteLink({ slug, children, ...props }: SiteLinkProps) {
  const href = useSiteUrl(slug);

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}
