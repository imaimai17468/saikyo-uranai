import { FormLink } from "./form-link.tsx";

/** Why the result page shows no reading, and the way back to the form. */
export const RefusedView = ({ message }: { readonly message: string }) => (
  <div className="mx-auto flex max-w-md flex-col items-center gap-8 py-16 text-center">
    <p role="alert" className="font-display text-xl leading-relaxed">
      {message}
    </p>
    <FormLink>入力に戻る</FormLink>
  </div>
);
