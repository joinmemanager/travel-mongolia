// Дээд цэсний (Navbar) бичвэрүүд. Толь нь lib/i18n/ui.ts-д (`nav.*` түлхүүрүүд) — энэ файл зөвхөн хуучин
// импортыг хадгална. Цэсний хэсэг, хуудасны нэрс lib/navigation.ts-ийн mn/en талбараас ирнэ.
import { ui } from './i18n/ui';

export type NavStringKey = 'mainNav' | 'viewAll' | 'closePanel' | 'openMenu' | 'closeMenu' | 'search' | 'map' | 'book' | 'language';

export function navText(lang: string, key: NavStringKey): string {
  return ui(lang === 'mn' ? 'mn' : 'en')(`nav.${key}`);
}
