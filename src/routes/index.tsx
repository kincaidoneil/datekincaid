import { MDXProvider } from "@mdx-js/react"
import { createFileRoute } from "@tanstack/react-router"
import {
  Cake,
  Ruler,
  MapPin,
  House,
  Baby,
  Landmark,
  School,
  Briefcase,
} from "lucide-react"
import { MotionConfig } from "motion/react"
import PhotoSwipeLightbox from "photoswipe/lightbox"
import "photoswipe/style.css"
import { useLayoutEffect } from "react"

import Cat from "@/assets/cat.png?as=metadata"
import Chow from "@/assets/chow.jpg?as=metadata"
import Fam from "@/assets/fam.jpg?as=metadata"
import Melon from "@/assets/melon.jpg?as=metadata"
import RunningDay from "@/assets/running-day.jpg?as=metadata"
import RunningNight from "@/assets/running-night.jpg?as=metadata"
import RunningRain from "@/assets/running-rain.jpg?as=metadata"
import { ActionBanner } from "@/components/ActionBanner"
import { AnalyticsProvider } from "@/components/Analytics"
import { Chip } from "@/components/Chip"
import { FloatIntoView } from "@/components/FloatIntoView"
import { Header } from "@/components/Header"
import { HeroImage } from "@/components/HeroImage"
import { LightboxImage } from "@/components/LightboxImage"
import { Prose } from "@/components/Prose"
import { Tooltip } from "@/components/Tooltip"
import LookingForCopy from "@/copy/looking-for.mdx"
import ValuesCopy from "@/copy/values.mdx"
import WhyCopy from "@/copy/why.mdx"

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({
    scripts: [
      {
        defer: true, // Faster & prevents hydration error
        src: "https://tally.so/widgets/embed.js",
      },
    ],
  }),
})

function Home() {
  useLayoutEffect(() => {
    const lightbox = new PhotoSwipeLightbox({
      gallery: "body",
      children: "a[data-pswp-width]",
      pswpModule: () => import("photoswipe"),
      showAnimationDuration: 250,
      hideAnimationDuration: 250,
      padding: { top: 0, right: 0, bottom: 80, left: 0 }, // Room for the caption
      bgOpacity: 1, // Keeps the page from showing through behind the caption
    })
    lightbox.on("uiRegister", () => {
      lightbox.pswp?.ui?.registerElement({
        name: "caption",
        appendTo: "root",
        className:
          "pswp__caption pswp__hide-on-close absolute inset-x-0 bottom-0 grid h-20 place-content-center px-6 text-center font-serif text-lg/snug text-balance text-white",
        onInit: (element, pswp) => {
          pswp.on("change", () => {
            element.textContent = pswp.currSlide?.data.alt ?? ""
          })
        },
      })
    })
    lightbox.init()

    return () => lightbox.destroy()
  }, [])

  return (
    <MDXProvider components={{}}>
      <AnalyticsProvider>
        <MotionConfig reducedMotion="user">
          <main className="mx-auto max-w-xl pt-8 pb-12 font-serif @2xs:pt-20">
            <HeroImage />

            <Prose
              Component="article"
              className="relative z-10 bg-slate-50 px-5 pt-12">
              {/* This contains the sticky CTA banner */}
              <section>
                <Header />

                <dl className="mb-8! grid grid-cols-2 gap-x-1 gap-y-1">
                  <Chip Icon={Cake} label="Age">
                    28
                  </Chip>
                  <Chip Icon={Ruler} label="Height">
                    <Tooltip content="who’s counting?">5' 8.75"</Tooltip>
                  </Chip>
                  <Chip Icon={MapPin} label="Lives in">
                    Brooklyn, NY
                  </Chip>
                  <Chip Icon={House} label="Hometown">
                    Minneapolis, MN
                  </Chip>
                  <Chip Icon={Baby} label="Wants children">
                    In 5+ years
                  </Chip>
                  <Chip Icon={Landmark} label="Politics">
                    Liberal
                  </Chip>
                  <Chip Icon={School} label="Education">
                    Northeastern University
                  </Chip>
                  <Chip Icon={Briefcase} label="Work">
                    <span>
                      Exploring
                      <br />
                      Previously:{" "}
                      <a
                        href="https://gathers.social?utm_source=date_kincaid"
                        target="_blank"
                        rel="noopener">
                        Gathers
                      </a>
                    </span>
                  </Chip>
                </dl>

                <section className="flex flex-col gap-4">
                  <FloatIntoView>
                    <LightboxImage
                      src={RunningDay.src}
                      alt="Kincaid in motion, apparently smiling"
                      width={RunningDay.width}
                      height={RunningDay.height}
                    />
                  </FloatIntoView>

                  <FloatIntoView.Group className="grid grid-cols-2 gap-4">
                    <FloatIntoView.Item className="aspect-3/4">
                      <LightboxImage
                        src={RunningNight.src}
                        alt="Man (shredded), running in the night (run club in Boston)"
                        width={RunningNight.width}
                        height={RunningNight.height}
                        cover
                      />
                    </FloatIntoView.Item>

                    <FloatIntoView.Item className="aspect-3/4">
                      <LightboxImage
                        src={RunningRain.src}
                        alt="Kincaid finishing a grueling race"
                        width={RunningRain.width}
                        height={RunningRain.height}
                        cover
                      />
                    </FloatIntoView.Item>
                  </FloatIntoView.Group>
                </section>

                <ValuesCopy />

                <section>
                  <FloatIntoView.Group className="grid grid-cols-2 grid-rows-[repeat(2,min-content)] gap-4">
                    <FloatIntoView.Item>
                      <LightboxImage
                        src={Fam.src}
                        alt="Kincaid smiling with his sister and dad"
                        width={Fam.width}
                        height={Fam.height}
                        cover
                      />
                    </FloatIntoView.Item>

                    <FloatIntoView.Item>
                      <LightboxImage
                        src={Chow.src}
                        alt="Kincaid supporting a friend"
                        width={Chow.width}
                        height={Chow.height}
                        cover
                      />
                    </FloatIntoView.Item>

                    <FloatIntoView.Item className="col-span-full">
                      <LightboxImage
                        src={Melon.src}
                        alt="Kincaid raising a melon"
                        width={Melon.width}
                        height={Melon.height}
                      />
                    </FloatIntoView.Item>
                  </FloatIntoView.Group>

                  <LookingForCopy />

                  <FloatIntoView className="mt-8">
                    <LightboxImage
                      src={Cat.src}
                      alt="Kincaid in the wild"
                      width={Cat.width}
                      height={Cat.height}
                    />
                  </FloatIntoView>
                </section>

                <div className="h-8 w-full"></div>

                <ActionBanner />
              </section>

              <section className="pt-64">
                <WhyCopy />
              </section>
            </Prose>
          </main>
        </MotionConfig>
      </AnalyticsProvider>
    </MDXProvider>
  )
}
