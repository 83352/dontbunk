/** Three breathing dots after "Signing in", "Loading your subjects": work is under way. */
export function DotPulse({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`inline-flex gap-1 ${className}`}>
      <i className="dot-pulse" /><i className="dot-pulse" style={{ animationDelay: '.15s' }} /><i className="dot-pulse" style={{ animationDelay: '.3s' }} />
    </span>
  );
}
