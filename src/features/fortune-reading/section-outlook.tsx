/** What a section sees ahead, set apart from how things stand now. */
export const SectionOutlook = ({ text }: { readonly text: string }) => (
  <div className="flex flex-col gap-1 rounded-sm bg-muted px-4 py-3">
    <p className="font-display text-sm tracking-widest">これから</p>
    <p className="leading-loose">{text}</p>
  </div>
);
