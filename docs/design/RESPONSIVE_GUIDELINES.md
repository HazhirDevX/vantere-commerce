# Responsive conventions

Use 4 columns below 48rem, 8 until 70rem and 12 from 70rem. Product grids auto-fit from 16rem. Header switches to full navigation at 66rem container width. Wrap labels and keep drawers inside 94vw.

Space steps 1 through 10 correspond to 4, 8, 12, 16, 24, 32, 48, 64, 96, 144 px at a 16px root. Use steps 1–2 for small details, 3–5 within controls, 6–8 between sections and 9–10 for editorial breaks. Use clamp(1rem,5vw,6rem) gutters. Container widths are form 32rem, measure 44rem, wide 96rem, dashboard 112rem or full bleed.

Stack the launch art until both 48rem width and a 6:5 ratio are available. Use dvh with svh fallback and natural vertical scrolling. Full-width images retain intrinsic proportions. Test the matrix in TESTING.md and zoomed layouts. Use inline/block logical properties for RTL.
