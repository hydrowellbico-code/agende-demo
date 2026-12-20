import Reveal from "./Reveal";
import styles from "./Content.module.css";

type ImageWithTextProps = {
  image: string;
  width: number;
  height: number;
  reverse?: boolean;
  bordered?: boolean;
  children: React.ReactNode;
};

export default function ImageWithText({ image, width, height, reverse, bordered, children }: ImageWithTextProps) {
  return (
    <section className={bordered ? styles.bordered : undefined}>
      <div className={`${styles.imageWithText} ${reverse ? styles.reverse : ""}`}>
        <img src={image} alt="" width={width} height={height} loading="lazy" />
        <Reveal className={`prose ${styles.text}`}>{children}</Reveal>
      </div>
    </section>
  );
}
