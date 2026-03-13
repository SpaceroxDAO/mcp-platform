import Link from "next/link";
import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Camera,
  CheckCircle2,
  Clock3,
  Compass,
  MapPin,
  Mountain,
  PlaneTakeoff,
  Ship,
  Snowflake,
  Sun,
  Tent,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Alaska Vacations | MCP Travel",
  description:
    "Plan a scenic, wildlife-filled Alaska vacation with ready-to-use itineraries, packing tips, and best-time-to-go guidance.",
};

const experiences = [
  {
    title: "Glacier + Fjord Days",
    icon: Ship,
    description:
      "Sail icy bays, watch tidewater glaciers calve, and scout for whales, puffins, and sea otters.",
    highlights: [
      "Kenai Fjords & Prince William Sound",
      "Small-boat glacier cruises (4–6 hrs)",
      "Add-on: glacier kayak or SUP",
    ],
  },
  {
    title: "Mountains & Rail",
    icon: Mountain,
    description:
      "Ride the Alaska Railroad or road-trip to Denali, with flightseeing over serrated peaks and blue crevasses.",
    highlights: [
      "Talkeetna & Denali National Park",
      "Flightseeing to Ruth Glacier base camp",
      "Hikes from easy ridgelines to summit pushes",
    ],
  },
  {
    title: "Aurora & Winter Magic",
    icon: Snowflake,
    description:
      "Chase the northern lights, soak in hot springs, and try dogsledding under bright winter skies.",
    highlights: [
      "Fairbanks + Chena Hot Springs",
      "Best odds: late Aug–Apr, 10 pm–2 am",
      "Bundle: aurora lodge + night photography",
    ],
  },
];

const seasons = [
  {
    label: "Summer (Jun–Aug)",
    icon: Sun,
    temps: "55°–70°F",
    details: "Wildlife at peak, long daylight, best for glacier cruises and rail.",
  },
  {
    label: "Shoulder (May & Sep)",
    icon: Compass,
    temps: "45°–60°F",
    details: "Fewer crowds, value rates, great fall colors and clear mountain views.",
  },
  {
    label: "Aurora (Nov–Mar)",
    icon: Snowflake,
    temps: "0°–25°F",
    details: "Dark skies for northern lights, dogsledding, and hot springs escapes.",
  },
];

const itinerary = [
  {
    title: "Days 1–2: Anchorage + Turnagain Arm",
    focus: "Coastal scenery & easy wildlife",
    items: [
      "Land at ANC, overnight in Anchorage or Girdwood",
      "Drive the Turnagain Arm scenic byway; look for belugas",
      "Half-day Prince William Sound or Kenai Fjords glacier cruise",
      "Ride Alyeska tram + short boreal forest hikes",
    ],
  },
  {
    title: "Days 3–4: Talkeetna",
    focus: "Mountain views & flightseeing",
    items: [
      "Scenic train or drive to Talkeetna",
      "Flightsee over Denali’s south face and glaciers",
      "River float or jetboat wildlife tour",
      "Local breweries, art shops, and riverfront sunsets",
    ],
  },
  {
    title: "Days 5–7: Denali National Park",
    focus: "Interior Alaska & big terrain",
    items: [
      "Park road wildlife bus or guided hike",
      "Look for moose, caribou, grizzlies, Dall sheep",
      "Optional: packrafting or mountain biking add-on",
      "Depart south with a glacier stop or extend north to Fairbanks",
    ],
  },
];

const essentials = [
  {
    label: "Airports & hubs",
    value: "Anchorage (ANC) for coasts, Fairbanks (FAI) for aurora, Juneau (JNU) for Inside Passage",
  },
  {
    label: "Trip length",
    value: "7–9 days covers coast + interior without rushing; 3–4 for a quick fjord or aurora break",
  },
  {
    label: "Getting around",
    value: "Mix a compact SUV with 1-way Alaska Railroad segments; build 1 buffer day for weather",
  },
  {
    label: "When to book",
    value: "Summer prime: 4–8 months out. Winter aurora: 2–4 months out for best lodge picks.",
  },
];

