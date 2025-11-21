import { redirect } from "next/navigation";
import { getSession } from "@/infrastructure/auth/session";
import { deckService } from "@/core/services";
import { GlassCard } from "@/components/2045";
import { HologramLoader } from "@/components/2045";
import Link from "next/link";
import { Plus } from "lucide-react";

export default async function DashboardPage() {
  const session = await getSession();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const decks = await deckService.getUserDecks(session.user.id);

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-cyan-300 mb-2">FlashForge 2045</h1>
            <p className="text-gray-400">Your AI-powered learning companion</p>
          </div>
          <Link href="/decks/new">
            <GlassCard className="p-4 cursor-pointer hover:border-cyan-500/50">
              <div className="flex items-center gap-2 text-cyan-300">
                <Plus className="w-5 h-5" />
                <span>New Deck</span>
              </div>
            </GlassCard>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {decks.map((deck) => (
            <Link key={deck.id} href={`/decks/${deck.id}`}>
              <GlassCard className="p-6 hover:border-cyan-500/50 cursor-pointer h-full">
                <h2 className="text-xl font-semibold text-cyan-300 mb-2">{deck.title}</h2>
                {deck.description && (
                  <p className="text-gray-400 text-sm mb-4">{deck.description}</p>
                )}
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>{deck._count?.cards || 0} cards</span>
                  <span>{deck.isPublic ? "Public" : "Private"}</span>
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>

        {decks.length === 0 && (
          <GlassCard className="p-12 text-center">
            <p className="text-gray-400 mb-4">No decks yet. Create your first deck to get started!</p>
            <Link href="/decks/new">
              <button className="px-6 py-3 bg-cyan-500/20 border border-cyan-500/50 rounded-lg text-cyan-300 hover:bg-cyan-500/30 transition-colors">
                Create Deck
              </button>
            </Link>
          </GlassCard>
        )}
      </div>
    </div>
  );
}


