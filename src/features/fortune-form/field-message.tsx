/** The line under a field that holds its problem, or nothing. */
export const FieldMessage = ({
  id,
  message,
}: {
  readonly id: string;
  readonly message: string | null;
}) => (
  <p id={id} className="min-h-5 text-sm text-destructive">
    {message}
  </p>
);
