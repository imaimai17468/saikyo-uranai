/**
 * The line under a field that holds its problem. It is one line tall whether
 * it holds a message or not, and a message fits that line.
 */
export const FieldMessage = ({
  id,
  message,
}: {
  readonly id: string;
  readonly message: string | null;
}) => (
  <p
    id={id}
    aria-live="polite"
    className="min-h-6 text-sm leading-6 text-destructive"
  >
    {message}
  </p>
);
