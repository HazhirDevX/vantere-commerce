# Motion

Lead with light, follow with type, then reveal the launch line. Keep information visible without hydration.

| Token         | Duration |
| ------------- | -------- |
| --instant     | 100 ms   |
| --micro       | 180 ms   |
| --standard    | 300 ms   |
| --entrance    | 420 ms   |
| --overlay-in  | 320 ms   |
| --overlay-out | 200 ms   |
| --reveal      | 720 ms   |
| --cinema      | 1200 ms  |

Use --ease (0.2, 0.75, 0.22, 1) for entrances and --exit for departure. Apply fade, fade-out, reveal, stagger, image-reveal, masked, lift, arrow and editorial-link from src/styles/motion.css. Use fade-out only when removing an element. The panel and drawer supply their own entrance. Native dismissal returns focus immediately.

Prefer transform and opacity. Limit clip-path reveals to small headings. Mount Visibility once per experience. Respect reduced motion, pause hidden work and avoid unbounded decorative loops. The spinner communicates a pending action.
