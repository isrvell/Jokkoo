import { forwardRef, useId } from 'react';
import { SHAPES } from './iconShapes';

/**
 * Jokkoo's own icon set: black and white, each shape with a small offset shadow,
 * like a stamp. The drawings live in iconShapes.js.
 *
 * Props:
 * - className: size and color (for example "w-5 h-5 text-terra").
 * - filled: draws the solid version (active tab, liked heart, given star).
 *   A Tailwind fill class such as "fill-current" or "fill-gold" also turns it on.
 */
const SHADOW = 1.5;
const AREA = { maskUnits: 'userSpaceOnUse', x: -2, y: -2, width: 28, height: 28 };

function icon(name) {
  const { s = [], o = [], i = [], d = [] } = SHAPES[name];
  const Icon = forwardRef(function Icon({ className = '', filled, strokeWidth = 1.8, ...rest }, ref) {
    const uid = 'jk' + useId().replace(/[^a-zA-Z0-9]/g, '');
    const solid = filled || /(^|\s)fill-/.test(className);
    const cut = solid && (i.length > 0 || d.length > 0);
    return (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width="1em"
        height="1em"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        overflow="visible"
        className={className}
        aria-hidden={rest['aria-label'] ? undefined : true}
        {...rest}
      >
        {s.length > 0 && (
          <defs>
            <mask id={`${uid}s`} {...AREA}>
              <rect x="-2" y="-2" width="28" height="28" fill="#fff" stroke="none" />
              {s.map((p, k) => <path key={k} d={p} fill="#000" stroke="#000" />)}
              {o.map((p, k) => <path key={`o${k}`} d={p} fill="none" stroke="#000" />)}
            </mask>
            {cut && (
              <mask id={`${uid}c`} {...AREA}>
                <rect x="-2" y="-2" width="28" height="28" fill="#fff" stroke="none" />
                {i.map((p, k) => <path key={k} d={p} fill="none" stroke="#000" />)}
                {d.map(([x, y, r], k) => <circle key={`d${k}`} cx={x} cy={y} r={r} fill="#000" stroke="none" />)}
              </mask>
            )}
          </defs>
        )}
        {s.length > 0 && (
          <g mask={`url(#${uid}s)`}>
            <g transform={`translate(${SHADOW} ${SHADOW})`}>
              {s.map((p, k) => <path key={k} d={p} fill="currentColor" />)}
              {o.map((p, k) => <path key={`o${k}`} d={p} fill="none" />)}
            </g>
          </g>
        )}
        <g mask={cut ? `url(#${uid}c)` : undefined}>
          {s.map((p, k) => <path key={k} d={p} fill={solid ? 'currentColor' : 'none'} />)}
        </g>
        {o.map((p, k) => <path key={`o${k}`} d={p} fill="none" />)}
        {!solid && i.map((p, k) => <path key={`i${k}`} d={p} fill="none" />)}
        {!solid && d.map(([x, y, r], k) => <circle key={`d${k}`} cx={x} cy={y} r={r} fill="currentColor" stroke="none" />)}
      </svg>
    );
  });
  Icon.displayName = name;
  return Icon;
}

export const Home = icon('Home');
export const Store = icon('Store');
export const Briefcase = icon('Briefcase');
export const MessageSquare = icon('MessageSquare');
export const MessageCircle = icon('MessageCircle');
export const User = icon('User');
export const UserCheck = icon('UserCheck');
export const UserPlus = icon('UserPlus');
export const Users = icon('Users');
export const Search = icon('Search');
export const Bell = icon('Bell');
export const Heart = icon('Heart');
export const Star = icon('Star');
export const BadgeCheck = icon('BadgeCheck');
export const Shield = icon('Shield');
export const MapPin = icon('MapPin');
export const Send = icon('Send');
export const Plus = icon('Plus');
export const X = icon('X');
export const Check = icon('Check');
export const CheckCircle = icon('CheckCircle');
export const AlertCircle = icon('AlertCircle');
export const Clock = icon('Clock');
export const History = icon('History');
export const Eye = icon('Eye');
export const EyeOff = icon('EyeOff');
export const Lock = icon('Lock');
export const LogOut = icon('LogOut');
export const Menu = icon('Menu');
export const Settings = icon('Settings');
export const Trash2 = icon('Trash2');
export const Pencil = icon('Pencil');
export const Save = icon('Save');
export const Upload = icon('Upload');
export const Share2 = icon('Share2');
export const Link2 = icon('Link2');
export const RefreshCw = icon('RefreshCw');
export const RotateCcw = icon('RotateCcw');
export const Loader2 = icon('Loader2');
export const ArrowLeft = icon('ArrowLeft');
export const ArrowRight = icon('ArrowRight');
export const ChevronDown = icon('ChevronDown');
export const ChevronRight = icon('ChevronRight');
export const Activity = icon('Activity');
export const Type = icon('Type');
export const Mail = icon('Mail');
export const MailWarning = icon('MailWarning');
export const FileText = icon('FileText');
export const FileSignature = icon('FileSignature');
export const Image = icon('Image');
export const ImagePlus = icon('ImagePlus');
export const Camera = icon('Camera');
export const Video = icon('Video');
export const Play = icon('Play');
export const Pause = icon('Pause');
export const Music = icon('Music');
export const Megaphone = icon('Megaphone');
export const Palette = icon('Palette');
export const Tag = icon('Tag');
export const Flag = icon('Flag');
export const Handshake = icon('Handshake');
export const Wallet = icon('Wallet');
export const BarChart3 = icon('BarChart3');
export const Monitor = icon('Monitor');
export const Smartphone = icon('Smartphone');
export const Tablet = icon('Tablet');
export const Sun = icon('Sun');
export const Moon = icon('Moon');
