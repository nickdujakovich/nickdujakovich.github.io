// Labels and particles share normalized canvas coordinates.
const pipeline = [
  [0.34, 0.19],
  [0.66, 0.37],
  [0.34, 0.56],
  [0.66, 0.75],
];
const branches = [
  [0.5, 0.16],
  [0.34, 0.45],
  [0.34, 0.75],
  [0.67, 0.45],
];
const services = [
  [0.5, 0.15],
  [0.5, 0.45],
  [0.33, 0.75],
  [0.67, 0.75],
];
const rental = [
  [0.34, 0.2],
  [0.66, 0.2],
  [0.66, 0.7],
  [0.34, 0.7],
];
export const layouts = [
  { points: branches, parents: [-1, 0, 1, 0] },
  { points: services, parents: [-1, 0, 1, 1] },
  { points: pipeline, parents: [-1, 0, 1, 2] },
  { points: rental, parents: [-1, 0, 1, 2] },
  { points: pipeline, parents: [-1, 0, 1, 2] },
];
export const systems = [
  {
    title: "Auto Navigator",
    problem:
      "Dealers needed inventory search inside their branded sites. I led the integration of Capital One’s existing search experience.",
    result:
      "Several hundred dealerships adopted the product for inventory management.",
    nodes: [
      [
        "Dealer site",
        "Keep the dealer’s brand",
        "A shared platform serves many dealerships. The host owns the surrounding page so a dealer can offer search without sending shoppers to a separate destination.",
      ],
      [
        "Search",
        "Reuse the search experience",
        "I integrated the Auto Navigator Search microfrontend. Reuse keeps search behavior consistent but requires coordination when the host application changes.",
      ],
      [
        "Inventory",
        "Scope the results",
        "A shopper should see vehicles for the selected dealership. In this example, the host passes dealer context to search, which limits results to that inventory.",
      ],
      [
        "Trade-in",
        "A separate component",
        "I also built and owned the Trade-In microfrontend through production. It integrated with Dealer Navigator’s Angular host and could be reused independently of search.",
      ],
    ],
  },
  {
    title: "InstaWizard",
    problem:
      "I lead modernization of the mortgage application while the platform serves 33,000+ unique users daily.",
    result:
      "InstaWizard supports about 60% of funded loans. Our team ships 2–3 times a week.",
    nodes: [
      [
        "Application",
        "Follow the borrower",
        "Vue 3 and Nuxt 3 power the application experience. I use Datadog real user monitoring to see where borrowers encounter slow pages.",
      ],
      [
        "Services",
        "Separate responsibilities",
        "I’m rebuilding backend systems as microservices with Fastify and TypeScript. Smaller service boundaries make changes more local, but introduce more network calls to trace.",
      ],
      [
        "Data",
        "Choose what to cache",
        "SQL Server and Redis are part of the stack. One design trade-off is speed versus freshness. A cached lookup can save a database call, but a lending decision needs current data.",
      ],
      [
        "Observability",
        "Trace a slow request",
        "I implemented Datadog APM, dashboards and alerts. As on-call lead, I can connect a slow browser interaction to backend traces and coordinate the response.",
      ],
    ],
  },
  {
    title: "AI outreach",
    problem:
      "I built a service that generates personalized communications and connects them to campaign delivery.",
    result:
      "The service automates the handoff from Gemini to Salesforce Marketing Cloud.",
    nodes: [
      [
        "Context",
        "Define the message",
        "A campaign goal and audience give the model direction. A sample brief might ask for a concise follow-up inviting a borrower to continue an application.",
      ],
      [
        "Gemini",
        "Generate the draft",
        "I integrated the Google Gemini API to generate personalized copy. Generated text can vary, which makes clear instructions and bounded inputs important.",
      ],
      [
        "Content",
        "Connect two systems",
        "The Outreach Content service connects generation to delivery. In this example, subject and body are separate fields so the campaign template can use both.",
      ],
      [
        "Salesforce",
        "Deliver the campaign",
        "I integrated Salesforce Marketing Cloud to automate delivery. This separates the work of generating a message from the campaign system that sends it.",
      ],
    ],
  },
  {
    title: "StowCore",
    problem:
      "I’m building a management platform that lets storage operators handle rentals across multiple facilities.",
    result:
      "My separate hosting, SEO and integration services generate about $25K in annual recurring revenue.",
    nodes: [
      [
        "Facility",
        "Choose a location",
        "The React Native and Expo experience brings facilities into one product. A selected facility gives inventory, reservations and access decisions their context.",
      ],
      [
        "Inventory",
        "Find an available unit",
        "Availability can change between browsing and booking. A design challenge is preventing two renters from reserving the same unit at once.",
      ],
      [
        "Leasing",
        "Connect booking and payment",
        "StowCore brings reservations, digital leasing and payments together. In this example, a failed payment leaves a booking pending so the tenant can retry.",
      ],
      [
        "Access",
        "Manage entry",
        "The platform includes facility access management. A useful boundary is to evaluate access for a specific facility and lease before granting entry.",
      ],
    ],
  },
  {
    title: "StormReach",
    problem:
      "A severe weather alert can cover only part of a contractor’s territory. I built a pipeline to find the overlap.",
    result:
      "One weather event can generate different local campaigns for roofing and automotive businesses.",
    nodes: [
      [
        "NOAA",
        "Ingest the alert",
        "StormReach processes NOAA severe weather alerts. The simulation uses a fictional hail footprint so you can explore the workflow without a live event.",
      ],
      [
        "Geography",
        "Intersect service areas",
        "Geospatial matching narrows the audience to areas affected by the event. The demo checks each square service zone against a circular storm footprint.",
      ],
      [
        "Rules",
        "Apply business rules",
        "Each business can have different criteria. The demo uses fictional minimum hail sizes to show how the same alert can produce different results.",
      ],
      [
        "Campaign",
        "Draft local outreach",
        "The pipeline generates a targeted campaign for matching businesses. The demo creates a local preview only. No messages are sent.",
      ],
    ],
  },
];
