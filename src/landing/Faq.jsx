import { findService } from "../services/registry";
import { home } from "../services/catalog";

const items = home.faq.filter((item) => !item.service || findService(item.service));

/** Screen 5: short answers, all of them visible. */
const Faq = () => (
  <section
    aria-labelledby="faq-title"
    className="relative mx-auto grid max-w-[1600px] gap-12 bg-bg px-6 py-[16svh] md:px-12 lg:grid-cols-12"
  >
    <h2 id="faq-title" className="pencil-bold font-pencil uppercase leading-[0.98] text-[clamp(4rem,7.4vw,8rem)] lg:col-span-5">
      Fair
      <br />
      questions.
    </h2>
    <dl className="grid content-start gap-x-12 gap-y-10 sm:grid-cols-2 lg:col-span-7 lg:gap-y-14">
      {items.map(({ q, a }) => (
        <div key={q}>
          <dt className="font-helvetica text-xl font-bold leading-tight tracking-[-0.01em] md:text-2xl">{q}</dt>
          <dd className="mt-3 font-helvetica text-base font-light leading-relaxed text-muted">{a}</dd>
        </div>
      ))}
    </dl>
  </section>
);

export default Faq;
