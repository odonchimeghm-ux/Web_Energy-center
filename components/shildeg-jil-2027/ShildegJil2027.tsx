'use client';

// «Шилдэг жил 2027» хуудасны агуулга. Загвар нь Shadow DOM дотор тусгаарлагдсан тул сайтын CSS-тэй
// холилдохгүй. Текст, загвар, үйлдлийн эх нь public/shildeg-jil-2027/ (index.html, style.css, app.js);
// өөрчилсний дараа: node tools/shildeg-jil-2027/sync-embed.mjs
import { useEffect, useRef } from 'react';
import { mountEnergyPage } from './mount-energy-page.js';

const ASSETS = '/shildeg-jil-2027/';

export default function ShildegJil2027() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => (host.current ? mountEnergyPage(host.current, { assetBase: ASSETS }) : undefined), []);

  return (
    <div ref={host} className="min-h-[100vh] w-full">
      {/* JS ачаалагдтал, эсвэл унтраалттай үед */}
      <p className="wrap py-16 text-[15px] text-body">
        Хуудас ачаалж байна… <a className="underline underline-offset-3" href={`${ASSETS}index.html`}>Шууд нээх</a>
      </p>
    </div>
  );
}
