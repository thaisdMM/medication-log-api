export function LoadingMessage({ text }: { text: string }) {
  return (
    <p role="status" className="text-2xl text-slate-800">
      <span
        aria-hidden="true"
        className="mr-3 inline-block size-7 animate-spin rounded-full border-4 border-slate-300 border-t-blue-800 align-middle motion-reduce:animate-none"
      />
      <span className="align-middle">{text}</span>
    </p>
  );
}
