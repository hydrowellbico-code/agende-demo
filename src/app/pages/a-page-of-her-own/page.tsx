import type { Metadata } from "next";
import ImageWithText from "@/components/ImageWithText";
import Reveal from "@/components/Reveal";
import styles from "@/components/Content.module.css";

export const metadata: Metadata = { title: "Our Promise" };

export default function OurPromisePage() {
  return (
    <div className="scheme-cream">
      <section className={`${styles.richText} ${styles.bordered}`}>
        <Reveal className={`container ${styles.narrow} prose`}>
          <p className="h6">our promise</p>
          <p className="h1">a page of her own</p>
          <p>
            <em>AGENDES’ give-back initiative</em>
          </p>
        </Reveal>
      </section>

      <ImageWithText image="/agende-demo/img/pages/promise.jpg" width={844} height={1272} bordered>
        <p>
          <strong>
            For every 100 Agendas sold, we donate an Agenda, complete with paper inserts, to a women’s shelter, here in
            the UK and around the world.
          </strong>
        </p>
        <p>
          For many of the women these shelters support, a phone or a laptop is not an option. Pen and paper is. It
          needs no charge, no password and no wifi. And it should be beautiful, because a fresh start deserves
          something to be proud of. Somewhere private to write a plan, a feeling, a list or a dream, and to begin again
          on her own terms.
        </p>
        <p>Because everyone deserves a page of her own.</p>
        <h4 className="h4">How it works</h4>
        <p>Every 100 Agendas sold adds one Agenda to our giving count.</p>
        <p>We work with women’s shelters and support charities in the UK and internationally.</p>
        <p>We share our running total, and where donations have gone, so you can see the difference your order makes.</p>
        <p>
          Every Agenda you buy writes the first line of someone else’s fresh start. Thank you for being part of it.
        </p>
      </ImageWithText>
    </div>
  );
}
