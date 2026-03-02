import { useState, useEffect } from 'react';

const KIWIFY_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_KIWIFY_URL) || '#';

interface LandingProps {
  onTryFree: () => void;
  onLogin: () => void;
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: '1px solid #1f1f2a' }}>
      <button onClick={() => setOpen(!open)} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 0', background: 'none', border: 'none', color: '#e0e0e0', fontSize: 15, fontWeight: 600, cursor: 'pointer', fontFamily: "'Poppins',sans-serif", textAlign: 'left', gap: 12 }}>
        {q}
        <span style={{ fontSize: 18, color: '#c9a84c', transform: open ? 'rotate(45deg)' : 'none', transition: '0.2s', flexShrink: 0 }}>+</span>
      </button>
      {open && <p style={{ margin: '0 0 18px', fontSize: 14, color: '#777', lineHeight: 1.7 }}>{a}</p>}
    </div>
  );
}

export default function Landing({ onTryFree, onLogin }: LandingProps) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const features = [
    { icon: '🎨', title: 'Editor Visual', desc: 'Drag-and-drop de textos e imagens direto no canvas.' },
    { icon: '📐', title: '7 Formatos', desc: 'Feed, Story, Post, LinkedIn, Pinterest e mais.' },
    { icon: '🖋️', title: '8 Fontes Premium', desc: 'Poppins, Playfair, Bebas Neue, Montserrat e outras.' },
    { icon: '🌈', title: 'Templates Prontos', desc: 'Dark, Clean, Neon, Sunset — aplique com 1 clique.' },
    { icon: '📦', title: 'Export PNG Alta Res', desc: 'Download individual ou ZIP de todos os cards.' },
    { icon: '💾', title: 'Salva Projetos', desc: 'Seus carrosséis sempre disponíveis na sua conta.' },
  ];

  const plans = [
    { name: 'Grátis', price: 'R$ 0', period: 'para sempre', highlight: false,
      features: ['1 teste sem cadastro', 'Projetos ilimitados', '5 exports/mês', 'Todos os templates', 'Todos os formatos'],
      cta: 'Criar conta grátis', action: onTryFree },
    { name: 'Premium', price: 'R$ 27', period: '/mês', highlight: true,
      features: ['Exports ilimitados', 'Projetos ilimitados', "Sem marca d'água", 'Todos os templates', 'Todos os formatos', 'Suporte prioritário'],
      cta: 'Assinar Premium', action: () => window.open(KIWIFY_URL, '_blank') },
  ];

  const faqs = [
    { q: 'Como funciona o teste gratuito?', a: 'Você pode usar o editor uma vez sem criar conta. Depois pedimos cadastro (é grátis).' },
    { q: 'Qual a diferença entre grátis e premium?', a: "No grátis você tem 5 exports/mês. No premium, ilimitados, sem marca d'água e suporte prioritário." },
    { q: 'Posso cancelar a qualquer momento?', a: 'Sim. Cancele direto pela Kiwify. O acesso continua até o fim do período pago.' },
    { q: 'Os cards têm marca d\'água?', a: 'No plano gratuito sim. No premium as imagens saem limpas em resolução completa.' },
    { q: 'Qual a resolução dos exports?', a: '1080×1350 (Feed), 1080×1920 (Story), 1080×1080 (Post), entre outros.' },
  ];

  const GD = 'linear-gradient(135deg, #c9a84c, #dbb85e)';

  return (
    <div style={{ fontFamily: "'Poppins',sans-serif", background: '#0a0a0f', color: '#e0e0e0', minHeight: '100vh', overflowX: 'hidden' }}>
      <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800;900&display=swap" rel="stylesheet" />

      <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 5vw', height: 64, background: scrolled ? 'rgba(10,10,15,0.96)' : 'transparent', backdropFilter: scrolled ? 'blur(12px)' : 'none', borderBottom: scrolled ? '1px solid #1f1f2a' : '1px solid transparent', transition: 'all 0.3s' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 18, fontWeight: 800 }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: GD, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🎨</div>
          Image Laboratory
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={onLogin} style={{ padding: '9px 20px', background: 'transparent', border: '1px solid #333', borderRadius: 8, color: '#ccc', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Poppins',sans-serif" }}>Entrar</button>
          <button onClick={onTryFree} style={{ padding: '9px 22px', background: GD, border: 'none', borderRadius: 8, color: '#0a0a0a', fontSize: 13, fontWeight: 800, cursor: 'pointer', fontFamily: "'Poppins',sans-serif" }}>Testar grátis</button>
        </div>
      </nav>

      <section style={{ padding: '160px 5vw 100px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '10%', left: '50%', transform: 'translateX(-50%)', width: 600, height: 600, background: 'radial-gradient(circle, #c9a84c18 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 16px', background: '#c9a84c18', border: '1px solid #c9a84c44', borderRadius: 20, fontSize: 12, fontWeight: 600, color: '#c9a84c', marginBottom: 24, letterSpacing: '0.5px' }}>
          ✨ Editor profissional de carrosséis
        </div>
        <h1 style={{ fontSize: 'clamp(36px,6vw,72px)', fontWeight: 900, lineHeight: 1.05, margin: '0 auto 20px', maxWidth: 800, background: 'linear-gradient(135deg,#ffffff 40%,#c9a84c)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Carrosséis que param o scroll.<br />Criados em minutos.
        </h1>
        <p style={{ fontSize: 'clamp(15px,2vw,19px)', color: '#888', maxWidth: 540, margin: '0 auto 40px', lineHeight: 1.65 }}>
          Crie cards profissionais para Instagram, Stories, LinkedIn e mais — sem Canva, sem Photoshop, sem designer.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={onTryFree} style={{ padding: '16px 36px', background: GD, border: 'none', borderRadius: 10, color: '#0a0a0a', fontSize: 15, fontWeight: 800, cursor: 'pointer', fontFamily: "'Poppins',sans-serif", boxShadow: '0 4px 30px rgba(201,168,76,0.35)' }}>
            🚀 Testar grátis agora
          </button>
          <button onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })} style={{ padding: '16px 36px', background: '#ffffff0d', border: '1px solid #333', borderRadius: 10, color: '#ccc', fontSize: 15, fontWeight: 600, cursor: 'pointer', fontFamily: "'Poppins',sans-serif" }}>
            Ver planos
          </button>
        </div>
        <p style={{ marginTop: 16, fontSize: 12, color: '#555' }}>Sem cartão de crédito. Sem compromisso.</p>
      </section>

      <section style={{ padding: '80px 5vw', background: '#0d0d14' }}>
        <h2 style={{ fontSize: 'clamp(24px,4vw,40px)', fontWeight: 800, textAlign: 'center', marginBottom: 12 }}>Tudo que você precisa</h2>
        <p style={{ fontSize: 16, color: '#777', textAlign: 'center', marginBottom: 56 }}>Funcionalidades pensadas para criadores de conteúdo sérios.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 20, maxWidth: 1100, margin: '0 auto' }}>
          {features.map((f, i) => (
            <div key={i} style={{ padding: '28px 24px', background: '#111119', border: '1px solid #1f1f2a', borderRadius: 14 }}>
              <div style={{ fontSize: 32, marginBottom: 14 }}>{f.icon}</div>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8, color: '#fff' }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: '#777', lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: '80px 5vw' }}>
        <h2 style={{ fontSize: 'clamp(24px,4vw,40px)', fontWeight: 800, textAlign: 'center', marginBottom: 12 }}>Como funciona</h2>
        <p style={{ fontSize: 16, color: '#777', textAlign: 'center', marginBottom: 56 }}>3 passos para um carrossel profissional</p>
        <div style={{ display: 'flex', gap: 20, maxWidth: 900, margin: '0 auto', flexWrap: 'wrap', justifyContent: 'center' }}>
          {[
            { n: '01', t: 'Escolha o layout', d: 'Só texto, imagem livre ou fundo. Você decide a estrutura de cada card.' },
            { n: '02', t: 'Personalize', d: 'Arraste textos, ajuste cores, fontes e tamanhos. Tudo em tempo real.' },
            { n: '03', t: 'Baixe em PNG', d: 'Export individual ou ZIP com todos os cards em alta resolução.' },
          ].map((s, i) => (
            <div key={i} style={{ flex: '1 1 240px', textAlign: 'center', padding: '32px 20px', background: '#0d0d14', borderRadius: 14, border: '1px solid #1f1f2a' }}>
              <div style={{ fontSize: 36, fontWeight: 900, color: '#c9a84c', opacity: 0.8, marginBottom: 12 }}>{s.n}</div>
              <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 10 }}>{s.t}</h3>
              <p style={{ fontSize: 14, color: '#666', lineHeight: 1.6, margin: 0 }}>{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" style={{ padding: '80px 5vw', background: '#0d0d14' }}>
        <h2 style={{ fontSize: 'clamp(24px,4vw,40px)', fontWeight: 800, textAlign: 'center', marginBottom: 12 }}>Planos simples</h2>
        <p style={{ fontSize: 16, color: '#777', textAlign: 'center', marginBottom: 56 }}>Comece grátis. Faça upgrade quando quiser.</p>
        <div style={{ display: 'flex', gap: 20, maxWidth: 800, margin: '0 auto', flexWrap: 'wrap', justifyContent: 'center' }}>
          {plans.map((plan, i) => (
            <div key={i} style={{ flex: '1 1 300px', padding: '36px 28px', background: plan.highlight ? 'linear-gradient(145deg,#1a1508,#111)' : '#111119', border: `2px solid ${plan.highlight ? '#c9a84c' : '#1f1f2a'}`, borderRadius: 16, position: 'relative', boxShadow: plan.highlight ? '0 0 60px rgba(201,168,76,0.12)' : 'none' }}>
              {plan.highlight && <div style={{ position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)', background: GD, color: '#0a0a0a', fontSize: 11, fontWeight: 800, padding: '4px 16px', borderRadius: 20, whiteSpace: 'nowrap' }}>🔥 MAIS ESCOLHIDO</div>}
              <div style={{ fontSize: 13, fontWeight: 700, color: plan.highlight ? '#c9a84c' : '#888', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '1px' }}>{plan.name}</div>
              <div style={{ fontSize: 42, fontWeight: 900, color: '#fff', marginBottom: 2 }}>{plan.price}</div>
              <div style={{ fontSize: 13, color: '#555', marginBottom: 28 }}>{plan.period}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
                {plan.features.map((f, j) => (
                  <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: '#ccc' }}>
                    <span style={{ color: plan.highlight ? '#c9a84c' : '#4caf50', fontSize: 16, flexShrink: 0 }}>✓</span>{f}
                  </div>
                ))}
              </div>
              <button onClick={plan.action} style={{ width: '100%', padding: '14px 0', background: plan.highlight ? GD : '#ffffff0d', border: plan.highlight ? 'none' : '1px solid #333', borderRadius: 10, color: plan.highlight ? '#0a0a0a' : '#ccc', fontSize: 14, fontWeight: 800, cursor: 'pointer', fontFamily: "'Poppins',sans-serif" }}>
                {plan.cta}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: '80px 5vw', maxWidth: 720, margin: '0 auto' }}>
        <h2 style={{ fontSize: 'clamp(24px,4vw,40px)', fontWeight: 800, textAlign: 'center', marginBottom: 40 }}>Perguntas frequentes</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {faqs.map((f, i) => <FaqItem key={i} q={f.q} a={f.a} />)}
        </div>
      </section>

      <section style={{ padding: '80px 5vw', textAlign: 'center', background: '#0d0d14' }}>
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>🎨</div>
          <h2 style={{ fontSize: 'clamp(24px,4vw,36px)', fontWeight: 800, marginBottom: 12 }}>Comece a criar agora</h2>
          <p style={{ color: '#666', fontSize: 16, marginBottom: 32 }}>Sem cartão de crédito. Sem download. Funciona no navegador.</p>
          <button onClick={onTryFree} style={{ padding: '16px 40px', background: GD, border: 'none', borderRadius: 10, color: '#0a0a0a', fontSize: 16, fontWeight: 800, cursor: 'pointer', fontFamily: "'Poppins',sans-serif", boxShadow: '0 4px 30px rgba(201,168,76,0.35)' }}>
            🚀 Criar meu primeiro carrossel
          </button>
        </div>
      </section>

      <footer style={{ padding: '32px 5vw', borderTop: '1px solid #1f1f2a', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 700 }}>
          <div style={{ width: 28, height: 28, borderRadius: 7, background: GD, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>🎨</div>
          Image Laboratory
        </div>
        <div style={{ fontSize: 12, color: '#444' }}>© 2025 Image Laboratory. Todos os direitos reservados.</div>
      </footer>
    </div>
  );
}