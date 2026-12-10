import ae from 'flag-icons/flags/4x3/ae.svg';
import au from 'flag-icons/flags/4x3/au.svg';
import be from 'flag-icons/flags/4x3/be.svg';
import br from 'flag-icons/flags/4x3/br.svg';
import ca from 'flag-icons/flags/4x3/ca.svg';
import ch from 'flag-icons/flags/4x3/ch.svg';
import cn from 'flag-icons/flags/4x3/cn.svg';
import de from 'flag-icons/flags/4x3/de.svg';
import es from 'flag-icons/flags/4x3/es.svg';
import fr from 'flag-icons/flags/4x3/fr.svg';
import gb from 'flag-icons/flags/4x3/gb.svg';
import hk from 'flag-icons/flags/4x3/hk.svg';
import id from 'flag-icons/flags/4x3/id.svg';
import ie from 'flag-icons/flags/4x3/ie.svg';
import kr from 'flag-icons/flags/4x3/kr.svg';
import lk from 'flag-icons/flags/4x3/lk.svg';
import mu from 'flag-icons/flags/4x3/mu.svg';
import my from 'flag-icons/flags/4x3/my.svg';
import nl from 'flag-icons/flags/4x3/nl.svg';
import no from 'flag-icons/flags/4x3/no.svg';
import nz from 'flag-icons/flags/4x3/nz.svg';
import ph from 'flag-icons/flags/4x3/ph.svg';
import sa from 'flag-icons/flags/4x3/sa.svg';
import se from 'flag-icons/flags/4x3/se.svg';
import sg from 'flag-icons/flags/4x3/sg.svg';
import us from 'flag-icons/flags/4x3/us.svg';
import vn from 'flag-icons/flags/4x3/vn.svg';

/** Official 4:3 SVG flag URLs keyed by featured jurisdiction display name. */
export const COUNTRY_FLAGS: Readonly<Record<string, string>> = {
  Australia: au,
  Belgium: be,
  Brazil: br,
  Canada: ca,
  China: cn,
  France: fr,
  Germany: de,
  'Hong Kong': hk,
  Indonesia: id,
  Ireland: ie,
  Korea: kr,
  Malaysia: my,
  Mauritius: mu,
  Netherlands: nl,
  'New Zealand': nz,
  Norway: no,
  Philippines: ph,
  'Saudi Arabia': sa,
  Singapore: sg,
  Spain: es,
  'Sri Lanka': lk,
  Sweden: se,
  Switzerland: ch,
  UAE: ae,
  UK: gb,
  USA: us,
  Vietnam: vn,
};

/**
 * Create a decorative CSS-backed flag element for a jurisdiction label.
 * Returns null for non-country items such as "Other".
 */
export function createCountryFlag(countryName: string): HTMLSpanElement | null {
  const url = COUNTRY_FLAGS[countryName.trim()];
  if (!url) return null;

  const flag = document.createElement('span');
  flag.className = 'country-flag';
  flag.setAttribute('aria-hidden', 'true');
  flag.style.setProperty('--flag', `url("${url}")`);
  return flag;
}
