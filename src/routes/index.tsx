import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

const PulaarRoot = lazy(() => import("../pulaar/PulaarRoot"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pulaagu — Langue, Apprentissage & Patrimoine Peuls" },
      {
        name: "description",
        content:
          "Pulaagu : discussion, traduction, voix, apprentissage et patrimoine culturel de la langue pulaar. Une langue, une identité, un héritage.",
      },
      { property: "og:title", content: "Pulaagu — Langue, Apprentissage & Patrimoine Peuls" },
      {
        property: "og:description",
        content: "Une langue, une identité, un héritage. Par Aissata Yaya Haajii Konte.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Splash() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B1F17]">
      <span className="font-display text-3xl tracking-[0.3em] text-[#D4B059]">Pulaagu</span>
    </div>
  );
}

function Index() {
  return (
    <ClientOnly fallback={<Splash />}>
      <Suspense fallback={<Splash />}>
        <div id="pulaar-root">
          <PulaarRoot />
        </div>
      </Suspense>
    </ClientOnly>
  );
}
