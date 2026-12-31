"use client";

export function SkipLink() {
  return (
    <a
      className="skip-link"
      href="#main"
      onClick={(event) => {
        event.preventDefault();
        const main = document.getElementById("main");
        if (!main) {
          return;
        }
        main.setAttribute("tabindex", "-1");
        main.focus();
      }}
    >
      Skip to content
    </a>
  );
}
