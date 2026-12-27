# Accessibility responsibilities

Use a single page heading and meaningful landmarks. Give each repeated navigation a distinct name. An informative mark needs an accessible label. Hide it when adjacent text already supplies the name. Preserve useful product alt text and use empty alt for decoration.

Keep visible focus, 44 px action heights, labelled native fields and explicit error recovery. Checkboxes and radio labels extend the target. Keep required meaning in HTML. Associate helper and error IDs with the control. Use polite status updates for confirmations and alert only for errors. Do not send demonstration values to a server.

Open dialogs with showModal. Test Escape, native focus containment, restoration and outside dismissal. Provide an explicit close action. Test menus with arrows, Home, End and Enter. Make tooltip information supplemental. Check keyboard-only navigation, enlarged content and reduced motion in each new composition.

Run pnpm test:studio and pnpm test:e2e. The former scans the showcase including forms and navigation, open dialogs and drawers. The latter scans the homepage and missing routes. Automated results do not certify conformance. Add physical screen reader and touch checks before broad commerce release.
