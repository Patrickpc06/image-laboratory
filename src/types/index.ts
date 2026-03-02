export interface Card {
  id: number;
  layout: 'text-only' | 'image-free' | 'image-bg';
  headline: string;
  headlineSize: number;
  body: string;
  bodySize: number;
  cta: string;
  ctaSize: number;
  imageUrl: string;
  imageFile: File | null;
  imagePreview: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  overlayColor: string;
  overlayOpacity: number;
  fontIndex: number;
  bodyFontIndex: number;
  textAlign: 'left' | 'center' | 'right';
  headlineBold: boolean;
  bodyBold: boolean;
  bodyAlign: 'left' | 'center' | 'right';
  showNumber: boolean;
  cardNumber: string;
  headlineX: number;
  headlineY: number;
  bodyX: number;
  bodyY: number;
  ctaX: number;
  ctaY: number;
  paddingH: number;
  paddingV: number;
  showBleed: boolean;
  imageX: number;
  imageY: number;
  imageW: number;
  imageH: number;
}

export interface Project {
  id: string;
  name: string;
  canvasIdx: number;
  cards: Card[];
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  plan: 'free' | 'premium';
  exports_used: number;
}
