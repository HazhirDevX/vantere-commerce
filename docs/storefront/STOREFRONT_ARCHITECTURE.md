# Storefront foundation

Use StorefrontShell once around server-rendered content. It owns the skip target, primary header, main, footer and optional overlay slot. Pass typed navigation and a sequence of StorefrontSection or CinematicFrame children. Keep the theme and finish on the same section as its anchor. Keep the root loading boundary scoped to (storefront) so the studio HTML remains readable without streaming scripts.

The shell, footer, section, catalog joins and responsive source selection run on the server. The header owns disclosure and dialog state. DeferredCampaign mounts server-provided pictures near the viewport. Only the review route imports Inspector. No product registry enters client state. Existing BrandWordmark, Section, Container, Grid, theme tokens and typography remain authoritative.

The lab supplies the media base and joins the catalog to the existing scene records. A future release needs a public allowlist, approved copy and destinations. Keep all review UI outside that release. There is no canvas, commerce state or product route here.

## Opening

Place CinematicHero first in the shell. Its scene data and catalog join stay on the server. The stage receives HeroLight and no client catalog. See [composition](CINEMATIC_HERO.md) and [timing](OPENING_MOTION.md).
