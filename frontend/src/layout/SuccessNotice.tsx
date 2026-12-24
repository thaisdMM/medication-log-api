export function SuccessNotice({ text }: { text: string }) {
  return (
    <p
      role="status"
      className="rounded-lg border-2 border-green-700 bg-green-100 p-4 text-xl text-green-950"
    >
      <span aria-hidden="true" className="mr-2 font-bold text-green-800">
        ✓
      </span>{" "}
      {text}
    </p>
  );
}
