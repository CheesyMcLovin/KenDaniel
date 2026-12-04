"use client";

import { useEffect, useRef } from "react";
import { useScrollLock } from "@/components/effects/scroll-provider";
import { useDialogFocus } from "@/lib/hooks/use-dialog-focus";
import { useContactModal } from "@/components/contact/contact-modal-context";
import { profile } from "@/lib/content/profile";
import { StaggeredMenu, type StaggeredMenuItem } from "@/components/effects/staggered-menu";

const navItems: StaggeredMenuItem[] = [
  { label: "Home", ariaLabel: "Go to home page", href: "/" },
  { label: "Projects", ariaLabel: "View projects", href: "/projects" },
  { label: "About", ariaLabel: "Learn about me", href: "/about" },
  { label: "Blog", ariaLabel: "Read the blog", href: "/blog" },
  { label: "Contact", ariaLabel: "Get in touch", href: null },
];

const socialItems = [
  { label: "GitHub", link: profile.links.github },
  { label: "LinkedIn", link: profile.links.linkedin },
  { label: "Email", link: `mailto:${profile.email}` },
];

interface NavOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NavOverlay({ isOpen, onClose }: NavOverlayProps) {
  const { stopScroll, startScroll } = useScrollLock();
  const { openContactModal } = useContactModal();
  const rootRef = useRef<HTMLDivElement>(null);
  useDialogFocus(rootRef, isOpen);

  useEffect(() => {
    if (!isOpen) return;
    stopScroll();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      startScroll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- stopScroll/startScroll/onClose are stable callbacks
  }, [isOpen]);

  function handleNavigate(item: StaggeredMenuItem) {
    onClose();
    if (!item.href) openContactModal();
  }

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      tabIndex={-1}
      inert={!isOpen}
      className="fixed inset-0 z-115 overflow-hidden outline-none"
      // Hidden once the closing slide is over; otherwise the panel's shadow shows along the page's edge.
      style={{ visibility: isOpen ? "visible" : "hidden", transition: isOpen ? "none" : "visibility 0s 350ms" }}
    >
      <div
        className="absolute inset-0 bg-ink/30 backdrop-blur-sm transition-opacity duration-300"
        style={{ opacity: isOpen ? 1 : 0 }}
        onClick={onClose}
        aria-hidden
      />
      <StaggeredMenu
        open={isOpen}
        onClose={onClose}
        onNavigate={handleNavigate}
        items={navItems}
        socialItems={socialItems}
        colors={["#1a0033", "#7500c0", "#a100ff"]}
        accentColor="#a100ff"
      />
    </div>
  );
}
