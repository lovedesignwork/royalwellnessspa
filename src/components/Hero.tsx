'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ArrowRight, CalendarDays, Clock3, MapPin, Flower2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';

const scenes = [
  { file: 'ritual', en: 'Facial massage', th: 'นวดหน้า' },
  { file: 'suite', en: 'Hotel treatment room', th: 'ห้องทรีทเมนต์' },
  { file: 'aromatics', en: 'Spa aromatics', th: 'เครื่องหอมสปา' },
];

export default function Hero() {
  const t = useTranslations('hero');
  const common = useTranslations('common');
  const thai = useLocale() === 'th';
  const [active, setActive] = useState(0);

  return (
    <section className="spa-hero" aria-labelledby="spa-title">
      <div className="spa-hero-photo" aria-hidden="true">
        {scenes.map((scene, i) => (
          <Image key={scene.file} src={`/images/spa/${scene.file}.webp`} alt="" fill
            sizes="(min-width: 760px) 80vw, 100vw" priority={i === 0}
            className={active === i ? 'is-current' : ''} />
        ))}
      </div>
      <div className="spa-hero-scrim" />
      <div className="spa-hero-inner">
        <div className="spa-hero-copy">
          <p className="spa-kicker"><Flower2 size={18} strokeWidth={1.4} aria-hidden="true" />{t('subtitle')}</p>
          <h1 id="spa-title">{t('title')}</h1>
          <p className="spa-intro">{t('description')}</p>
          <div className="spa-actions">
            <Link href="/book" className="spa-action-primary"><CalendarDays size={18} />{common('bookYourEscape').toUpperCase()}</Link>
            <Link href="/treatments" className="spa-action-secondary">{common('viewTreatments').toUpperCase()}<ArrowRight size={17} /></Link>
          </div>
        </div>
        <div className="spa-hero-foot">
          <div className="spa-details">
            <span><MapPin />3rd Floor, Royal Phuket City Hotel</span>
            <span><Clock3 />OPEN 10AM - 11PM</span>
          </div>
          <div className="spa-scenes" role="group" aria-label={thai ? 'ภาพสปา' : 'Spa photographs'}>
            {scenes.map((scene,i) => (
              <button type="button" key={scene.file} onClick={() => setActive(i)} aria-pressed={active === i}
                aria-label={thai ? scene.th : scene.en} title={thai ? scene.th : scene.en}>
                <Image src={`/images/spa/${scene.file}.webp`} width={96} height={64} sizes="54px" alt="" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
