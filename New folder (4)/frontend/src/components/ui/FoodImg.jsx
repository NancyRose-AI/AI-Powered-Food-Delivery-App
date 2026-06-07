/**
 * FoodImg — a drop-in <img> replacement that:
 *  • Sets referrerPolicy="no-referrer" so Unsplash/CDN images never get blocked
 *  • Falls back to a branded placeholder if the image fails to load
 *  • Supports lazy loading by default
 *
 * Props:
 *   src       - image URL
 *   alt       - alt text (also used for fallback avatar text)
 *   className - tailwind classes
 *   style     - inline styles
 *   type      - 'food' | 'restaurant' | 'avatar' (controls fallback style)
 */
export default function FoodImg({ src, alt = '', className = '', style, type = 'food', ...rest }) {
  const fallbackBg   = type === 'avatar'  ? '0f1115' : '1a1a2e';
  const fallbackColor = 'f97316';
  const label        = encodeURIComponent(alt.slice(0, 20) || 'Image');
  const fallbackSrc  = `https://ui-avatars.com/api/?name=${label}&background=${fallbackBg}&color=${fallbackColor}&size=400&bold=true&format=png`;

  return (
    <img
      src={src || fallbackSrc}
      alt={alt}
      className={className}
      style={style}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={(e) => {
        e.target.onerror = null;
        e.target.src = fallbackSrc;
      }}
      {...rest}
    />
  );
}
