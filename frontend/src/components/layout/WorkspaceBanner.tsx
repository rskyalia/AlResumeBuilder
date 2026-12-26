import Image from "next/image";
import brand from "@/components/landing/Brand.module.css";
import styles from "./Workspace.module.css";

export function WorkspaceBanner({ children }: { children: React.ReactNode }) {
  return (
    <section className={styles.banner}>
      <Image
        src="/images/alpine-valley.png"
        alt=""
        className={brand.scenery}
        fill
        sizes="(max-width: 1023px) 100vw, 75vw"
        preload
      />
      {children}
    </section>
  );
}
