"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Wrench,
  Droplets,
  Settings,
  Database
} from "lucide-react";
import { t } from "@/lib/translations";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: t("dashboard"), icon: LayoutDashboard },
  { href: "/services", label: t("services"), icon: Wrench },
  { href: "/oil-types", label: t("oilTypes"), icon: Droplets },
  { href: "/settings", label: t("settings"), icon: Settings },
  { href: "/backup", label: t("backup"), icon: Database }
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-white border-l border-gray-200 flex flex-col h-full shadow-sm no-print">
      {/* Logo Area */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <Image
            src="/download.jpg"
            alt="MOTUL"
            width={100}
            height={26}
            className="h-8 w-auto rounded-sm"
            priority
          />
          <div>
            <p className="text-xs text-gray-500">خزمەتگوزاری رۆن</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-motul-red text-white shadow-sm"
                  : "text-gray-700 hover:bg-red-50 hover:text-motul-red"
              )}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <p className="text-xs text-gray-400 text-center">
          Motul Service Manager v1.0
        </p>
      </div>
    </aside>
  );
}
