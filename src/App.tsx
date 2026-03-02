import { useState, useRef, useCallback, useEffect } from "react";
import { supabase, isTrialUsed, markTrialUsed } from "./lib/supabase";
import Landing from "./pages/Landing";

const FONTS = [
  { name: "Poppins", value: "'Poppins', sans-serif", url: "https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600;700;800;900&display=swap" },
  { name: "Playfair Display", value: "'Playfair Display', serif", url: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;800;900&display=swap" },
  { name: "Montserrat", value: "'Montserrat', sans-serif", url: "https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;600;700;800;900&display=swap" },
  { name: "Bebas Neue", value: "'Bebas Neue', sans-serif", url: "https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap" },
  { name: "Lora", value: "'Lora', serif", url: "https://fonts.googleapis.com/css2?family=Lora:wght@400;500;600;700&display=swap" },
  { name: "Oswald", value: "'Oswald', sans-serif", url: "https://fonts.googleapis.com/css2?family=Oswald:wght@300;400;500;600;700&display=swap" },
  { name: "Raleway", value: "'Raleway', sans-serif", url: "https://fonts.googleapis.com/css2?family=Raleway:wght@300;400;500;600;700;800&display=swap" },
  { name: "DM Serif Display", value: "'DM Serif Display', serif", url: "https://fonts.googleapis.com/css2?family=DM+Serif+Display&display=swap" },
];
const CANVAS_SIZES = [
  { name: "Instagram Feed", w: 1080, h: 1350, icon: "▯" },
  { name: "Instagram Story", w: 1080, h: 1920, icon: "▯" },
  { name: "Instagram Post", w: 1080, h: 1080, icon: "◻" },
  { name: "Facebook Post", w: 1200, h: 630, icon: "▬" },
  { name: "LinkedIn Post", w: 1200, h: 1200, icon: "◻" },
  { name: "Pinterest", w: 1000, h: 1500, icon: "▯" },
  { name: "YouTube Thumb", w: 1280, h: 720, icon: "▬" },
];
const TEMPLATES = [
  { name: "Dark Elegante", bg: "#0a0a0a", text: "#ffffff", accent: "#c9a84c", overlay: "#000000", overlayOpacity: 50, font: 0 },
  { name: "Clean Branco", bg: "#ffffff", text: "#1a1a1a", accent: "#2563eb", overlay: "#ffffff", overlayOpacity: 0, font: 2 },
  { name: "Rosa Neon", bg: "#1a0011", text: "#ffffff", accent: "#ff1493", overlay: "#000000", overlayOpacity: 40, font: 3 },
  { name: "Sunset Warm", bg: "#2d1810", text: "#fff5e6", accent: "#ff6b35", overlay: "#000000", overlayOpacity: 30, font: 4 },
  { name: "Ocean Blue", bg: "#0c1929", text: "#e0f0ff", accent: "#00d4ff", overlay: "#000000", overlayOpacity: 45, font: 6 },
  { name: "Forest Green", bg: "#0a1a0a", text: "#e8f5e8", accent: "#4caf50", overlay: "#000000", overlayOpacity: 35, font: 1 },
  { name: "Luxury Gold", bg: "#0d0d0d", text: "#f5e6c8", accent: "#d4a574", overlay: "#000000", overlayOpacity: 55, font: 7 },
  { name: "Coral Vibrant", bg: "#1a0a0a", text: "#ffffff", accent: "#ff6f61", overlay: "#000000", overlayOpacity: 40, font: 5 },
];
const FREE_EXPORT_LIMIT = 5;

const defaultCard = () => ({
  id: Date.now() + Math.random(), layout: "text-only",
  headline: "Seu título aqui", headlineSize: 32,
  body: "Texto de apoio do seu card. Edite como quiser.", bodySize: 16,
  cta: "", ctaSize: 14,
  imageUrl: "", imageFile: null, imagePreview: "",
  bgColor: "#0a0a0a", textColor: "#ffffff", accentColor: "#c9a84c",
  overlayColor: "#000000", overlayOpacity: 50,
  fontIndex: 0, bodyFontIndex: 0,
  textAlign: "center", headlineBold: true,
  bodyBold: false, bodyAlign: "center",
  showNumber: false, cardNumber: "01",
  headlineX: 50, headlineY: 30, bodyX: 50, bodyY: 55, ctaX: 50, ctaY: 80,
  paddingH: 8, paddingV: 8, showBleed: true,
  imageX: 50, imageY: 50, imageW: 80, imageH: 60,
});

const getUsers = () => { try { return JSON.parse(localStorage.getItem("il_users") || "[]"); } catch { return []; } };
const saveUsers = (u: any[]) => localStorage.setItem("il_users", JSON.stringify(u));
const getUserProjects = (uid: string) => { try { return JSON.parse(localStorage.getItem(`il_proj_${uid}`) || "[]"); } catch { return []; } };
const saveUserProjects = (uid: string, p: any[]) => localStorage.setItem(`il_proj_${uid}`, JSON.stringify(p));
const getExportsUsed = (uid: string) => { try { return parseInt(localStorage.getItem(`il_exports_${uid}`) || "0"); } catch { return 0; } };
const incExportsUsed = (uid: string) => localStorage.setItem(`il_exports_${uid}`, String(getExportsUsed(uid) + 1));

const hashPass = async (pw: string) => {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pw));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
};

const I: Record<string, () => JSX.Element> = {
  Plus: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Trash: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3,6 5,6 21,6"/><path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2V6"/></svg>,
  Copy: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5,15H4a2,2,0,0,1-2-2V4A2,2,0,0,1,4,2H13a2,2,0,0,1,2,2V5"/></svg>,
  Download: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21,15v4a2,2,0,0,1-2,2H5a2,2,0,0,1-2-2V15"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
  Image: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21,15 16,10 5,21"/></svg>,
  ChevLeft: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15,18 9,12 15,6"/></svg>,
  ChevRight: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9,18 15,12 9,6"/></svg>,
  Layers: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12,2 2,7 12,12 22,7"/><polyline points="2,17 12,22 22,17"/><polyline points="2,12 12,17 22,12"/></svg>,
  Type: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="4,7 4,4 20,4 20,7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>,
  Palette: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12,2C6.5,2,2,6.5,2,12s4.5,10,10,10c0.9,0,1.7-0.7,1.7-1.7c0-0.4-0.2-0.8-0.4-1.1c-0.3-0.3-0.4-0.7-0.4-1.1c0-0.9,0.7-1.7,1.7-1.7H17c2.8,0,5-2.2,5-5C22,5.9,17.5,2,12,2z"/></svg>,
  Settings: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4,15a1.65,1.65,0,0,0,.33,1.82l.06.06a2,2,0,0,1-2.83,2.83l-.06-.06a1.65,1.65,0,0,0-1.82-.33,1.65,1.65,0,0,0-1,1.51V21a2,2,0,0,1-4,0v-.09A1.65,1.65,0,0,0,9,19.4a1.65,1.65,0,0,0-1.82.33l-.06.06a2,2,0,0,1-2.83-2.83l.06-.06A1.65,1.65,0,0,0,4.68,15a1.65,1.65,0,0,0-1.51-1H3a2,2,0,0,1,0-4h.09A1.65,1.65,0,0,0,4.6,9a1.65,1.65,0,0,0-.33-1.82l-.06-.06a2,2,0,0,1,2.83-2.83l.06.06A1.65,1.65,0,0,0,9,4.68a1.65,1.65,0,0,0,1-1.51V3a2,2,0,0,1,4,0v.09a1.65,1.65,0,0,0,1,1.51,1.65,1.65,0,0,0,1.82-.33l.06-.06a2,2,0,0,1,2.83,2.83l-.06.06A1.65,1.65,0,0,0,19.4,9a1.65,1.65,0,0,0,1.51,1H21a2,2,0,0,1,0,4h-.09A1.65,1.65,0,0,0,19.4,15z"/></svg>,
  Grid: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>,
  AlignL: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/></svg>,
  AlignC: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="10" x2="6" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="18" y1="18" x2="6" y2="18"/></svg>,
  AlignR: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="21" y1="10" x2="7" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="21" y1="18" x2="7" y2="18"/></svg>,
  Move: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="5,9 2,12 5,15"/><polyline points="9,5 12,2 15,5"/><polyline points="15,19 12,22 9,19"/><polyline points="19,9 22,12 19,15"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/></svg>,
  Margin: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 2"><rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="7" width="10" height="10" rx="1" strokeDasharray="0"/></svg>,
  Save: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19,21H5a2,2,0,0,1-2-2V5A2,2,0,0,1,5,3h11l5,5V19A2,2,0,0,1,19,21z"/><polyline points="17,21 17,13 7,13 7,21"/><polyline points="7,3 7,8 15,8"/></svg>,
  Back: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12,19 5,12 12,5"/></svg>,
  Lock: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7,11V7a5,5,0,0,1,10,0v4"/></svg>,
  User: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20,21v-2a4,4,0,0,0-4-4H8a4,4,0,0,0-4,4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  Logout: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9,21H5a2,2,0,0,1-2-2V5A2,2,0,0,1,5,3h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  Clock: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>,
};

