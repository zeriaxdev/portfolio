import StripeField from "@/components/StripeField";
import { A } from "@/components/work/parts";

export default function Home() {
  return (
    <div className="span-all">
      <section className="field-hero" aria-label="Introduction">
        <StripeField />
        <div className="field-meta">
          <p className="t-label field-label">Product design / Software engineering</p>
          <p className="t-label field-year">{new Date().getFullYear()}</p>
          <h1 className="field-lead">
            I&apos;m a student and a part-time product designer at DollarDeploy. I also build small
            tools for things people use every day.
          </h1>
          <div className="field-actions">
            <A href="/portfolio" className="quiet-btn is-action">See the work</A>
            <A href="mailto:contact@zeriax.com" className="quiet-btn">Email me</A>
          </div>
        </div>
      </section>
    </div>
  );
}
