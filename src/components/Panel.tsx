import type { ReactNode } from "react";

type Props = {
  as?: "div" | "section" | "aside";
  className?: string;
  children: ReactNode;
};

export default function Panel({ as = "section", className = "", children }: Props) {
  const Component = as;
  const classes = `panel-surface rounded-[28px] p-5 sm:p-6 ${className}`.trim();

  return <Component className={classes}>{children}</Component>;
}
