import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Lock, LockOpen, ArrowRight } from 'lucide-react';
import { hashPasswordSHA256 } from '../utils/storageUtils.js';

export default function LoginCurtainScreen({ userConfig, onAuthenticated, onUpdateConfig }) {
  const [authMode, setAuthMode] = useState('login');
  const [fullName, setFullName] = useState(userConfig.name || 'Aïda DAHDOUH');
  const [email, setEmail] = useState(userConfig.email || 'aida.dahdouh@paperless.fr');
  const [password, setPassword] = useState('••••••••••••');
  const [errorMsg, setErrorMsg] = useState('');
  const [isUnlocking, setIsUnlocking] = useState(false);

  const screenRef = useRef(null);
  const interactiveAuraRef = useRef(null);
  const cardRef = useRef(null);
  const lockBadgeRef = useRef(null);

  useEffect(() => {
    const reduceMotion = document.documentElement.classList.contains('a11y-reduce-motion');

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { y: 16, opacity: 0, scale: 0.985 },
        { y: 0, opacity: 1, scale: 1, duration: 0.75, ease: 'power3.out' }
      );
    }, screenRef);

    let xTo;
    let yTo;
    if (interactiveAuraRef.current) {
      xTo = gsap.quickTo(interactiveAuraRef.current, 'x', { duration: 0.65, ease: 'power3.out' });
      yTo = gsap.quickTo(interactiveAuraRef.current, 'y', { duration: 0.65, ease: 'power3.out' });
    }

    const onMouseMove = (e) => {
      if (!reduceMotion && xTo && yTo) {
        xTo(e.clientX - window.innerWidth * 0.5);
        yTo(e.clientY - window.innerHeight * 0.5);
      }
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      ctx.revert();
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (authMode === 'register' && fullName.trim().length < 2) {
      setErrorMsg('Veuillez renseigner votre nom complet.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    if (password.trim().length < 4) {
      setErrorMsg('Le mot de passe doit contenir au moins 4 caractères.');
      return;
    }

    setErrorMsg('');
    setIsUnlocking(true);

    const digest = await hashPasswordSHA256(password);
    localStorage.setItem('paperless_auth_sha256', digest);

    let resolvedName = userConfig.name || 'Aïda DAHDOUH';
    if (authMode === 'register' && fullName.trim()) {
      resolvedName = fullName.trim();
    } else if (email.trim().toLowerCase() !== 'aida.dahdouh@paperless.fr') {
      const localPart = email.split('@')[0];
      resolvedName = localPart
        .split(/[._-]/)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
    }

    resolvedName = resolvedName.replace(/aida/gi, 'Aïda');
    onUpdateConfig({ ...userConfig, email: email.trim(), name: resolvedName });

    const tl = gsap.timeline({
      onComplete: () => onAuthenticated(),
    });

    tl.to(lockBadgeRef.current, {
      backgroundColor: 'rgba(101, 107, 75, 0.35)',
      borderColor: 'rgba(101, 107, 75, 0.8)',
      duration: 0.25,
      ease: 'power1.inOut',
    })
      .to(cardRef.current, { opacity: 0, y: -12, scale: 0.985, duration: 0.32, ease: 'power2.in' }, '+=0.08')
      .to(screenRef.current, { opacity: 0, scale: 1.03, duration: 0.45, ease: 'power2.inOut' }, '-=0.12');
  };

  return (
    <div
      ref={screenRef}
      className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#130E0D] flex items-center justify-center px-5"
    >
      {/* FOND STATIQUE ÉDITORIAL (BORDEAUX PROFOND, CUIVRE BRÛLÉ & VERT OLIVE) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute -top-24 -left-20 w-[780px] h-[640px] rounded-full blur-[95px]"
          style={{
            background:
              'radial-gradient(circle at 40% 45%, rgba(164, 72, 58, 0.72) 0%, rgba(132, 47, 48, 0.48) 48%, transparent 80%)',
          }}
        />
        <div
          className="absolute -bottom-28 -right-16 w-[800px] h-[650px] rounded-full blur-[100px]"
          style={{
            background:
              'radial-gradient(circle at 55% 50%, rgba(101, 107, 75, 0.68) 0%, rgba(64, 68, 48, 0.38) 50%, transparent 82%)',
          }}
        />
        <div
          className="absolute top-1/4 right-1/4 w-[580px] h-[460px] rounded-full blur-[105px]"
          style={{
            background:
              'radial-gradient(circle, rgba(164, 72, 58, 0.45) 0%, rgba(46, 24, 22, 0.25) 55%, transparent 80%)',
          }}
        />
        <div
          ref={interactiveAuraRef}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full blur-[90px] opacity-80"
          style={{
            background:
              'radial-gradient(circle, rgba(164, 72, 58, 0.44) 0%, rgba(101, 107, 75, 0.26) 50%, transparent 75%)',
          }}
        />
      </div>

      {/* CARTE MODERNE EN VERRE FUMÉ (10% OPACITÉ) */}
      <div
        ref={cardRef}
        className="relative z-10 w-full max-w-[560px] bg-[#130E0D]/10 backdrop-blur-2xl text-[#FAF6F0] rounded-[28px] p-8 sm:p-10 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.85),inset_0_1px_0_0_rgba(255,255,255,0.16)] border border-white/[0.12] space-y-7"
      >
        <div className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#A4483A]/60 to-transparent" />

        {/* En-tête minimaliste */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              ref={lockBadgeRef}
              className="w-11 h-11 rounded-2xl bg-[#842F30]/25 border border-[#A4483A]/40 text-[#FAF6F0] flex items-center justify-center backdrop-blur-md shrink-0"
            >
              {isUnlocking ? <LockOpen size={18} /> : <Lock size={18} />}
            </div>
            <h1 className="text-[22px] sm:text-[24px] font-medium tracking-tight text-[#FAF6F0]">
              {authMode === 'login' ? 'Bon retour, Aïda' : 'Nouvel espace'}
            </h1>
          </div>

          {/* Switcher segmenté */}
          <div className="flex p-1 rounded-full bg-white/[0.04] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setErrorMsg('');
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                authMode === 'login'
                  ? 'bg-white/[0.14] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]'
                  : 'text-[#FAF6F0]/55 hover:text-[#FAF6F0]'
              }`}
            >
              Connexion
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setErrorMsg('');
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                authMode === 'register'
                  ? 'bg-white/[0.14] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]'
                  : 'text-[#FAF6F0]/55 hover:text-[#FAF6F0]'
              }`}
            >
              Inscription
            </button>
          </div>
        </div>

        {/* Formulaire épuré */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {authMode === 'register' && (
            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium uppercase tracking-wider text-[#FAF6F0]/55">
                Nom complet
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-[#FAF6F0] placeholder-white/30 transition focus:outline-none focus:bg-white/[0.07] focus:border-[#A4483A]/70 focus:ring-2 focus:ring-[#842F30]/25"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium uppercase tracking-wider text-[#FAF6F0]/55">
                Adresse e-mail
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-[#FAF6F0] placeholder-white/30 transition focus:outline-none focus:bg-white/[0.07] focus:border-[#A4483A]/70 focus:ring-2 focus:ring-[#842F30]/25"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium uppercase tracking-wider text-[#FAF6F0]/55">
                Mot de passe
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-[#FAF6F0] placeholder-white/30 transition focus:outline-none focus:bg-white/[0.07] focus:border-[#A4483A]/70 focus:ring-2 focus:ring-[#842F30]/25"
              />
            </div>
          </div>

          {errorMsg && <p className="text-xs text-[#E69A8D] text-center font-medium">{errorMsg}</p>}

          <div className="pt-1">
            <button
              type="submit"
              disabled={isUnlocking}
              className="group w-full py-3.5 rounded-xl bg-gradient-to-r from-[#842F30] to-[#A4483A] hover:brightness-110 text-white text-sm font-medium tracking-wide flex items-center justify-center gap-2 transition-all shadow-[0_12px_30px_-8px_rgba(132,47,48,0.7),inset_0_1px_0_rgba(255,255,255,0.22)] cursor-pointer"
            >
              <span>
                {isUnlocking ? 'Déverrouillage...' : authMode === 'login' ? 'Accéder au coffre' : 'Créer mon espace'}
              </span>
              <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}