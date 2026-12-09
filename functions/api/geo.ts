import type { Env, PagesFunction } from '../types';
import { jsonResponse } from '../_lib/utils';

const AFRICAN_COUNTRY_CODES = new Set([
  'DZ', 'AO', 'BJ', 'BW', 'BF', 'BI', 'CV', 'CM', 'CF', 'TD', 'KM', 'CG', 'CD',
  'CI', 'DJ', 'EG', 'GQ', 'ER', 'SZ', 'ET', 'GA', 'GM', 'GH', 'GN', 'GW', 'KE',
  'LS', 'LR', 'LY', 'MG', 'MW', 'ML', 'MR', 'MU', 'MA', 'MZ', 'NA', 'NE', 'NG',
  'RW', 'ST', 'SN', 'SC', 'SL', 'SO', 'ZA', 'SS', 'SD', 'TZ', 'TG', 'TN', 'UG',
  'ZM', 'ZW',
]);

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const cfCountry = (request.cf?.country || request.headers.get('CF-IPCountry') || '')
    .trim()
    .toUpperCase();
  const cfContinent = (request.cf?.continent || '').trim().toUpperCase();

  const isAfrica =
    cfContinent === 'AF' || (cfCountry.length === 2 && AFRICAN_COUNTRY_CODES.has(cfCountry));

  const parsedSubNgn = Number(env.SUBSCRIPTION_PRICE_NGN);
  const subscriptionPriceNgn =
    Number.isFinite(parsedSubNgn) && parsedSubNgn > 0 ? parsedSubNgn : 14500;

  return jsonResponse(
    {
      country: cfCountry || null,
      continent: cfContinent || (isAfrica ? 'AF' : null),
      isAfrica,
      currency: isAfrica ? 'NGN' : 'USD',
      subscriptionPriceNgn,
      subscriptionPriceUsd: 9,
    },
    200,
    {
      'Cache-Control': 'private, no-store',
    }
  );
};
