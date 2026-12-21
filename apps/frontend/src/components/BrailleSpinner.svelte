<!--
  A terminal spinner without JavaScript. The ten braille frames sit side by
  side in a strip, and a window one frame wide steps along it.

  Monaspace Neon has no braille glyphs, so a system font draws the frames. The
  window is therefore sized by a hidden copy of one frame and not by `1ch`,
  which would measure the wrong font.

  Decorative: it is hidden from assistive technology, so the caller says what
  is loading.
-->
<span class="spinner" aria-hidden="true"></span>

<style>
  .spinner {
    display: inline-block;
    position: relative;
    /* One line tall and one frame wide, also where a flex or grid parent
       would stretch it. */
    width: max-content;
    height: 1lh;
    overflow: hidden;
    vertical-align: bottom;
  }

  .spinner::before {
    content: "⠋";
    visibility: hidden;
  }

  .spinner::after {
    content: "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";
    position: absolute;
    top: 0;
    left: 0;
    white-space: nowrap;
    animation: spin 800ms steps(10) infinite;
  }

  @keyframes spin {
    to {
      transform: translateX(-100%);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .spinner::after {
      animation: none;
    }
  }
</style>
