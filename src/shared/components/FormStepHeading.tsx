export function FormStepHeading({
  title,
}: {
  title: string;
}) {
  return (
    <div className="create-habit-step-heading mb-2 text-right">
      <h3 id="step-title" className="text-xl font-extrabold leading-[1.45] text-brand-dark sm:text-[22px]">
        {title}
      </h3>
    </div>
  );
}
