export default function Brand({ onClick, as = "button" }) {
  const content = (
    <>
      <span className="brand-glyph" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="brand-word">
        TRIAD
        <span>tic · tac · toe</span>
      </span>
    </>
  );

  if (as === "div") {
    return <div className="brand">{content}</div>;
  }

  return (
    <button type="button" className="brand" onClick={onClick} aria-label="TRIAD — return to the arena home">
      {content}
    </button>
  );
}
