export default function Spinner({ full, label }) {
  const spinner = (
    <div className="flex flex-col items-center gap-3 text-felt">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-felt/20 border-t-felt" />
      {label && <span className="text-sm font-medium text-gray-500">{label}</span>}
    </div>
  );
  if (full)
    return <div className="flex min-h-screen items-center justify-center bg-gray-50">{spinner}</div>;
  return <div className="flex justify-center py-10">{spinner}</div>;
}
