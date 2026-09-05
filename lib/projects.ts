export type Project = {
  eyebrow: string;
  title: string;
  tagline: string;
  meta: { label: string; val: string }[];
  gallery: { label: string; img: string | null }[];
  sections: { title: string; body: string[] }[];
};

export const PROJECTS = {
  headup: {
    eyebrow: "Case study · 01",
    title: "HeadUp",
    tagline:
      "A mobile wellness product that detects unhealthy smartphone posture in real time using phone sensors and delivers haptic feedback to build better habits - built end-to-end, then pivoted from B2C to B2B.",
    meta: [
      { label: "Role",     val: "Technical Product Manager" },
      { label: "Program",  val: "Cherry Seed · Duvdevan Foundation × Reichman U." },
      { label: "Stack",    val: "Android · Kotlin · IMU Sensors · Foreground Services" },
      { label: "Timeline", val: "Nov 2025 - Mar 2026" },
    ],
    gallery: [
      { label: "Home / onboarding screen", img: "/images/headup-1.jpg" },
      { label: "Posture coaching state",   img: "/images/headup-2.png" },
      { label: "Insights & history view",  img: "/images/headup-3.png" },
    ],
    sections: [
      {
        title: "Overview",
        body: [
          `<ul>
            <li>Detects "Text Neck" via phone IMU sensors in real time</li>
            <li>Haptic nudge when bad posture detected - no popup, no sound</li>
            <li>Built in Cherry Seed accelerator, pivoted B2C → B2B after market validation</li>
          </ul>`,
        ],
      },
      {
        title: "Role & Ownership",
        body: [
          `<ul>
            <li>Solo PM + Android developer</li>
            <li>Owned everything: strategy, build, sensors, haptics, pitch, validation</li>
          </ul>`,
        ],
      },
      {
        title: "Product Vision",
        body: [
          `<ul>
            <li>Smartphone already knows its orientation - use it</li>
            <li>B2C showed low willingness to pay → repositioned as B2B employee wellness tool</li>
            <li>Same tech, different buyer: HR teams vs. individuals</li>
          </ul>`,
        ],
      },
      {
        title: "System Design",
        body: [
          `<ul>
            <li>Android Foreground Service - OS can't kill it</li>
            <li>IMU reads device tilt continuously</li>
            <li>Bad posture → haptic pattern via Vibrator API</li>
            <li>No backend required - runs entirely on-device</li>
          </ul>`,
        ],
      },
      {
        title: "Tech Stack",
        body: [
          "<p>Android Studio · Kotlin · Foreground Services · IMU Sensors · Haptic API · Vercel</p>",
        ],
      },
      {
        title: "Key Decisions",
        body: [
          `<ul>
            <li><strong>Foreground Service</strong> - keeps detection alive under memory pressure</li>
            <li><strong>Haptic-first</strong> - felt, not seen. Zero flow interruption</li>
            <li><strong>Sensor-only</strong> - no camera, no mic, no location. Privacy by design</li>
            <li><strong>B2B pivot</strong> - enterprise wellness budgets are real, consumer isn't</li>
          </ul>`,
        ],
      },
      {
        title: "Problems I Solved",
        body: [
          `<ul>
            <li><strong>IMU data is noisy</strong> - calibrated thresholds to distinguish bad posture from walking, lying down, pockets</li>
            <li><strong>Battery drain</strong> - tuned polling intervals for 8hr+ continuous use without impact</li>
            <li><strong>Android kills background processes</strong> - solved with Foreground Service + wakelock management</li>
            <li><strong>Permissions denied by default</strong> - handled battery exemptions, notifications across Android versions</li>
            <li><strong>Too much feedback = uninstall. Too little = no behavior change</strong> - found the right cadence through user testing</li>
            <li><strong>B2C showed low willingness to pay</strong> - pivoted to B2B enterprise wellness. Same tech, different buyer</li>
          </ul>`,
        ],
      },
    ],
  },

  carvertise: {
    eyebrow: "Case study · 02",
    title: "Carvertise",
    tagline:
      "A geofence-first advertising platform for digital screens installed in vehicles - content is dynamically requested based on real-time GPS location, not pushed on a fixed schedule.",
    meta: [
      { label: "Role",     val: "Solo PM & Builder" },
      { label: "Scope",    val: "MVP + technical spike" },
      { label: "Stack",    val: "Android · Kotlin · Firebase · GPS · JSON APIs" },
      { label: "Timeline", val: "2025" },
    ],
    gallery: [
      { label: "Zone management web view", img: "/images/carvetise-1.jpeg" },
      { label: "In-vehicle ad delivery",   img: "/images/carvetise-2.jpeg" },
      { label: "Geofence boundary state",  img: "/images/carvetise-3.jpeg" },
    ],
    sections: [
      {
        title: "Overview",
        body: [
          `<ul>
            <li>Geofence-first ad engine for in-vehicle screens</li>
            <li>Content requested by GPS location - not pushed on a fixed schedule</li>
            <li>Lightweight MVP to validate the core loop before investing in infrastructure</li>
          </ul>`,
        ],
      },
      {
        title: "Role & Ownership",
        body: [
          `<ul>
            <li>Solo PM + Android developer</li>
            <li>Owned everything: architecture, Android dev, geofence logic, Firebase, media delivery</li>
          </ul>`,
        ],
      },
      {
        title: "Product Vision",
        body: [
          `<ul>
            <li>Out-of-home ads are static - same message everywhere</li>
            <li>Hypothesis: location-triggered content outperforms fixed-schedule ads</li>
            <li>No ML stack needed - just location + timing</li>
          </ul>`,
        ],
      },
      {
        title: "System Design",
        body: [
          `<ul>
            <li>Android app subscribes to continuous GPS updates</li>
            <li>Zone map stored as remote JSON on cPanel server</li>
            <li>Zone match detected - Glide loads correct ad asset</li>
            <li>Firebase handles live config sync</li>
            <li>All zone matching runs on-device - no backend round-trip per check</li>
          </ul>`,
        ],
      },
      {
        title: "Tech Stack",
        body: [
          "<p>Android Studio · Kotlin · GPS APIs · Firebase Realtime DB · JSON APIs · Glide · cPanel</p>",
        ],
      },
      {
        title: "Key Decisions",
        body: [
          `<ul>
            <li><strong>Geofence-first</strong> - location decides the ad, not time</li>
            <li><strong>Client-side matching</strong> - low latency, no server call per zone check</li>
            <li><strong>Remote JSON config</strong> - update zones without app release</li>
            <li><strong>Offline fallback</strong> - last known ad shown if GPS/connectivity drops</li>
          </ul>`,
        ],
      },
      {
        title: "Problems I Solved",
        body: [
          `<ul>
            <li><strong>GPS error margins</strong> - tuned zone radius to avoid false positives from nearby zones</li>
            <li><strong>Fast-moving vehicles</strong> - GPS updates every 1-5s, handled with predictive zone buffering</li>
            <li><strong>Connectivity drops in tunnels/parking</strong> - graceful degradation, cache last valid ad</li>
            <li><strong>Media buffering during zone transitions</strong> - solved with Glide prefetch + memory cache</li>
            <li><strong>Firebase sync conflicts</strong> - handled config updates arriving mid-session</li>
          </ul>`,
        ],
      },
    ],
  },
} satisfies Record<string, Project>;

export type ProjectKey = keyof typeof PROJECTS;

export const PROJECT_SLUGS = Object.keys(PROJECTS) as ProjectKey[];

export function isProjectKey(value: string): value is ProjectKey {
  return Object.prototype.hasOwnProperty.call(PROJECTS, value);
}

/** `/projects/headup` -> `headup`; anything else -> null. */
export function projectKeyFromPath(pathname: string): ProjectKey | null {
  const match = /^\/projects\/([^/]+)\/?$/.exec(pathname);
  if (!match) return null;
  const slug = decodeURIComponent(match[1]);
  return isProjectKey(slug) ? slug : null;
}
