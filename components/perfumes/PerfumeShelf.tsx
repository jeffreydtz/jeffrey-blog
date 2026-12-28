"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState, type KeyboardEvent } from "react";
import { useI18n } from "@/lib/i18n/client";
import { perfumes } from "@/lib/perfumes-data";
import { perfumeFragrantica } from "@/lib/perfumes-fragrantica";
import styles from "./PerfumeShelf.module.css";

const PerfumeCanvas = dynamic(
  () => import("./PerfumeCanvas").then((mod) => mod.PerfumeCanvas),
  { ssr: false },
);

const IDS = perfumes.map((perfume) => perfume.id);

function clamp(index: number) {
  return Math.min(perfumes.length - 1, Math.max(0, index));
}

/**
 * Estante de perfumes: carrusel WebGL de frascos + ficha del elegido + índice.
 * Sigue el modelo de ReadingShelf (arrastre, flechas, teclado, aria-live) y
 * de Turntable (canvas diferido, fallback si WebGL falla). El índice de texto
 * funciona siempre, también sin WebGL.
 */
export function PerfumeShelf() {
  const { locale, ui } = useI18n();
  const [selected, setSelected] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const current = perfumes[selected];
  // Sin ficha en Fragrantica no hay resumen ni notas: no se inventa nada.
  const scent = perfumeFragrantica[current.id];

  useEffect(() => {
    // Enlace directo: /perfumes#khamrah abre el estante en ese frasco.
    const fromHash = () => {
      const id = window.location.hash.slice(1);
      const index = IDS.findIndex((candidate) => candidate === id);
      if (index >= 0) setSelected(index);
    };
    fromHash();
    setReady(true);
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const goTo = useCallback((index: number) => setSelected(clamp(index)), []);
  const fail = useCallback(() => setFailed(true), []);

  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") goTo(selected + 1);
    else if (event.key === "ArrowLeft") goTo(selected - 1);
    else if (event.key === "Home") goTo(0);
    else if (event.key === "End") goTo(perfumes.length - 1);
    else return;
    event.preventDefault();
  }

  const titleClass =
    current.name.length > 30
      ? styles.titleLong
      : current.name.length > 18
        ? styles.titleMedium
        : styles.title;

  return (
    <section className={styles.shelf} aria-labelledby="perfume-shelf-title">
      <header className={styles.topbar}>
        <h2 id="perfume-shelf-title" className={styles.brand}>
          {ui.perfumes.shelf}
        </h2>
        <p className={styles.meta} data-tnum>
          {String(perfumes.length).padStart(2, "0")} {ui.perfumes.bottles}
        </p>
      </header>

      {failed ? (
        <p className={styles.notice} role="status">
          {ui.perfumes.fallback}
        </p>
      ) : (
        <div
          className={styles.stage}
          tabIndex={0}
          role="group"
          aria-roledescription="carousel"
          aria-label={ui.perfumes.browse}
          aria-describedby="perfume-shelf-help"
          onKeyDown={onKey}
        >
          {ready ? (
            <PerfumeCanvas
              ids={IDS}
              selected={selected}
              onSelect={goTo}
              onFailure={fail}
            />
          ) : null}
        </div>
      )}

      <div className={styles.detail}>
        {/* La navegación va antes de la ficha en el DOM: en el teléfono se ve
            pegada al escenario y el orden de foco y de lectura coincide con el
            visual. En escritorio la grilla la ubica a la derecha. */}
        {/* aria-disabled y no disabled: al llegar a un extremo el botón con
            foco no lo pierde (goTo ya acota el índice). */}
        <nav className={styles.gallery} aria-label={ui.perfumes.browse}>
          <button
            type="button"
            className={styles.arrow}
            aria-label={ui.perfumes.previous}
            aria-disabled={selected === 0}
            onClick={() => goTo(selected - 1)}
          >
            <Arrow direction="left" />
          </button>
          <p className={styles.count} data-tnum>
            {selected + 1} / {perfumes.length}
          </p>
          <button
            type="button"
            className={styles.arrow}
            aria-label={ui.perfumes.next}
            aria-disabled={selected === perfumes.length - 1}
            onClick={() => goTo(selected + 1)}
          >
            <Arrow direction="right" />
          </button>
        </nav>

        <section
          className={styles.copy}
          aria-label={ui.perfumes.selected}
          aria-live="polite"
        >
          <p className={styles.eyebrow} data-tnum>
            {String(selected + 1).padStart(2, "0")}
          </p>
          <h3 className={titleClass}>{current.name}</h3>
          <p className={styles.house}>{current.brand}</p>
          {scent ? (
            <p className={styles.summary}>{scent.summary[locale]}</p>
          ) : null}
          <dl className={styles.stats}>
            <div>
              <dt>{ui.perfumes.concentration}</dt>
              <dd>{current.concentration}</dd>
            </div>
            {current.year ? (
              <div>
                <dt>{ui.perfumes.year}</dt>
                <dd data-tnum>{current.year}</dd>
              </div>
            ) : null}
            {scent ? (
              <div>
                <dt>{ui.perfumes.family}</dt>
                <dd>{scent.family[locale]}</dd>
              </div>
            ) : null}
            <div className={styles.wide}>
              <dt>{ui.perfumes.bottle}</dt>
              <dd>{current.bottle[locale]}</dd>
            </div>
          </dl>
          {scent ? (
            <div className={styles.scent}>
              <div className={styles.scentBlock}>
                <h4 className={styles.scentTitle}>{ui.perfumes.accords}</h4>
                <ul className={styles.accords}>
                  {scent.accords[locale].map((accord) => (
                    <li key={accord}>{accord}</li>
                  ))}
                </ul>
              </div>
              <div className={styles.scentBlock}>
                <h4 className={styles.scentTitle}>{ui.perfumes.notes}</h4>
                <dl className={styles.pyramid}>
                  {(["top", "heart", "base"] as const).map((tier) => (
                    <div key={tier}>
                      <dt>{ui.perfumes[tier]}</dt>
                      <dd>
                        <ul className={styles.notes}>
                          {scent.notes[tier][locale].map((note) => (
                            <li key={note}>{note}</li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
              <p className={styles.source}>
                {ui.perfumes.source}:{" "}
                <a
                  href={scent.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={ui.perfumes.sourceLabel}
                >
                  Fragrantica
                </a>
              </p>
            </div>
          ) : null}
        </section>
      </div>

      {failed ? null : (
        <p id="perfume-shelf-help" className={styles.help}>
          {ui.perfumes.instructions}
        </p>
      )}

      <section className={styles.index} aria-labelledby="perfume-index-title">
        <h3 id="perfume-index-title" className={styles.indexTitle}>
          {ui.perfumes.index}
        </h3>
        <ol className={styles.list} aria-label={ui.perfumes.choose}>
          {perfumes.map((perfume, index) => (
            <li key={perfume.id}>
              <button
                type="button"
                className={styles.entry}
                aria-current={index === selected}
                onClick={() => goTo(index)}
              >
                <span className={styles.entryNumber} data-tnum>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className={styles.entryName}>{perfume.name}</span>
                <span className={styles.entryBrand}>{perfume.brand}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </section>
  );
}

function Arrow({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={direction === "right" ? styles.arrowFlip : undefined}
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M9.707 16.707a1 1 0 0 1-1.414 0l-6-6a1 1 0 0 1 0-1.414l6-6a1 1 0 0 1 1.414 1.414L5.414 9H17a1 1 0 1 1 0 2H5.414l4.293 4.293a1 1 0 0 1 0 1.414Z"
        clipRule="evenodd"
      />
    </svg>
  );
}
