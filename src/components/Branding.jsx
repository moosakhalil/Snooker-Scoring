// "Developed by Alphide Developers" credit.
// The logo lives at /alphide-developers.png (public folder). The logo art sits on a
// black background, so we render it inside a dark chip. If the file isn't present yet,
// the <img> hides itself and only the text credit shows.
const hideOnError = (e) => {
  e.currentTarget.style.display = 'none';
};

export default function Branding({ className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-2 text-xs text-gray-400 ${className}`}>
      <span>Developed by</span>
      <span className="flex h-5 w-5 items-center justify-center overflow-hidden rounded bg-black">
        <img
          src="/alphide-developers.png"
          alt="Alphide Developers"
          className="h-full w-full object-contain"
          onError={hideOnError}
        />
      </span>
      <span className="font-semibold text-gray-500">Alphide Developers</span>
    </div>
  );
}
