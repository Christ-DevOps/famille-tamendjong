'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ChevronDown, ChevronRight, MapPin } from 'lucide-react';

export default function Hero() {
  return (
    <section className="hero" id="accueil">
      <div className="hero-fabric" aria-hidden />
      <div className="hero-overlay" aria-hidden />

      <div className="hero-content">
        <div className="hero-copy">
          <div className="eyebrow light">
            <MapPin size={14} aria-hidden />
            Réunion générale annuelle · Bamena · Cameroun
          </div>

          <h1>
            Célébrons nos racines.
            <br />
            <em>Préservons notre héritage.</em>
          </h1>

          <p>
            Chaque année, la grande famille Tamendjong se réunit à Bamena, terre de nos ancêtres,
            afin de renforcer les liens qui nous unissent.
          </p>
          <p>
            Cette plateforme préserve notre histoire familiale et la transmet aux générations
            futures.
          </p>

          <div className="hero-actions">
            <Link href="/register" className="button button-gold">
              Rejoindre la famille <ArrowRight size={18} aria-hidden />
            </Link>
            <a className="text-link light-link" href="#histoire">
              Découvrir notre histoire <ChevronRight size={17} aria-hidden />
            </a>
          </div>

          <div className="hero-note">
            <span className="note-line" aria-hidden />
            « Une famille qui connaît son histoire construit plus sereinement son avenir. »
          </div>
        </div>

        <div className="goat-portrait">
          <div className="portrait-ring" aria-hidden />
          <Image
            src="/bamena-goat.png"
            alt="La chèvre, symbole de la famille Tamendjong"
            width={420}
            height={420}
            priority
            className="goat-img"
          />
          <div className="goat-caption">
            <span className="caption-dot" aria-hidden />
            <span>
              <strong>Notre symbole</strong>
              <small>Voleurs de chèvres et fiers de l&apos;être</small>
            </span>
          </div>
        </div>
      </div>

      <a className="scroll-cue" href="#histoire">
        <span>Faire défiler</span>
        <ChevronDown size={18} aria-hidden />
      </a>
    </section>
  );
}
