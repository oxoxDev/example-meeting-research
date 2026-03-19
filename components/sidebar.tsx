"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Database,
  Search,
  BookOpen,
  CheckSquare,
  Brain,
} from "lucide-react";

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/seed", label: "Seed Data", icon: Database },
  { href: "/search", label: "Paper Search", icon: Search },
  { href: "/literature-review", label: "Literature Review", icon: BookOpen },
  { href: "/reading-tracker", label: "Reading Tracker", icon: CheckSquare },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 h-screen bg-gray-900 text-white flex flex-col fixed left-0 top-0">
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <Brain className="w-6 h-6 text-purple-400" />
          <h1 className="text-lg font-bold">Research Assistant</h1>
        </div>
        <p className="text-xs text-gray-400 mt-1">Powered by Neocortex Memory</p>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                active
                  ? "bg-purple-600 text-white"
                  : "text-gray-300 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-700 text-xs text-gray-500">
        <p>Neocortex Memory SDK</p>
        <p className="text-gray-600">TypeScript &middot; Next.js</p>
      </div>
    </aside>
  );
}
