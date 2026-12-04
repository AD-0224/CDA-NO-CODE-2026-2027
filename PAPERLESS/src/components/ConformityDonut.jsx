import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function ConformityDonut({ validCount, soonCount, expiredCount, totalCount }) {
  const [hovered, setHovered] = useState(null);
  const validRef = useRef(null);
  const soonRef = useRef(null);
  const expiredRef = useRef(null);

  // Dimensions du camembert
  const size = 196; // carré de 196 px
  const center = size / 2; // centre où on met notre compas
  const strokeWidth = 26; // épaisseur du trait
  const radius = (size - strokeWidth) / 2 - 4; // rayon = 81 px
  const circumference = 2 * Math.PI * radius; // longueur du trait à plat

  let validLen = 0;
  let soonLen = 0;
  let expiredLen = 0;

  if (totalCount > 0) {
    validLen = (validCount / totalCount) * circumference;
    soonLen = (soonCount / totalCount) * circumference;
    expiredLen = (expiredCount / totalCount) * circumference;
  }

  // Score de sérénité au centre (valide = 100%, bientôt expiré = 50%, expiré = 0%)
  const serenityScore =
    totalCount > 0 ? Math.round(((validCount * 1 + soonCount * 0.5) / totalCount) * 100) : 100;

  // Animation GSAP : dessine chaque ruban de 0 jusqu'à sa longueur finale
  useEffect(() => {
    const arcs = [
      { el: validRef.current, len: validLen },
      { el: soonRef.current, len: soonLen },
      { el: expiredRef.current, len: expiredLen },
    ];
    arcs.forEach((arc, index) => {
      if (!arc.el) return;
      gsap.fromTo(
        arc.el,
        { strokeDasharray: `0 ${circumference}` },
        {
          strokeDasharray: `${arc.len} ${circumference}`,
          duration: 0.9,
          delay: 0.1 + index * 0.12,
          ease: 'power3.out',
        }
      );
    });
  }, [validLen, soonLen, expiredLen, circumference]);

  // Texte affiché au centre selon le segment survolé
  const centerText =
    hovered === 'valid'
      ? `${Math.round((validCount / (totalCount || 1)) * 100)}%`
      : hovered === 'soon'
      ? `${Math.round((soonCount / (totalCount || 1)) * 100)}%`
      : hovered === 'expired'
      ? `${Math.round((expiredCount / (totalCount || 1)) * 100)}%`
      : `${serenityScore}%`;

  const centerSub =
    hovered === 'valid' ? 'Conformes' : hovered === 'soon' ? 'Sous 30j' : hovered === 'expired' ? 'Expirés' : 'Sérénité';

  return (
    <div className="relative w-[196px] h-[196px] flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90 overflow-visible">
        {/* 1. Fond gris clair */}
        <circle cx={center} cy={center} r={radius} fill="none" stroke="#E5E0D8" strokeWidth={strokeWidth} />

        {/* 2. Ruban Vert : part de 0 */}
        <circle
          ref={validRef}
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#5E6B47"
          strokeWidth={hovered === 'valid' ? strokeWidth + 4 : strokeWidth}
          strokeDasharray={`${validLen} ${circumference}`}
          strokeDashoffset={0}
          className="transition-all duration-200 cursor-pointer"
          onMouseEnter={() => setHovered('valid')}
          onMouseLeave={() => setHovered(null)}
        />

        {/* 3. Ruban Orange : part après le vert */}
        <circle
          ref={soonRef}
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#A95443"
          strokeWidth={hovered === 'soon' ? strokeWidth + 4 : strokeWidth}
          strokeDasharray={`${soonLen} ${circumference}`}
          strokeDashoffset={-validLen}
          className="transition-all duration-200 cursor-pointer"
          onMouseEnter={() => setHovered('soon')}
          onMouseLeave={() => setHovered(null)}
        />

        {/* 4. Ruban Rouge : part après le vert + l'orange */}
        <circle
          ref={expiredRef}
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#5E2C27"
          strokeWidth={hovered === 'expired' ? strokeWidth + 4 : strokeWidth}
          strokeDasharray={`${expiredLen} ${circumference}`}
          strokeDashoffset={-(validLen + soonLen)}
          className="transition-all duration-200 cursor-pointer"
          onMouseEnter={() => setHovered('expired')}
          onMouseLeave={() => setHovered(null)}
        />
      </svg>

      {/* Pastille centrale */}
      <div className="absolute w-[124px] h-[124px] rounded-full bg-white dark:bg-[#1F1A18] flex flex-col items-center justify-center text-center pointer-events-none">
        <span className="font-mono text-[26px] font-semibold leading-none">{centerText}</span>
        <span className="text-[10px] font-semibold uppercase tracking-widest text-[#6B5E5A] dark:text-[#FAF6F0]/60 mt-1.5">
          {centerSub}
        </span>
      </div>
    </div>
  );
}