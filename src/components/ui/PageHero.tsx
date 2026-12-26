import { Photo } from "./Photo";
import { Words } from "@/components/motion/Words";

/**
 * Interior-page opening: the headline flows in on solid navy while the
 * page's photo rises open beside it, uncovered and uncropped by text.
 */
export function PageHero({
  title,
  description,
  bgImage,
  bgPosition = "center",
}: {
  title: string;
  description?: string;
  bgImage?: string;
  bgPosition?: string;
}) {
  return (
    <div className="grid bg-navy-900 text-paper lg:min-h-[34rem] lg:grid-cols-[1.35fr_1fr]">
      <div className="flex flex-col justify-end px-5 pt-14 pb-12 sm:px-8 lg:px-12 lg:py-16 xl:pl-[max(3rem,calc((100vw-88rem)/2+3rem))]">
        <h1 className={`flow-load ${title.length > 34 ? "t-h2" : "t-h1"} max-w-[15ch]`}>
          <Words text={title} />
        </h1>
        {description && (
          <p
            className="mt-6 max-w-[52ch] text-lg text-paper/80 animate-fade-up motion-reduce:animate-none"
            style={{ animationDelay: "350ms" }}
          >
            {description}
          </p>
        )}
      </div>
      {bgImage && (
        <div className="rise-open relative h-72 overflow-hidden sm:h-96 lg:h-auto">
          <Photo src={bgImage} alt="" sizes="(min-width: 1024px) 43vw, 100vw" position={bgPosition} eager />
        </div>
      )}
    </div>
  );
}
