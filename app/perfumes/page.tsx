import type { Metadata } from "next";
import { PerfumeShelf } from "@/components/perfumes/PerfumeShelf";
import { pageMetadata } from "@/lib/i18n/metadata";
import { getI18n } from "@/lib/i18n/server";

/**
 * /perfumes — el estante de frascos en 3D. Hermano de /gabinete (estante) y
 * /vinyl (WebGL diferido): diez frascos procedurales en un carrusel, con la
 * ficha del elegido y un índice de texto que funciona sin WebGL.
 */

export async function generateMetadata(): Promise<Metadata> {
  const { locale, ui } = await getI18n();
  return pageMetadata(
    "/perfumes",
    locale,
    ui.perfumes.title,
    ui.pages.perfumesDescription,
  );
}

export default async function PerfumesPage() {
  const { ui } = await getI18n();

  return (
    <>
      <div className="mx-auto w-full max-w-page px-lg">
        <div className="pt-2xl sm:pt-3xl sm:pl-[14%]">
          <h1 className="font-display text-display-lg text-ink">
            {ui.perfumes.title}
          </h1>
          <p className="mt-md max-w-prose text-ink-secondary">
            {ui.perfumes.intro}
          </p>
        </div>
      </div>
      <div className="mx-auto w-full max-w-page pb-2xl sm:pb-3xl">
        <PerfumeShelf />
      </div>
    </>
  );
}
