"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { MouseEvent, useState } from "react";

import { Button } from "@/components/ui/button";

const navItems = [
  { label: "Sobre", href: "/#sobre" },
  { label: "Novidades", href: "/#novidades" },
  { label: "Projetos", href: "/projetos" },
  { label: "Tecnologias", href: "/#tecnologias" },
  { label: "Contato", href: "/#contato" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  function handleNavClick(event: MouseEvent<HTMLAnchorElement>, href: string) {
    if (!href.startsWith("/#")) return;

    event.preventDefault();
    const hash = href.slice(1);

    if (pathname === "/") {
      document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
      setIsOpen(false);
      return;
    }

    router.push(href);
    setIsOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="font-semibold tracking-tight">
          Arthur | Data Engineer
        </Link>

        <ul className="hidden items-center gap-6 text-sm text-muted md:flex">
          {navItems.map((item) => (
            <li key={item.label}>
              <Link
                className="transition-colors hover:text-foreground"
                href={item.href}
                onClick={(event) => handleNavClick(event, item.href)}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={isOpen ? "Fechar menu" : "Abrir menu"}
          onClick={() => setIsOpen((value) => !value)}
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </nav>

      {isOpen ? (
        <div className="border-t border-border bg-background md:hidden">
          <ul className="mx-auto flex w-full max-w-6xl flex-col px-4 py-3 sm:px-6">
            {navItems.map((item) => (
              <li key={item.label}>
                <Link
                  className="block rounded-md px-2 py-2 text-sm text-muted transition-colors hover:bg-surface hover:text-foreground"
                  href={item.href}
                  onClick={(event) => {
                    handleNavClick(event, item.href);
                    if (!item.href.startsWith("/#")) setIsOpen(false);
                  }}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </header>
  );
}