function PaywallModal({ type, onClose, onSignup, onLogin }: { type: 'trial' | 'limit', onClose: () => void, onSignup: () => void, onLogin: () => void }) {
  const GD = 'linear-gradient(135deg, #c9a84c, #dbb85e)';
  const KIWIFY_URL = (import.meta as any).env?.VITE_KIWIFY_URL || '#';
  const isTrial = type === 'trial';
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 480, background: '#111119', border: '1px solid #2a2a3a', borderRadius: 20, padding: '40px 32px', textAlign: 'center', fontFamily: "'Poppins',sans-serif" }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>{isTrial ? '🎨' : '🚀'}</div>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#fff', marginBottom: 10 }}>
          {isTrial ? 'Seu teste gratuito acabou' : 'Limite de exports atingido'}
        </h2>
        <p style={{ fontSize: 14, color: '#888', lineHeight: 1.65, marginBottom: 28 }}>
          {isTrial ? 'Crie uma conta gratuita para continuar — é rápido e grátis!' : `Você atingiu ${FREE_EXPORT_LIMIT} exports este mês. Faça upgrade para ilimitado.`}
        </p>
        {isTrial ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button onClick={onSignup} style={{ padding: '14px 0', background: GD, border: 'none', borderRadius: 10, color: '#0a0a0a', fontSize: 15, fontWeight: 800, cursor: 'pointer', fontFamily: "'Poppins',sans-serif" }}>Criar conta grátis (5 exports/mês)</button>
            <button onClick={() => window.open(KIWIFY_URL, '_blank')} style={{ padding: '14px 0', background: '#c9a84c22', border: '1px solid #c9a84c', borderRadius: 10, color: '#c9a84c', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: "'Poppins',sans-serif" }}>👑 Assinar Premium — R$27/mês</button>
            <button onClick={onLogin} style={{ padding: '10px 0', background: 'none', border: 'none', color: '#555', fontSize: 13, cursor: 'pointer', fontFamily: "'Poppins',sans-serif" }}>Já tenho conta — Entrar</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button onClick={() => window.open(KIWIFY_URL, '_blank')} style={{ padding: '14px 0', background: GD, border: 'none', borderRadius: 10, color: '#0a0a0a', fontSize: 15, fontWeight: 800, cursor: 'pointer', fontFamily: "'Poppins',sans-serif" }}>👑 Assinar Premium — R$27/mês</button>
            <button onClick={onClose} style={{ padding: '10px 0', background: 'none', border: 'none', color: '#555', fontSize: 13, cursor: 'pointer', fontFamily: "'Poppins',sans-serif" }}>Fechar</button>
          </div>
        )}
        <div style={{ marginTop: 20, padding: '12px 16px', background: '#0a0a0f', borderRadius: 8, border: '1px solid #1f1f2a', display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          {['Exports ilimitados', "Sem marca d'água", 'Suporte prioritário'].map((f, i) => (
            <div key={i} style={{ fontSize: 12, color: '#c9a84c' }}>✓ {f}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AuthScreen({ onLogin, initialMode = 'login' }: { onLogin: (u: any) => void, initialMode?: 'login' | 'register' }) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const useSupabase = !!(import.meta as any).env?.VITE_SUPABASE_URL;
  const GD = 'linear-gradient(135deg, #c9a84c, #dbb85e)';
  const inp = { width: '100%', padding: '13px 16px', background: '#16161a', border: '1px solid #2a2a30', borderRadius: 10, color: '#e0e0e0', fontSize: 14, outline: 'none', boxSizing: 'border-box' as const, fontFamily: "'Poppins',sans-serif" };

  const handleSubmit = async () => {
    if (!email.trim() || !pass.trim()) { setError('Preencha todos os campos'); return; }
    if (mode === 'register' && !name.trim()) { setError('Digite seu nome'); return; }
    if (pass.length < 6) { setError('Senha deve ter pelo menos 6 caracteres'); return; }
    setLoading(true); setError('');
    if (useSupabase) {
      if (mode === 'register') {
        const { data, error: err } = await supabase.auth.signUp({ email: email.trim(), password: pass, options: { data: { name: name.trim() } } });
        if (err) { setError(err.message); setLoading(false); return; }
        if (data.user) {
          await supabase.from('profiles').upsert({ id: data.user.id, email: email.trim(), name: name.trim(), plan: 'free', exports_used: 0, exports_reset_at: new Date().toISOString() });
          setMsg('Conta criada! Verifique seu email para confirmar.');
        }
      } else {
        const { data, error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pass });
        if (err) { setError('Email ou senha incorretos'); setLoading(false); return; }
        if (data.user) {
          const { data: profile } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
          onLogin({ id: data.user.id, email: data.user.email, name: profile?.name || email, plan: profile?.plan || 'free', exports_used: profile?.exports_used || 0 });
        }
      }
    } else {
      const h = await hashPass(pass);
      const users = getUsers();
      if (mode === 'register') {
        if (users.find((u: any) => u.email?.toLowerCase() === email.trim().toLowerCase())) { setError('Email já cadastrado'); setLoading(false); return; }
        const uid = 'u_' + Date.now();
        users.push({ id: uid, email: email.trim(), name: name.trim(), hash: h, plan: 'free', createdAt: new Date().toISOString() });
        saveUsers(users);
        onLogin({ id: uid, email: email.trim(), name: name.trim(), plan: 'free', exports_used: 0 });
      } else {
        const user = users.find((u: any) => u.email?.toLowerCase() === email.trim().toLowerCase() && u.hash === h);
        if (!user) { setError('Email ou senha incorretos'); setLoading(false); return; }
        onLogin({ id: user.id, email: user.email, name: user.name, plan: user.plan || 'free', exports_used: getExportsUsed(user.id) });
      }
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0c0c0f', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Poppins',sans-serif" }}>
      <div style={{ width: 400, padding: 40, background: '#111114', borderRadius: 16, border: '1px solid #1f1f24', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: GD, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, marginBottom: 16 }}>🎨</div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#e0e0e0', margin: '0 0 4px' }}>Image Laboratory</h1>
          <p style={{ fontSize: 13, color: '#555', margin: 0 }}>Crie carrosséis profissionais</p>
        </div>
        <div style={{ display: 'flex', marginBottom: 24, background: '#0c0c0f', borderRadius: 10, padding: 3 }}>
          {(['login', 'register'] as const).map(m => (
            <button key={m} onClick={() => { setMode(m); setError(''); setMsg(''); }} style={{ flex: 1, padding: '10px 0', background: mode === m ? '#1f1f24' : 'transparent', border: 'none', borderRadius: 8, color: mode === m ? '#c9a84c' : '#555', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'Poppins',sans-serif", textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {m === 'login' ? 'Entrar' : 'Criar conta'}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
          {mode === 'register' && (
            <div>
              <label style={{ fontSize: 11, color: '#777', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Nome</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Seu nome" onKeyDown={e => e.key === 'Enter' && handleSubmit()} style={inp} />
            </div>
          )}
          <div>
            <label style={{ fontSize: 11, color: '#777', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" onKeyDown={e => e.key === 'Enter' && handleSubmit()} style={inp} />
          </div>
          <div>
            <label style={{ fontSize: 11, color: '#777', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Senha</label>
            <input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="••••••••" onKeyDown={e => e.key === 'Enter' && handleSubmit()} style={inp} />
          </div>
        </div>
        {error && <div style={{ padding: '10px 14px', background: '#2a1515', border: '1px solid #4a2a2a', borderRadius: 8, color: '#ff6b6b', fontSize: 12, marginBottom: 16, textAlign: 'center' }}>{error}</div>}
        {msg && <div style={{ padding: '10px 14px', background: '#0a2a1a', border: '1px solid #1a5a3a', borderRadius: 8, color: '#4caf50', fontSize: 12, marginBottom: 16, textAlign: 'center' }}>{msg}</div>}
        <button onClick={handleSubmit} disabled={loading} style={{ width: '100%', padding: '14px 0', background: loading ? '#333' : GD, border: 'none', borderRadius: 10, color: '#0a0a0a', fontSize: 14, fontWeight: 700, cursor: loading ? 'wait' : 'pointer', fontFamily: "'Poppins',sans-serif" }}>
          {loading ? '...' : mode === 'login' ? 'Entrar' : 'Criar conta grátis'}
        </button>
      </div>
    </div>
  );
}

function Dashboard({ user, onOpenProject, onNewProject, onLogout }: { user: any, onOpenProject: (p: any) => void, onNewProject: () => void, onLogout: () => void }) {
  const [projects, setProjects] = useState<any[]>([]);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState('');
  const GD = 'linear-gradient(135deg, #c9a84c, #dbb85e)';
  const KIWIFY = (import.meta as any).env?.VITE_KIWIFY_URL || '#';
  const isPremium = user.plan === 'premium';
  const exportsLeft = FREE_EXPORT_LIMIT - (user.exports_used || 0);

  useEffect(() => { setProjects(getUserProjects(user.id)); }, [user.id]);

  const deleteProject = (pid: string) => { const u = projects.filter(p => p.id !== pid); saveUserProjects(user.id, u); setProjects(u); setConfirmDelete(null); };
  const renameProject = (pid: string) => { if (!renameVal.trim()) return; const u = projects.map(p => p.id === pid ? { ...p, name: renameVal.trim() } : p); saveUserProjects(user.id, u); setProjects(u); setRenaming(null); };
  const duplicateProject = (proj: any) => { const dup = { ...JSON.parse(JSON.stringify(proj)), id: 'p_' + Date.now(), name: proj.name + ' (cópia)', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }; const u = [dup, ...projects]; saveUserProjects(user.id, u); setProjects(u); };
  const fmtDate = (d: string) => { try { return new Date(d).toLocaleDateString('pt-BR') + ' ' + new Date(d).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); } catch { return ''; } };

  return (
    <div style={{ minHeight: '100vh', background: '#0c0c0f', fontFamily: "'Poppins',sans-serif", color: '#e0e0e0' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', height: 60, borderBottom: '1px solid #1f1f24', background: '#111114' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: GD, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🎨</div>
          <span style={{ fontSize: 16, fontWeight: 700 }}>Image Laboratory</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {!isPremium && <><div style={{ fontSize: 11, color: '#666' }}>{Math.max(0, exportsLeft)} exports restantes</div><button onClick={() => window.open(KIWIFY, '_blank')} style={{ padding: '6px 12px', background: '#c9a84c22', border: '1px solid #c9a84c66', borderRadius: 8, color: '#c9a84c', fontSize: 11, fontWeight: 700, cursor: 'pointer', fontFamily: "'Poppins',sans-serif" }}>👑 Upgrade</button></>}
          {isPremium && <div style={{ padding: '4px 10px', background: '#c9a84c22', borderRadius: 8, fontSize: 11, color: '#c9a84c', fontWeight: 700 }}>👑 Premium</div>}
          <div style={{ width: 1, height: 24, background: '#2a2a30' }} />
          <span style={{ fontSize: 12, color: '#555' }}>{user.name || user.email}</span>
          <button onClick={onLogout} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px', background: '#1a1a1e', border: '1px solid #2a2a30', borderRadius: 8, color: '#666', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: "'Poppins',sans-serif" }}><I.Logout /> Sair</button>
        </div>
      </header>

      {!isPremium && exportsLeft <= 2 && (
        <div style={{ background: 'linear-gradient(90deg,#1a1208,#111)', borderBottom: '1px solid #c9a84c33', padding: '10px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <span style={{ fontSize: 13, color: '#c9a84c' }}>⚠️ {exportsLeft <= 0 ? 'Você atingiu o limite de exports.' : `Apenas ${exportsLeft} export${exportsLeft !== 1 ? 's' : ''} restante${exportsLeft !== 1 ? 's' : ''}.`}</span>
          <button onClick={() => window.open(KIWIFY, '_blank')} style={{ padding: '6px 16px', background: GD, border: 'none', borderRadius: 8, color: '#0a0a0a', fontSize: 12, fontWeight: 800, cursor: 'pointer', fontFamily: "'Poppins',sans-serif", whiteSpace: 'nowrap' }}>Assinar Premium — R$27/mês</button>
        </div>
      )}

      <div style={{ maxWidth: 960, margin: '0 auto', padding: '40px 28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 4px' }}>Meus Projetos</h2>
            <p style={{ fontSize: 13, color: '#444', margin: 0 }}>{projects.length} projeto{projects.length !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={onNewProject} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px', background: GD, border: 'none', borderRadius: 10, color: '#0a0a0a', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'Poppins',sans-serif", boxShadow: '0 4px 20px rgba(201,168,76,0.3)' }}><I.Plus /> Novo Projeto</button>
        </div>

        {projects.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#444' }}>
            <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.5 }}>📂</div>
            <p style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Nenhum projeto ainda</p>
            <p style={{ fontSize: 13 }}>Clique em "Novo Projeto" para começar</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 16 }}>
            {[...projects].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).map(p => (
              <div key={p.id} style={{ background: '#111114', border: '1px solid #1f1f24', borderRadius: 12, overflow: 'hidden', cursor: 'pointer' }} onClick={() => { if (!confirmDelete && !renaming) onOpenProject(p); }}>
                <div style={{ height: 140, background: p.cards?.[0]?.bgColor || '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                  {p.cards?.[0]?.imagePreview && <img src={p.cards[0].imagePreview} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.4 }} />}
                  <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '0 20px' }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: p.cards?.[0]?.textColor || '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 200, marginBottom: 6 }}>{p.cards?.[0]?.headline || 'Sem título'}</div>
                    <div style={{ fontSize: 10, color: p.cards?.[0]?.accentColor || '#c9a84c', background: '#00000066', padding: '3px 10px', borderRadius: 20, display: 'inline-block' }}>{p.cards?.length || 0} card{(p.cards?.length || 0) !== 1 ? 's' : ''}</div>
                  </div>
                </div>
                <div style={{ padding: '12px 14px' }}>
                  {renaming === p.id ? (
                    <div style={{ display: 'flex', gap: 4 }} onClick={e => e.stopPropagation()}>
                      <input value={renameVal} onChange={e => setRenameVal(e.target.value)} onKeyDown={e => e.key === 'Enter' && renameProject(p.id)} autoFocus style={{ flex: 1, padding: '6px 8px', background: '#0c0c0f', border: '1px solid #c9a84c', borderRadius: 6, color: '#ddd', fontSize: 12, outline: 'none', fontFamily: "'Poppins',sans-serif" }} />
                      <button onClick={() => renameProject(p.id)} style={{ padding: '6px 10px', background: '#c9a84c22', border: '1px solid #c9a84c', borderRadius: 6, color: '#c9a84c', fontSize: 10, cursor: 'pointer' }}>OK</button>
                    </div>
                  ) : (
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#e0e0e0', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#444', fontSize: 10, marginBottom: 10 }}><I.Clock /> {fmtDate(p.updatedAt)}</div>
                  <div style={{ display: 'flex', gap: 4 }} onClick={e => e.stopPropagation()}>
                    <button onClick={() => onOpenProject(p)} style={{ flex: 1, padding: '7px 0', background: '#c9a84c22', border: '1px solid #c9a84c44', borderRadius: 6, color: '#c9a84c', fontSize: 10, fontWeight: 700, cursor: 'pointer', fontFamily: "'Poppins',sans-serif" }}>Abrir</button>
                    <button onClick={() => { setRenaming(p.id); setRenameVal(p.name); }} style={{ padding: '7px 10px', background: '#16161a', border: '1px solid #2a2a30', borderRadius: 6, color: '#666', fontSize: 10, cursor: 'pointer' }}>✏️</button>
                    <button onClick={() => duplicateProject(p)} style={{ padding: '7px 10px', background: '#16161a', border: '1px solid #2a2a30', borderRadius: 6, color: '#666', fontSize: 10, cursor: 'pointer' }}><I.Copy /></button>
                    {confirmDelete === p.id ? (
                      <><button onClick={() => deleteProject(p.id)} style={{ padding: '7px 10px', background: '#4a1515', border: '1px solid #7a2a2a', borderRadius: 6, color: '#ff6b6b', fontSize: 10, fontWeight: 700, cursor: 'pointer' }}>Sim</button><button onClick={() => setConfirmDelete(null)} style={{ padding: '7px 10px', background: '#16161a', border: '1px solid #2a2a30', borderRadius: 6, color: '#666', fontSize: 10, cursor: 'pointer' }}>Não</button></>
                    ) : (
                      <button onClick={() => setConfirmDelete(p.id)} style={{ padding: '7px 10px', background: '#1a0a0a', border: '1px solid #3a1a1a', borderRadius: 6, color: '#843333', fontSize: 10, cursor: 'pointer' }}><I.Trash /></button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Draggable({ children, x, y, onDrag, containerRef, style = {} }: any) {
  const [dragging, setDragging] = useState(false);
  const [hover, setHover] = useState(false);
  const start = useRef<any>({});
  const down = (e: any) => { e.preventDefault(); e.stopPropagation(); setDragging(true); const r = containerRef.current.getBoundingClientRect(); start.current = { mx: e.clientX, my: e.clientY, sx: x, sy: y, rw: r.width, rh: r.height }; };
  useEffect(() => { if (!dragging) return; const mv = (e: any) => { const nx = start.current.sx + ((e.clientX - start.current.mx) / start.current.rw) * 100; const ny = start.current.sy + ((e.clientY - start.current.my) / start.current.rh) * 100; onDrag(Math.max(0, Math.min(100, nx)), Math.max(0, Math.min(100, ny))); }; const up = () => setDragging(false); window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up); return () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); }; }, [dragging, onDrag]);
  return (<div onMouseDown={down} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, transform: 'translate(-50%,-50%)', cursor: dragging ? 'grabbing' : 'grab', zIndex: dragging ? 20 : 4, outline: dragging ? '2px solid #c9a84c' : hover ? '1px dashed #c9a84c88' : '1px dashed transparent', outlineOffset: 4, borderRadius: 4, transition: dragging ? 'none' : 'outline 0.15s', userSelect: 'none', pointerEvents: 'auto', ...style }}>{children}</div>);
}

function DraggableResizableImage({ src, x, y, w, h, onMove, onResize, containerRef }: any) {
  const [dragging, setDragging] = useState(false); const [resizing, setResizing] = useState(false); const [hover, setHover] = useState(false); const start = useRef<any>({});
  const downMove = (e: any) => { e.preventDefault(); e.stopPropagation(); setDragging(true); const r = containerRef.current.getBoundingClientRect(); start.current = { mx: e.clientX, my: e.clientY, sx: x, sy: y, rw: r.width, rh: r.height }; };
  useEffect(() => { if (!dragging) return; const mv = (e: any) => { const nx = start.current.sx + ((e.clientX - start.current.mx) / start.current.rw) * 100; const ny = start.current.sy + ((e.clientY - start.current.my) / start.current.rh) * 100; onMove(Math.max(-20, Math.min(120, nx)), Math.max(-20, Math.min(120, ny))); }; const up = () => setDragging(false); window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up); return () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); }; }, [dragging, onMove]);
  const downResize = (e: any) => { e.preventDefault(); e.stopPropagation(); setResizing(true); const r = containerRef.current.getBoundingClientRect(); start.current = { mx: e.clientX, my: e.clientY, sw: w, sh: h, rw: r.width, rh: r.height }; };
  useEffect(() => { if (!resizing) return; const mv = (e: any) => { const d = Math.max(((e.clientX - start.current.mx) / start.current.rw) * 100, ((e.clientY - start.current.my) / start.current.rh) * 100); onResize(Math.max(10, Math.min(200, start.current.sw + d)), Math.max(10, Math.min(200, start.current.sh + d))); }; const up = () => setResizing(false); window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up); return () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); }; }, [resizing, onResize]);
  const active = dragging || resizing || hover;
  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, transform: 'translate(-50%,-50%)', zIndex: (dragging || resizing) ? 15 : 2, userSelect: 'none' }}>
      <img src={src} alt="" draggable={false} onMouseDown={downMove} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', borderRadius: 4, cursor: dragging ? 'grabbing' : 'grab', outline: active ? '2px solid #c9a84c' : 'none', outlineOffset: 2 }} />
      <div onMouseDown={downResize} style={{ position: 'absolute', bottom: -4, right: -4, width: 14, height: 14, background: '#c9a84c', border: '2px solid #0a0a0a', borderRadius: 3, cursor: 'nwse-resize', zIndex: 25, opacity: active ? 1 : 0, transition: 'opacity 0.15s' }} />
      {active && <div style={{ position: 'absolute', bottom: -20, left: '50%', transform: 'translateX(-50%)', fontSize: 9, color: '#c9a84c', background: '#000c', padding: '2px 8px', borderRadius: 4, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{Math.round(w)}%×{Math.round(h)}%</div>}
    </div>
  );
}

function CardPreview({ card, canvasSize, scale = 1, onClick, isActive, interactive = false, onUpdateCard, isPremium = true }: any) {
  const font = FONTS[card.fontIndex] || FONTS[0]; const bodyFont = FONTS[card.bodyFontIndex] || FONTS[0];
  const hasImage = card.imagePreview || card.imageUrl; const w = canvasSize.w * scale; const h = canvasSize.h * scale;
  const containerRef = useRef<HTMLDivElement>(null); const padH = (card.paddingH / 100) * w; const padV = (card.paddingV / 100) * h;
  const safeWidth = 100 - (card.paddingH * 2);
  const hs: any = { fontFamily: font.value, fontSize: card.headlineSize * scale, fontWeight: card.headlineBold ? 800 : 400, color: card.textColor, lineHeight: 1.15, textAlign: card.textAlign, margin: 0, wordBreak: 'break-word' };
  const bs: any = { fontFamily: bodyFont.value, fontSize: card.bodySize * scale, fontWeight: card.bodyBold ? 700 : 400, color: card.textColor, opacity: 0.85, lineHeight: 1.5, textAlign: card.bodyAlign, margin: 0, wordBreak: 'break-word' };
  const cs: any = { fontFamily: font.value, fontSize: card.ctaSize * scale, fontWeight: 700, color: card.bgColor, background: card.accentColor, padding: `${8 * scale}px ${20 * scale}px`, borderRadius: 6 * scale, textAlign: 'center', letterSpacing: '0.5px', textTransform: 'uppercase', display: 'inline-block' };
  const ns: any = { display: card.showNumber ? 'flex' : 'none', position: 'absolute', top: 12 * scale, right: 14 * scale, width: 32 * scale, height: 32 * scale, borderRadius: '50%', background: card.accentColor, color: card.bgColor, fontFamily: font.value, fontSize: 14 * scale, fontWeight: 800, alignItems: 'center', justifyContent: 'center', zIndex: 5 };
  const renderBleed = () => { if (!card.showBleed || !interactive) return null; const g = '#ff444418', l = '#ff444466'; return (<><div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: padV, background: g, borderBottom: `1px dashed ${l}`, zIndex: 30, pointerEvents: 'none' }} /><div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: padV, background: g, borderTop: `1px dashed ${l}`, zIndex: 30, pointerEvents: 'none' }} /><div style={{ position: 'absolute', top: padV, left: 0, bottom: padV, width: padH, background: g, borderRight: `1px dashed ${l}`, zIndex: 30, pointerEvents: 'none' }} /><div style={{ position: 'absolute', top: padV, right: 0, bottom: padV, width: padH, background: g, borderLeft: `1px dashed ${l}`, zIndex: 30, pointerEvents: 'none' }} /></>); };
  const imgSrc = card.imagePreview || card.imageUrl;
  const renderImg = () => { if (!hasImage || card.layout === 'text-only') return null; if (interactive) return <DraggableResizableImage src={imgSrc} x={card.imageX} y={card.imageY} w={card.imageW} h={card.imageH} onMove={(nx: number, ny: number) => { onUpdateCard('imageX', nx); onUpdateCard('imageY', ny); }} onResize={(nw: number, nh: number) => { onUpdateCard('imageW', nw); onUpdateCard('imageH', nh); }} containerRef={containerRef} />; return (<div style={{ position: 'absolute', left: `${card.imageX}%`, top: `${card.imageY}%`, width: `${card.imageW}%`, height: `${card.imageH}%`, transform: 'translate(-50%,-50%)', zIndex: 2, overflow: 'hidden', borderRadius: 4 }}><img src={imgSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>); };
  const renderOverlay = () => { if (card.layout !== 'image-bg' || !hasImage) return null; return <div style={{ position: 'absolute', inset: 0, background: card.overlayColor, opacity: card.overlayOpacity / 100, zIndex: 3, pointerEvents: 'none' }} />; };
  const tw = `${safeWidth * (w / 100)}px`;
  const renderDrag = () => (<div ref={containerRef} style={{ position: 'absolute', inset: 0, zIndex: 4, pointerEvents: 'none' }}>{card.headline && <Draggable x={card.headlineX} y={card.headlineY} onDrag={(a: number, b: number) => { onUpdateCard('headlineX', a); onUpdateCard('headlineY', b); }} containerRef={containerRef}><div style={{ ...hs, width: tw, boxSizing: 'border-box' }}>{card.headline}</div></Draggable>}{card.body && <Draggable x={card.bodyX} y={card.bodyY} onDrag={(a: number, b: number) => { onUpdateCard('bodyX', a); onUpdateCard('bodyY', b); }} containerRef={containerRef}><div style={{ ...bs, width: tw, boxSizing: 'border-box' }}>{card.body}</div></Draggable>}{card.cta && <Draggable x={card.ctaX} y={card.ctaY} onDrag={(a: number, b: number) => { onUpdateCard('ctaX', a); onUpdateCard('ctaY', b); }} containerRef={containerRef}><div style={cs}>{card.cta}</div></Draggable>}</div>);
  const renderStatic = () => (<div style={{ position: 'absolute', inset: 0, zIndex: 4, pointerEvents: 'none' }}>{card.headline && <div style={{ position: 'absolute', left: `${card.headlineX}%`, top: `${card.headlineY}%`, transform: 'translate(-50%,-50%)', width: `${safeWidth}%`, ...hs }}>{card.headline}</div>}{card.body && <div style={{ position: 'absolute', left: `${card.bodyX}%`, top: `${card.bodyY}%`, transform: 'translate(-50%,-50%)', width: `${safeWidth}%`, ...bs }}>{card.body}</div>}{card.cta && <div style={{ position: 'absolute', left: `${card.ctaX}%`, top: `${card.ctaY}%`, transform: 'translate(-50%,-50%)', ...cs }}>{card.cta}</div>}</div>);
  return (
    <div ref={interactive ? containerRef : undefined} onClick={onClick} style={{ width: w, height: h, background: card.bgColor, overflow: 'hidden', position: 'relative', cursor: onClick ? 'pointer' : 'default', borderRadius: 4, boxShadow: isActive ? '0 0 0 2px #c9a84c' : '0 2px 12px rgba(0,0,0,0.4)', flexShrink: 0 }}>
      <div style={ns}>{card.cardNumber}</div>
      {renderImg()}{renderOverlay()}{interactive ? renderDrag() : renderStatic()}{renderBleed()}
      {!isPremium && !interactive && <div style={{ position: 'absolute', bottom: 8, right: 8, fontSize: 8, color: 'rgba(255,255,255,0.4)', fontFamily: 'monospace', zIndex: 50, background: 'rgba(0,0,0,0.4)', padding: '2px 6px', borderRadius: 4 }}>Image Laboratory</div>}
    </div>
  );
}

function Section({ title, icon, children, defaultOpen = true }: any) {
  const [open, setOpen] = useState(defaultOpen);
  return (<div style={{ borderBottom: '1px solid #222' }}><button onClick={() => setOpen(!open)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', background: 'none', border: 'none', color: '#888', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', cursor: 'pointer', fontFamily: "'Poppins',sans-serif" }}>{icon}<span style={{ flex: 1, textAlign: 'left' }}>{title}</span><span style={{ transform: open ? 'rotate(90deg)' : 'rotate(0)', transition: '0.2s', fontSize: 10 }}>▶</span></button>{open && <div style={{ padding: '0 16px 16px' }}>{children}</div>}</div>);
}
function ColorInput({ label, value, onChange }: any) { return (<div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}><div style={{ position: 'relative', width: 28, height: 28, borderRadius: 6, overflow: 'hidden', border: '1px solid #333', flexShrink: 0 }}><input type="color" value={value} onChange={e => onChange(e.target.value)} style={{ position: 'absolute', inset: -4, width: 36, height: 36, cursor: 'pointer', border: 'none' }} /></div><span style={{ fontSize: 12, color: '#888', flex: 1 }}>{label}</span><input type="text" value={value} onChange={e => onChange(e.target.value)} style={{ width: 72, padding: '4px 6px', background: '#181818', border: '1px solid #333', borderRadius: 4, color: '#ccc', fontSize: 11, fontFamily: 'monospace', textAlign: 'center' }} /></div>); }
function SliderInput({ label, value, onChange, min = 0, max = 100, suffix = '' }: any) { return (<div style={{ marginBottom: 8 }}><div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}><span style={{ fontSize: 12, color: '#888' }}>{label}</span><span style={{ fontSize: 11, color: '#555', fontFamily: 'monospace' }}>{value}{suffix}</span></div><input type="range" min={min} max={max} value={value} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', accentColor: '#c9a84c', height: 4 }} /></div>); }
function TextArea({ label, value, onChange, rows = 2 }: any) { return (<div style={{ marginBottom: 10 }}><label style={{ fontSize: 12, color: '#888', display: 'block', marginBottom: 4 }}>{label}</label><textarea value={value} onChange={e => onChange(e.target.value)} rows={rows} style={{ width: '100%', padding: '8px 10px', background: '#181818', border: '1px solid #2a2a2a', borderRadius: 6, color: '#ddd', fontSize: 13, fontFamily: "'Poppins',sans-serif", resize: 'vertical', lineHeight: 1.5, outline: 'none', boxSizing: 'border-box' }} /></div>); }

function Editor({ user, project, onBack, onPaywall }: { user: any, project: any, onBack: () => void, onPaywall: (t: 'trial' | 'limit') => void }) {
  const [cards, setCards] = useState<any[]>(project.cards || [defaultCard()]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [canvasIdx, setCanvasIdx] = useState(project.canvasIdx || 0);
  const [exporting, setExporting] = useState(false);
  const [sidebarTab, setSidebarTab] = useState('edit');
  const [saved, setSaved] = useState(true);
  const [projName, setProjName] = useState(project.name);
  const isPremium = user?.plan === 'premium';
  const isGuest = !user;
  const canvasSize = CANVAS_SIZES[canvasIdx];
  const card = cards[activeIdx] || cards[0];
  const hasImg = card.imagePreview || card.imageUrl;
  const GD = 'linear-gradient(135deg, #c9a84c, #dbb85e)';

  useEffect(() => { FONTS.forEach(f => { if (!document.querySelector(`link[href="${f.url}"]`)) { const l = document.createElement('link'); l.href = f.url; l.rel = 'stylesheet'; document.head.appendChild(l); } }); }, []);
  useEffect(() => { if (!(window as any).JSZip && !document.querySelector('script[src*="jszip"]')) { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'; document.head.appendChild(s); } }, []);
  useEffect(() => { setSaved(false); }, [cards, canvasIdx]);
  useEffect(() => { const t = setInterval(() => { if (!saved && user) doSave(); }, 30000); return () => clearInterval(t); }, [cards, canvasIdx, saved, projName, user]);

  const doSave = useCallback(() => {
    if (!user) return;
    const projects = getUserProjects(user.id);
    const updated = projects.map((p: any) => p.id === project.id ? { ...p, name: projName, canvasIdx, cards: cards.map((c: any) => ({ ...c, imageFile: null })), updatedAt: new Date().toISOString() } : p);
    if (!updated.find((p: any) => p.id === project.id)) updated.unshift({ id: project.id, name: projName, canvasIdx, cards: cards.map((c: any) => ({ ...c, imageFile: null })), createdAt: project.createdAt, updatedAt: new Date().toISOString() });
    saveUserProjects(user.id, updated); setSaved(true);
  }, [user, project.id, projName, canvasIdx, cards]);

  const checkExportAllowed = (): boolean => {
    if (isPremium) return true;
    if (isGuest) { if (isTrialUsed()) { onPaywall('trial'); return false; } return true; }
    if (getExportsUsed(user.id) >= FREE_EXPORT_LIMIT) { onPaywall('limit'); return false; }
    return true;
  };

  const updateCard = useCallback((key: string, val: any) => { setCards(prev => prev.map((c, i) => i === activeIdx ? { ...c, [key]: val } : c)); }, [activeIdx]);
  const addCard = () => { const n = { ...defaultCard(), bgColor: card.bgColor, textColor: card.textColor, accentColor: card.accentColor, fontIndex: card.fontIndex, bodyFontIndex: card.bodyFontIndex, overlayColor: card.overlayColor, overlayOpacity: card.overlayOpacity, paddingH: card.paddingH, paddingV: card.paddingV, showBleed: card.showBleed }; setCards(prev => [...prev, n]); setActiveIdx(cards.length); };
  const duplicateCard = () => { const d = { ...card, id: Date.now() + Math.random() }; setCards(prev => [...prev.slice(0, activeIdx + 1), d, ...prev.slice(activeIdx + 1)]); setActiveIdx(activeIdx + 1); };
  const removeCard = (idx: number) => { if (cards.length <= 1) return; setCards(prev => prev.filter((_, i) => i !== idx)); if (activeIdx >= idx && activeIdx > 0) setActiveIdx(activeIdx - 1); };
  const moveCard = (f: number, t: number) => { if (t < 0 || t >= cards.length) return; const a = [...cards]; const [it] = a.splice(f, 1); a.splice(t, 0, it); setCards(a); setActiveIdx(t); };
  const applyTemplate = (t: any) => { updateCard('bgColor', t.bg); updateCard('textColor', t.text); updateCard('accentColor', t.accent); updateCard('overlayColor', t.overlay); updateCard('overlayOpacity', t.overlayOpacity); updateCard('fontIndex', t.font); updateCard('bodyFontIndex', t.font); };
  const handleImageUpload = (e: any) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = (ev: any) => { updateCard('imagePreview', ev.target.result); updateCard('imageFile', f); updateCard('imageX', 50); updateCard('imageY', 50); updateCard('imageW', 80); updateCard('imageH', 60); }; r.readAsDataURL(f); };

  const renderCardToCanvas = async (c: any): Promise<HTMLCanvasElement> => {
    const cv = document.createElement('canvas'); cv.width = canvasSize.w; cv.height = canvasSize.h;
    const ctx = cv.getContext('2d')!; const ft = FONTS[c.fontIndex] || FONTS[0]; const bf = FONTS[c.bodyFontIndex] || FONTS[0];
    ctx.fillStyle = c.bgColor; ctx.fillRect(0, 0, cv.width, cv.height);
    if ((c.imagePreview || c.imageUrl) && c.layout !== 'text-only') { const img = new Image(); img.crossOrigin = 'anonymous'; try { await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = c.imagePreview || c.imageUrl; }); const iw = (c.imageW / 100) * cv.width, ih = (c.imageH / 100) * cv.height, ix = (c.imageX / 100) * cv.width - iw / 2, iy = (c.imageY / 100) * cv.height - ih / 2; const ir = img.width / img.height, br = iw / ih; let sx, sy, sw, sh; if (ir > br) { sh = img.height; sw = sh * br; sx = (img.width - sw) / 2; sy = 0; } else { sw = img.width; sh = sw / br; sx = 0; sy = (img.height - sh) / 2; } ctx.drawImage(img, sx, sy, sw, sh, ix, iy, iw, ih); if (c.layout === 'image-bg') { ctx.fillStyle = c.overlayColor; ctx.globalAlpha = c.overlayOpacity / 100; ctx.fillRect(ix, iy, iw, ih); ctx.globalAlpha = 1; } } catch {} }
    if (c.showNumber) { const s = 40, bx = cv.width - s - 18, by = 18; ctx.fillStyle = c.accentColor; ctx.beginPath(); ctx.arc(bx + s / 2, by + s / 2, s / 2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = c.bgColor; ctx.font = `800 18px ${ft.value}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c.cardNumber, bx + s / 2, by + s / 2 + 1); }
    const wt = (t: string, mw: number, fs: number, b: boolean, uf: any) => { ctx.font = `${b ? 800 : 400} ${fs}px ${uf.value}`; const ws = t.split(' '), ls: string[] = []; let l = ''; for (const w of ws) { const tt = l + (l ? ' ' : '') + w; if (ctx.measureText(tt).width > mw && l) { ls.push(l); l = w; } else l = tt; } if (l) ls.push(l); return ls; };
    const mw = cv.width * ((100 - c.paddingH * 2) / 100);
    if (c.headline) { const cx = (c.headlineX / 100) * cv.width, cy = (c.headlineY / 100) * cv.height; const ls = wt(c.headline, mw, c.headlineSize, c.headlineBold, ft); ctx.fillStyle = c.textColor; ctx.font = `${c.headlineBold ? 800 : 400} ${c.headlineSize}px ${ft.value}`; ctx.textAlign = c.textAlign as any; const lh = c.headlineSize * 1.15; let y = cy - (ls.length * lh) / 2; ls.forEach(l => { ctx.fillText(l, cx, y + c.headlineSize * 0.85); y += lh; }); }
    if (c.body) { const cx = (c.bodyX / 100) * cv.width, cy = (c.bodyY / 100) * cv.height; const ls = wt(c.body, mw, c.bodySize, c.bodyBold, bf); ctx.fillStyle = c.textColor; ctx.globalAlpha = 0.85; ctx.font = `${c.bodyBold ? 700 : 400} ${c.bodySize}px ${bf.value}`; ctx.textAlign = c.bodyAlign as any; const lh = c.bodySize * 1.5; let y = cy - (ls.length * lh) / 2; ls.forEach(l => { ctx.fillText(l, cx, y + c.bodySize * 0.85); y += lh; }); ctx.globalAlpha = 1; }
    if (c.cta) { const cx = (c.ctaX / 100) * cv.width, cy = (c.ctaY / 100) * cv.height; ctx.font = `700 ${c.ctaSize}px ${ft.value}`; const cw = ctx.measureText(c.cta.toUpperCase()).width; const px = 28, py = 12, bw = cw + px * 2, bh = c.ctaSize + py * 2; ctx.fillStyle = c.accentColor; ctx.beginPath(); ctx.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, 8); ctx.fill(); ctx.fillStyle = c.bgColor; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c.cta.toUpperCase(), cx, cy + 1); }
    if (!isPremium) { ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.font = `400 ${cv.width * 0.018}px sans-serif`; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText('Image Laboratory', cv.width - 16, cv.height - 16); }
    return cv;
  };

  const exportCard = async (idx: number) => {
    if (!checkExportAllowed()) return;
    setExporting(true);
    try { const cv = await renderCardToCanvas(cards[idx]); const link = document.createElement('a'); link.download = `card-${idx + 1}.png`; link.href = cv.toDataURL('image/png', 1.0); link.click(); if (isGuest) markTrialUsed(); else incExportsUsed(user.id); } catch (err) { alert('Erro ao exportar.'); }
    setExporting(false);
  };

  const exportZip = async () => {
    if (!checkExportAllowed()) return;
    if (!(window as any).JSZip) { alert('Aguarde JSZip carregar...'); return; }
    setExporting(true);
    try {
      const zip = new (window as any).JSZip();
      for (let i = 0; i < cards.length; i++) { const cv = await renderCardToCanvas(cards[i]); zip.file(`card-${String(i + 1).padStart(2, '0')}.png`, cv.toDataURL('image/png').split(',')[1], { base64: true }); }
      const blob = await zip.generateAsync({ type: 'blob' }); const link = document.createElement('a'); link.download = `${projName.replace(/\s/g, '-')}.zip`; link.href = URL.createObjectURL(blob); link.click(); URL.revokeObjectURL(link.href);
      if (isGuest) markTrialUsed(); else incExportsUsed(user.id);
    } catch (err) { alert('Erro ZIP.'); }
    setExporting(false);
  };

  const previewScale = Math.min(420 / canvasSize.w, 520 / canvasSize.h, 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#111114', color: '#e0e0e0', fontFamily: "'Poppins',sans-serif", overflow: 'hidden' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', height: 52, background: '#0c0c0f', borderBottom: '1px solid #1f1f24', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={() => { doSave(); onBack(); }} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 10px', background: '#1a1a1e', border: '1px solid #2a2a30', borderRadius: 6, color: '#777', fontSize: 11, cursor: 'pointer', fontFamily: "'Poppins',sans-serif" }}><I.Back /> {isGuest ? 'Início' : 'Projetos'}</button>
          <input type="text" value={projName} onChange={e => setProjName(e.target.value)} style={{ background: 'transparent', border: 'none', color: '#e0e0e0', fontSize: 14, fontWeight: 700, outline: 'none', fontFamily: "'Poppins',sans-serif", width: 180 }} />
          {!isGuest && <span style={{ fontSize: 9, color: saved ? '#4caf50' : '#c9a84c', background: saved ? '#4caf5022' : '#c9a84c22', padding: '2px 8px', borderRadius: 10 }}>{saved ? '✓ Salvo' : '● Alterado'}</span>}
          {isGuest && <span style={{ fontSize: 10, color: '#c9a84c', background: '#c9a84c18', padding: '3px 10px', borderRadius: 10 }}>Modo teste</span>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          {!isGuest && <button onClick={doSave} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 10px', background: saved ? '#16161a' : '#c9a84c22', border: saved ? '1px solid #2a2a30' : '1px solid #c9a84c44', borderRadius: 6, color: saved ? '#555' : '#c9a84c', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: "'Poppins',sans-serif" }}><I.Save /> Salvar</button>}
          <div style={{ width: 1, height: 24, background: '#2a2a30', margin: '0 2px' }} />
          <select value={canvasIdx} onChange={e => setCanvasIdx(Number(e.target.value))} style={{ background: '#1a1a1e', border: '1px solid #2a2a30', borderRadius: 6, color: '#ccc', padding: '6px 8px', fontSize: 10, cursor: 'pointer', outline: 'none', fontFamily: "'Poppins',sans-serif" }}>
            {CANVAS_SIZES.map((s, i) => <option key={i} value={i}>{s.icon} {s.name}</option>)}
          </select>
          <button onClick={() => exportCard(activeIdx)} disabled={exporting} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 10px', background: exporting ? '#333' : GD, border: 'none', borderRadius: 6, color: '#0a0a0a', fontSize: 11, fontWeight: 700, cursor: exporting ? 'wait' : 'pointer', fontFamily: "'Poppins',sans-serif" }}><I.Download /> PNG</button>
          {cards.length > 1 && <button onClick={exportZip} disabled={exporting} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 10px', background: '#1a1a1e', border: '1px solid #c9a84c44', borderRadius: 6, color: '#c9a84c', fontSize: 11, fontWeight: 600, cursor: exporting ? 'wait' : 'pointer', fontFamily: "'Poppins',sans-serif" }}><I.Download /> ZIP ({cards.length})</button>}
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <aside style={{ width: 280, background: '#0c0c0f', borderRight: '1px solid #1f1f24', overflowY: 'auto', flexShrink: 0 }}>
          <div style={{ display: 'flex', borderBottom: '1px solid #1f1f24' }}>
            {[{ id: 'edit', label: 'Editar', icon: <I.Type /> }, { id: 'templates', label: 'Templates', icon: <I.Grid /> }].map(tab => (
              <button key={tab.id} onClick={() => setSidebarTab(tab.id)} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '10px 0', background: sidebarTab === tab.id ? '#16161a' : 'transparent', border: 'none', borderBottom: sidebarTab === tab.id ? '2px solid #c9a84c' : '2px solid transparent', color: sidebarTab === tab.id ? '#e0e0e0' : '#444', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: "'Poppins',sans-serif" }}>{tab.icon} {tab.label}</button>
            ))}
          </div>
          {sidebarTab === 'edit' ? (<>
            <Section title="Layout" icon={<I.Layers />}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                {[{ id: 'text-only', label: 'Só Texto', icon: 'T' }, { id: 'image-free', label: 'Img Livre', icon: '🖼' }, { id: 'image-bg', label: 'Img Fundo', icon: '☐' }].map(l => (
                  <button key={l.id} onClick={() => updateCard('layout', l.id)} style={{ padding: '8px 4px', background: card.layout === l.id ? '#c9a84c22' : '#16161a', border: card.layout === l.id ? '1px solid #c9a84c' : '1px solid #2a2a30', borderRadius: 6, color: card.layout === l.id ? '#c9a84c' : '#666', fontSize: 10, fontWeight: 600, cursor: 'pointer', fontFamily: "'Poppins',sans-serif" }}><div style={{ fontSize: 16, marginBottom: 2 }}>{l.icon}</div>{l.label}</button>
                ))}
              </div>
            </Section>
            <Section title="Textos" icon={<I.Type />}>
              <TextArea label="Título" value={card.headline} onChange={(v: string) => updateCard('headline', v)} rows={2} />
              <SliderInput label="Tamanho título" value={card.headlineSize} onChange={(v: number) => updateCard('headlineSize', v)} min={14} max={72} suffix="px" />
              <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
                <button onClick={() => updateCard('headlineBold', !card.headlineBold)} style={{ padding: '4px 10px', background: card.headlineBold ? '#c9a84c33' : '#16161a', border: card.headlineBold ? '1px solid #c9a84c' : '1px solid #2a2a30', borderRadius: 4, color: card.headlineBold ? '#c9a84c' : '#666', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>B</button>
                {(['left', 'center', 'right'] as const).map(a => <button key={a} onClick={() => updateCard('textAlign', a)} style={{ padding: '4px 8px', background: card.textAlign === a ? '#c9a84c33' : '#16161a', border: card.textAlign === a ? '1px solid #c9a84c' : '1px solid #2a2a30', borderRadius: 4, color: card.textAlign === a ? '#c9a84c' : '#666', cursor: 'pointer' }}>{a === 'left' ? <I.AlignL /> : a === 'center' ? <I.AlignC /> : <I.AlignR />}</button>)}
              </div>
              <div style={{ marginBottom: 12 }}><label style={{ fontSize: 11, color: '#666', display: 'block', marginBottom: 4 }}>Fonte título</label><select value={card.fontIndex} onChange={e => updateCard('fontIndex', Number(e.target.value))} style={{ width: '100%', padding: '6px 10px', background: '#181818', border: '1px solid #2a2a30', borderRadius: 6, color: '#ddd', fontSize: 11, cursor: 'pointer', outline: 'none' }}>{FONTS.map((f, i) => <option key={i} value={i}>{f.name}</option>)}</select></div>
              <div style={{ height: 1, background: '#2a2a30', margin: '4px 0 12px' }} />
              <TextArea label="Texto de apoio" value={card.body} onChange={(v: string) => updateCard('body', v)} rows={3} />
              <SliderInput label="Tamanho texto" value={card.bodySize} onChange={(v: number) => updateCard('bodySize', v)} min={10} max={36} suffix="px" />
              <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
                <button onClick={() => updateCard('bodyBold', !card.bodyBold)} style={{ padding: '4px 10px', background: card.bodyBold ? '#c9a84c33' : '#16161a', border: card.bodyBold ? '1px solid #c9a84c' : '1px solid #2a2a30', borderRadius: 4, color: card.bodyBold ? '#c9a84c' : '#666', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>B</button>
                {(['left', 'center', 'right'] as const).map(a => <button key={a} onClick={() => updateCard('bodyAlign', a)} style={{ padding: '4px 8px', background: card.bodyAlign === a ? '#c9a84c33' : '#16161a', border: card.bodyAlign === a ? '1px solid #c9a84c' : '1px solid #2a2a30', borderRadius: 4, color: card.bodyAlign === a ? '#c9a84c' : '#666', cursor: 'pointer' }}>{a === 'left' ? <I.AlignL /> : a === 'center' ? <I.AlignC /> : <I.AlignR />}</button>)}
              </div>
              <div style={{ marginBottom: 12 }}><label style={{ fontSize: 11, color: '#666', display: 'block', marginBottom: 4 }}>Fonte corpo</label><select value={card.bodyFontIndex} onChange={e => updateCard('bodyFontIndex', Number(e.target.value))} style={{ width: '100%', padding: '6px 10px', background: '#181818', border: '1px solid #2a2a30', borderRadius: 6, color: '#ddd', fontSize: 11, cursor: 'pointer', outline: 'none' }}>{FONTS.map((f, i) => <option key={i} value={i}>{f.name}</option>)}</select></div>
              <TextArea label="Botão CTA" value={card.cta} onChange={(v: string) => updateCard('cta', v)} rows={1} />
              <SliderInput label="Tamanho CTA" value={card.ctaSize} onChange={(v: number) => updateCard('ctaSize', v)} min={10} max={28} suffix="px" />
              <div style={{ marginTop: 8, padding: '8px 10px', background: '#16161a', borderRadius: 6, border: '1px solid #2a2a30' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}><I.Move /><span style={{ fontSize: 10, color: '#c9a84c', fontWeight: 600 }}>Arraste textos e imagem no canvas</span></div>
                <button onClick={() => { updateCard('headlineX', 50); updateCard('headlineY', 30); updateCard('bodyX', 50); updateCard('bodyY', 55); updateCard('ctaX', 50); updateCard('ctaY', 80); updateCard('imageX', 50); updateCard('imageY', 50); updateCard('imageW', 80); updateCard('imageH', 60); }} style={{ width: '100%', padding: '5px', background: '#0c0c0f', border: '1px solid #2a2a30', borderRadius: 4, color: '#666', fontSize: 10, cursor: 'pointer', fontFamily: "'Poppins',sans-serif" }}>Resetar posições</button>
              </div>
            </Section>
            <Section title="Imagem" icon={<I.Image />} defaultOpen={card.layout !== 'text-only'}>
              <div style={{ marginBottom: 8 }}><label style={{ fontSize: 12, color: '#888', display: 'block', marginBottom: 4 }}>URL</label><input type="text" placeholder="https://..." value={card.imageUrl} onChange={e => { updateCard('imageUrl', e.target.value); updateCard('imagePreview', ''); }} style={{ width: '100%', padding: '7px 10px', background: '#181818', border: '1px solid #2a2a30', borderRadius: 6, color: '#ddd', fontSize: 12, outline: 'none', boxSizing: 'border-box', fontFamily: "'Poppins',sans-serif" }} /></div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}><label style={{ flex: 1, padding: '8px 0', background: '#16161a', border: '1px dashed #2a2a30', borderRadius: 6, color: '#777', fontSize: 11, fontWeight: 600, cursor: 'pointer', textAlign: 'center' }}>📁 Upload<input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} /></label>{hasImg && <button onClick={() => { updateCard('imagePreview', ''); updateCard('imageUrl', ''); }} style={{ padding: '8px 12px', background: '#1a0a0a', border: '1px solid #4a2a2a', borderRadius: 6, color: '#ff6b6b', fontSize: 10, cursor: 'pointer' }}>Remover</button>}</div>
              {hasImg && <div style={{ width: '100%', height: 80, borderRadius: 6, overflow: 'hidden', marginBottom: 8, border: '1px solid #2a2a30' }}><img src={card.imagePreview || card.imageUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>}
              {hasImg && card.layout !== 'text-only' && (<div style={{ padding: '8px 10px', background: '#16161a', borderRadius: 6, border: '1px solid #2a2a30' }}><SliderInput label="Largura" value={Math.round(card.imageW)} onChange={(v: number) => updateCard('imageW', v)} min={10} max={200} suffix="%" /><SliderInput label="Altura" value={Math.round(card.imageH)} onChange={(v: number) => updateCard('imageH', v)} min={10} max={200} suffix="%" /><button onClick={() => { updateCard('imageX', 50); updateCard('imageY', 50); updateCard('imageW', 100); updateCard('imageH', 100); }} style={{ width: '100%', padding: '5px', background: '#0c0c0f', border: '1px solid #2a2a30', borderRadius: 4, color: '#666', fontSize: 10, cursor: 'pointer', marginTop: 4 }}>Preencher tudo</button></div>)}
            </Section>
            <Section title="Cores" icon={<I.Palette />}>
              <ColorInput label="Fundo" value={card.bgColor} onChange={(v: string) => updateCard('bgColor', v)} />
              <ColorInput label="Texto" value={card.textColor} onChange={(v: string) => updateCard('textColor', v)} />
              <ColorInput label="Destaque" value={card.accentColor} onChange={(v: string) => updateCard('accentColor', v)} />
              {card.layout === 'image-bg' && (<><div style={{ height: 8 }} /><ColorInput label="Overlay" value={card.overlayColor} onChange={(v: string) => updateCard('overlayColor', v)} /><SliderInput label="Opacidade" value={card.overlayOpacity} onChange={(v: number) => updateCard('overlayOpacity', v)} suffix="%" /></>)}
            </Section>
            <Section title="Sangria" icon={<I.Margin />} defaultOpen={false}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}><label style={{ fontSize: 12, color: '#888', flex: 1 }}>Guias</label><button onClick={() => updateCard('showBleed', !card.showBleed)} style={{ width: 40, height: 22, borderRadius: 11, background: card.showBleed ? '#c9a84c' : '#333', border: 'none', cursor: 'pointer', position: 'relative' }}><div style={{ width: 16, height: 16, borderRadius: '50%', background: '#fff', position: 'absolute', top: 3, left: card.showBleed ? 21 : 3, transition: '0.2s' }} /></button></div>
              <SliderInput label="Horizontal" value={card.paddingH} onChange={(v: number) => updateCard('paddingH', v)} min={0} max={20} suffix="%" />
              <SliderInput label="Vertical" value={card.paddingV} onChange={(v: number) => updateCard('paddingV', v)} min={0} max={20} suffix="%" />
            </Section>
            <Section title="Numeração" icon={<I.Settings />} defaultOpen={false}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}><label style={{ fontSize: 12, color: '#888', flex: 1 }}>Mostrar</label><button onClick={() => updateCard('showNumber', !card.showNumber)} style={{ width: 40, height: 22, borderRadius: 11, background: card.showNumber ? '#c9a84c' : '#333', border: 'none', cursor: 'pointer', position: 'relative' }}><div style={{ width: 16, height: 16, borderRadius: '50%', background: '#fff', position: 'absolute', top: 3, left: card.showNumber ? 21 : 3, transition: '0.2s' }} /></button></div>
              {card.showNumber && <div style={{ marginBottom: 8 }}><input type="text" value={card.cardNumber} onChange={e => updateCard('cardNumber', e.target.value)} maxLength={3} style={{ width: 60, padding: '6px 10px', background: '#181818', border: '1px solid #2a2a30', borderRadius: 6, color: '#ddd', fontSize: 14, fontWeight: 700, textAlign: 'center', outline: 'none', fontFamily: 'monospace' }} /></div>}
              <button onClick={() => setCards(prev => prev.map((c, i) => ({ ...c, showNumber: true, cardNumber: String(i + 1).padStart(2, '0') })))} style={{ width: '100%', padding: '7px', background: '#16161a', border: '1px solid #2a2a30', borderRadius: 6, color: '#666', fontSize: 11, cursor: 'pointer' }}>Numerar todos</button>
            </Section>
          </>) : (
            <div style={{ padding: 16 }}>
              <p style={{ fontSize: 11, color: '#444', marginBottom: 12 }}>Clique para aplicar</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {TEMPLATES.map((t, i) => (
                  <button key={i} onClick={() => applyTemplate(t)} style={{ padding: 0, border: '1px solid #2a2a30', borderRadius: 8, overflow: 'hidden', cursor: 'pointer', background: 'none' }}>
                    <div style={{ height: 48, background: t.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}><div style={{ width: 12, height: 12, borderRadius: '50%', background: t.accent }} /><div style={{ width: 24, height: 3, borderRadius: 2, background: t.text }} /></div>
                    <div style={{ padding: '6px 8px', background: '#16161a', fontSize: 10, color: '#666', fontWeight: 600 }}>{t.name}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>

        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#1b1b22', padding: 20, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(#ffffff05 1px,transparent 1px),linear-gradient(90deg,#ffffff05 1px,transparent 1px)', backgroundSize: '40px 40px', pointerEvents: 'none' }} />
          <div style={{ marginBottom: 12, fontSize: 11, color: '#444', zIndex: 1, fontFamily: 'monospace', display: 'flex', gap: 16 }}><span>{canvasSize.w}×{canvasSize.h}</span><span style={{ color: '#333' }}>|</span><span>Card {activeIdx + 1}/{cards.length}</span></div>
          <div style={{ zIndex: 1, borderRadius: 6, boxShadow: '0 8px 40px rgba(0,0,0,0.5)' }}><CardPreview card={card} canvasSize={canvasSize} scale={previewScale} interactive={true} onUpdateCard={updateCard} isPremium={isPremium} /></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 16, zIndex: 1 }}>
            <button onClick={() => setActiveIdx(Math.max(0, activeIdx - 1))} disabled={activeIdx === 0} style={{ width: 36, height: 36, borderRadius: '50%', background: '#24242a', border: '1px solid #333', color: activeIdx === 0 ? '#333' : '#ccc', cursor: activeIdx === 0 ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><I.ChevLeft /></button>
            <div style={{ display: 'flex', gap: 6 }}>{cards.map((_, i) => <button key={i} onClick={() => setActiveIdx(i)} style={{ width: i === activeIdx ? 20 : 8, height: 8, borderRadius: 4, background: i === activeIdx ? '#c9a84c' : '#333', border: 'none', cursor: 'pointer' }} />)}</div>
            <button onClick={() => setActiveIdx(Math.min(cards.length - 1, activeIdx + 1))} disabled={activeIdx === cards.length - 1} style={{ width: 36, height: 36, borderRadius: '50%', background: '#24242a', border: '1px solid #333', color: activeIdx === cards.length - 1 ? '#333' : '#ccc', cursor: activeIdx === cards.length - 1 ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><I.ChevRight /></button>
          </div>
        </main>

        <aside style={{ width: 200, background: '#0c0c0f', borderLeft: '1px solid #1f1f24', overflowY: 'auto', flexShrink: 0, padding: '12px 10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, padding: '0 4px' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: '1px' }}>Cards</span>
            <button onClick={addCard} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', background: '#c9a84c22', border: '1px solid #c9a84c44', borderRadius: 6, color: '#c9a84c', fontSize: 10, fontWeight: 700, cursor: 'pointer' }}><I.Plus /> Novo</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {cards.map((c, i) => (
              <div key={c.id} style={{ borderRadius: 6, overflow: 'hidden', border: i === activeIdx ? '2px solid #c9a84c' : '1px solid #24242a', cursor: 'pointer', background: '#16161a' }}>
                <div onClick={() => setActiveIdx(i)} style={{ padding: 4 }}><CardPreview card={c} canvasSize={canvasSize} scale={170 / canvasSize.w} isActive={i === activeIdx} isPremium={isPremium} /></div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '5px 8px', background: '#0e0e12', borderTop: '1px solid #1f1f24' }}>
                  <span style={{ fontSize: 10, color: '#444', fontWeight: 600 }}>#{i + 1}</span>
                  <div style={{ display: 'flex', gap: 2 }}>
                    <button onClick={e => { e.stopPropagation(); moveCard(i, i - 1); }} disabled={i === 0} style={{ width: 22, height: 22, background: 'none', border: 'none', color: i === 0 ? '#333' : '#555', cursor: i === 0 ? 'default' : 'pointer', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>▲</button>
                    <button onClick={e => { e.stopPropagation(); moveCard(i, i + 1); }} disabled={i === cards.length - 1} style={{ width: 22, height: 22, background: 'none', border: 'none', color: i === cards.length - 1 ? '#333' : '#555', cursor: i === cards.length - 1 ? 'default' : 'pointer', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>▼</button>
                    <button onClick={e => { e.stopPropagation(); setActiveIdx(i); duplicateCard(); }} style={{ width: 22, height: 22, background: 'none', border: 'none', color: '#555', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><I.Copy /></button>
                    <button onClick={e => { e.stopPropagation(); removeCard(i); }} disabled={cards.length <= 1} style={{ width: 22, height: 22, background: 'none', border: 'none', color: cards.length <= 1 ? '#333' : '#843333', cursor: cards.length <= 1 ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><I.Trash /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [view, setView] = useState<'landing' | 'auth' | 'dashboard' | 'editor'>('landing');
  const [currentProject, setCurrentProject] = useState<any>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [paywallType, setPaywallType] = useState<'trial' | 'limit' | null>(null);

  useEffect(() => {
    FONTS.forEach(f => { if (!document.querySelector(`link[href="${f.url}"]`)) { const l = document.createElement('link'); l.href = f.url; l.rel = 'stylesheet'; document.head.appendChild(l); } });
    try { const s = JSON.parse(sessionStorage.getItem('il_session') || 'null'); if (s?.id) { setUser(s); setView('dashboard'); } } catch {}
  }, []);

  const handleLogin = (u: any) => { setUser(u); sessionStorage.setItem('il_session', JSON.stringify(u)); setView('dashboard'); setPaywallType(null); };
  const handleLogout = async () => { await supabase.auth.signOut().catch(() => {}); setUser(null); sessionStorage.removeItem('il_session'); setView('landing'); setCurrentProject(null); };
  const startTrialProject = () => { setCurrentProject({ id: 'trial_' + Date.now(), name: 'Meu Carrossel', canvasIdx: 0, cards: [defaultCard()], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }); setView('editor'); };
  const handleNewProject = () => { if (!user) return; const proj = { id: 'p_' + Date.now(), name: 'Novo Projeto', canvasIdx: 0, cards: [defaultCard()], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }; const projects = getUserProjects(user.id); projects.unshift(proj); saveUserProjects(user.id, projects); setCurrentProject(proj); setView('editor'); };
  const handleOpenProject = (proj: any) => { setCurrentProject(proj); setView('editor'); };
  const handleBackToDashboard = () => { setView(user ? 'dashboard' : 'landing'); setCurrentProject(null); };

  return (
    <>
      {paywallType && <PaywallModal type={paywallType} onClose={() => setPaywallType(null)} onSignup={() => { setPaywallType(null); setAuthMode('register'); setView('auth'); }} onLogin={() => { setPaywallType(null); setAuthMode('login'); setView('auth'); }} />}
      {view === 'landing' && <Landing onTryFree={startTrialProject} onLogin={() => { setAuthMode('login'); setView('auth'); }} />}
      {view === 'auth' && <AuthScreen onLogin={handleLogin} initialMode={authMode} />}
      {view === 'dashboard' && user && <Dashboard user={user} onOpenProject={handleOpenProject} onNewProject={handleNewProject} onLogout={handleLogout} />}
      {view === 'editor' && currentProject && <Editor user={user} project={currentProject} onBack={handleBackToDashboard} onPaywall={(t) => setPaywallType(t)} />}
    </>
  );
}