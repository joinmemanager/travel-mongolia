'use client';

import { useEffect, useState } from 'react';

import { useNativeLang } from '@/components/useSiteLang';
import { ui } from '@/lib/i18n/ui';
import { symbolToEmoji, symbolToText, symbolToTextEn, WEATHER_SOURCE, type WeatherNow } from '@/lib/weather';

interface Props {
  lat: number;
  lon: number;
}

// Газрын одоогийн цаг агаар: /api/weather/at/<lat>/<lon> (MET Norway, server талд 1 цаг кэш).
// Координатыг 2 орон хүртэл бөөрөнхийлж кэшийн хаягийг цөөн байлгана (≈1 км нарийвчлал).
export default function WeatherWidget({ lat, lon }: Props) {
  // [lang] хуудсанд (UiLangProvider) тухайн хэлээр; монгол сайтад өмнөх шигээ монголоор
  const native = useNativeLang();
  const t = ui(native && native !== 'mn' ? native : 'mn');
  const english = !!native && native !== 'mn';
  const [weather, setWeather] = useState<WeatherNow | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetch(`/api/weather/at/${lat.toFixed(2)}/${lon.toFixed(2)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data?.ok) setWeather(data);
        else setError(true);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [lat, lon]);

  if (error) {
    return (
      <div className="text-sm text-neutral-400">{t('weather.failed')}</div>
    );
  }

  if (!weather) {
    return <div className="text-sm text-neutral-400">{t('weather.loading')}</div>;
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="text-3xl">{symbolToEmoji(weather.symbol)}</span>
        <div>
          <div className="text-2xl font-black text-neutral-900">
            {Math.round(weather.temperature)}°C
          </div>
          <div className="text-xs text-neutral-500 font-medium">
            {english ? symbolToTextEn(weather.symbol) : symbolToText(weather.symbol)}
          </div>
        </div>
      </div>
      <p className="mt-2 text-[11px] text-neutral-400">
        {t('weather.source')}{' '}
        <a href={WEATHER_SOURCE.href} target="_blank" rel="noreferrer" className="underline hover:text-neutral-600">
          {WEATHER_SOURCE.label}
        </a>
      </p>
    </div>
  );
}
