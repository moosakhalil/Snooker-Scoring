// Snooker-ball-style scoring button: glossy 3D look via layered radial highlight + inset shadows.
const BALL_HEX = {
  red: '#d11f1f',
  yellow: '#f4c800',
  green: '#1f8a3b',
  brown: '#7a4a23',
  blue: '#1f5fd1',
  pink: '#ef6aa3',
  black: '#161616',
};

// Balls whose surface is light enough to need dark text
const DARK_TEXT = new Set(['yellow']);

export default function BallButton({ color, value, onClick, disabled }) {
  const dark = DARK_TEXT.has(color);
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`Pot ${color} for ${value} points`}
      className="group relative mx-auto flex aspect-square w-full max-w-[132px] flex-col items-center justify-center rounded-full transition-transform duration-100 active:scale-90 disabled:opacity-40 disabled:active:scale-100"
      style={{
        background: `radial-gradient(circle at 33% 27%, rgba(255,255,255,0.65), rgba(255,255,255,0) 46%), ${BALL_HEX[color]}`,
        boxShadow:
          'inset -5px -7px 14px rgba(0,0,0,0.40), inset 4px 5px 10px rgba(255,255,255,0.18), 0 6px 14px rgba(0,0,0,0.28)',
      }}
    >
      <span
        className={`text-3xl font-extrabold leading-none sm:text-4xl ${
          dark ? 'text-gray-900' : 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]'
        }`}
      >
        {value}
      </span>
      <span
        className={`mt-0.5 text-[10px] font-bold uppercase tracking-wide ${
          dark ? 'text-gray-800/75' : 'text-white/75'
        }`}
      >
        {color}
      </span>
    </button>
  );
}
