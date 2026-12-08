import type { ReadingPageProps } from "./reading-page.server.ts";
import { ReadingView } from "./reading-view.tsx";
import { RefusedView } from "./refused-view.tsx";

/** The result page: the reading, or why the input was refused. */
export const ReadingPage = (props: ReadingPageProps) => {
  if (props.kind === "refused") {
    return <RefusedView message={props.message} />;
  }
  return (
    <ReadingView
      sei={props.sei}
      mei={props.mei}
      birthdate={props.birthdate}
      reading={props.reading}
      share={props.share}
    />
  );
};