const packingList = [
  "Layering: base + mid + waterproof shell",
  "Warm hat, gloves, buff; wool socks",
  "Waterproof hiking shoes or boots",
  "Refillable bottle + small daypack",
  "Polarized sunglasses & sunscreen (snow glare)",
  "Compact binoculars + headlamp",
  "Power bank; dry bag for boats",
  "Camera with extra batteries (cold drains fast)",
];

const travelTips = [
  "Plan drives with extra time—wildlife stops are half the fun.",
  "Early cruises = calmer seas; bring motion bands if prone to seasickness.",
  "Shoulder months can swing cold/warm in a single day: pack flexible layers.",
  "For aurora, choose a lodge 20+ minutes from city lights and stay 3+ nights.",
  "In summer, eye masks help with late sunsets and early dawns.",
  "Weather shifts fast—confirm flightseeing morning of and keep a backup slot.",
];

export default function AlaskaVacationsPage() {
  return (
    <>
      <Header title="Alaska Vacations" />
      <main className="flex-1 space-y-8 p-6">
        <section className="overflow-hidden rounded-2xl border bg-gradient-to-br from-rose-900 via-rose-800 to-orange-600 text-white shadow-xl">
          <div className="grid gap-8 p-8 lg:grid-cols-[2fr,1fr] lg:items-center">
            <div className="space-y-6">
              <Badge className="bg-white/10 text-white ring-1 ring-white/20">
                2026 peak season ready
              </Badge>
              <div className="space-y-3">
                <h1 className="text-3xl font-semibold leading-tight md:text-4xl">
                  Build a crisp, story-worthy Alaska vacation.
                </h1>
                <p className="max-w-2xl text-lg text-white/80">
                  Pick your vibe—glaciers and whales, mountain rail days, or aurora nights—
                  and mix plug-and-play experiences with room for slow mornings and fresh halibut.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button size="lg" className="bg-rose-600 hover:bg-rose-700" asChild>
                  <Link href="#plan">See a 7-day sample plan</Link>
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  className="bg-white/15 text-white hover:bg-white/25"
                  asChild
                >
                  <Link href="#when-to-go">Best time to visit</Link>
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-white/10 p-4">
                  <p className="text-sm text-white/70">Wildlife odds</p>
                  <p className="text-lg font-semibold">Whales, sea otters, bears</p>
                  <p className="text-sm text-white/70">Peak June–August</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/10 p-4">
                  <p className="text-sm text-white/70">Comfort level</p>
                  <p className="text-lg font-semibold">Easy to adventurous</p>
                  <p className="text-sm text-white/70">Add-ons: kayak, rail, flightseeing</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/10 p-4">
                  <p className="text-sm text-white/70">Season picker</p>
                  <p className="text-lg font-semibold">Summer & Aurora</p>
                  <p className="text-sm text-white/70">Weigh daylight vs. northern lights</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/15 bg-white/5 p-6 shadow-inner">
              <div className="flex items-center gap-3">
                <Compass className="h-10 w-10 text-white" />
                <div>
                  <p className="text-sm text-white/70">Logistics snapshot</p>
                  <p className="text-lg font-semibold">Simple bases, wow-day trips</p>
                </div>
              </div>
              <Separator className="my-4 border-white/20" />
              <div className="grid gap-4 text-sm text-white/85">
                {essentials.map((item) => (
                  <div key={item.label} className="space-y-1 rounded-lg border border-white/10 bg-white/5 p-3">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-white/70">
                      <MapPin className="h-4 w-4" />
                      {item.label}
                    </div>
                    <p className="text-white/90">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase text-muted-foreground">Signature experiences</p>
              <h2 className="text-xl font-semibold">Pick the feel of your trip</h2>
            </div>
            <Badge variant="secondary" className="border border-rose-100 bg-rose-50 text-rose-700">
              Great for couples, friends, families
            </Badge>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {experiences.map((experience) => (
              <Card key={experience.title} className="flex h-full flex-col">
                <CardHeader className="space-y-2">
                  <div className="flex items-center gap-3">
                    <experience.icon className="h-6 w-6 text-rose-600" />
                    <CardTitle>{experience.title}</CardTitle>
                  </div>
                  <CardDescription>{experience.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 pt-0">
                  {experience.highlights.map((item) => (
                    <div key={item} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 text-rose-600" />
                      <span className="text-muted-foreground">{item}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section
          id="plan"
          className="grid gap-6 lg:grid-cols-[1.5fr,1fr] lg:items-start"
        >
          <Card className="border-rose-100">
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase text-muted-foreground">Itinerary</p>
                <CardTitle>7-day coast + interior sampler</CardTitle>
                <CardDescription>
                  Start and end in Anchorage; swap Talkeetna/Denali for Fairbanks + aurora in winter.
                </CardDescription>
              </div>
              <Badge className="bg-rose-600 text-white hover:bg-rose-700">Flexible pacing</Badge>
            </CardHeader>
            <CardContent className="space-y-6">
              {itinerary.map((leg, index) => (
                <div key={leg.title} className="rounded-xl border bg-muted/30 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs uppercase text-muted-foreground">Leg {index + 1}</p>
                      <p className="text-base font-semibold">{leg.title}</p>
                    </div>
                    <Badge variant="secondary" className="border border-rose-100 bg-rose-50 text-rose-700">
                      {leg.focus}
                    </Badge>
                  </div>
                  <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                    {leg.items.map((item) => (
                      <div key={item} className="flex items-start gap-2">
                        <Clock3 className="mt-0.5 h-4 w-4 text-rose-600" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap items-center gap-3 rounded-lg bg-rose-50 p-4 text-sm text-muted-foreground">
                <PlaneTakeoff className="h-4 w-4 text-rose-600" />
                <span>
                  Want Inside Passage vibes? Fly to Juneau for a day of Mendenhall Glacier, whale watching, and brewery hopping.
                </span>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card id="when-to-go">
              <CardHeader>
                <CardTitle>When to go</CardTitle>
                <CardDescription>Match daylight, wildlife, and aurora odds to your dates.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {seasons.map((season) => (
                  <div
                    key={season.label}
                    className="rounded-lg border bg-muted/40 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <season.icon className="h-5 w-5 text-rose-600" />
                      <div>
                        <p className="font-medium">{season.label}</p>
                        <p className="text-xs text-muted-foreground">{season.temps}</p>
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{season.details}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle>Travel tips that save time</CardTitle>
                  <CardDescription>Little tweaks that keep the trip smooth.</CardDescription>
                </div>
                <Camera className="h-5 w-5 text-rose-600" />
              </CardHeader>
              <CardContent className="space-y-3">
                {travelTips.map((tip) => (
                  <div key={tip} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-rose-600" />
                    <span>{tip}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Packing checklist</CardTitle>
              <CardDescription>Stay warm, dry, and photo-ready.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm text-muted-foreground">
              {packingList.map((item) => (
                <div key={item} className="flex items-start gap-2">
                  <Tent className="mt-0.5 h-4 w-4 text-rose-600" />
                  <span>{item}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Micro-itineraries</CardTitle>
              <CardDescription>Use these as plug-ins or weekenders.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border bg-muted/40 p-4">
                <div className="flex items-center gap-2">
                  <Ship className="h-5 w-5 text-rose-600" />
                  <p className="font-medium">2–3 day Coastal Chill (Anchorage ⇄ Whittier)</p>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  Base in Anchorage, day-trip to Prince William Sound for glaciers and whales,
                  stop at the Alaska Wildlife Conservation Center, and wrap with seafood on the inlet.
                </p>
              </div>
              <div className="rounded-lg border bg-muted/40 p-4">
                <div className="flex items-center gap-2">
                  <Snowflake className="h-5 w-5 text-rose-600" />
                  <p className="font-medium">3-night Aurora Sprint (Fairbanks)</p>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  Nightly aurora lodge watch, daytime dogsledding + ice museum, one afternoon at Chena Hot Springs,
                  and a downtown coffee crawl before flights out.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </>
  );
}

