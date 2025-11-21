"use client";

import { useState, useEffect } from "react";
import { GlassCard } from "@/components/2045";
import { HoloButton } from "@/components/2045";
import { HologramLoader } from "@/components/2045";
import { motion, AnimatePresence } from "framer-motion";

interface Card {
  id: string;
  front: string;
  back: string;
  difficulty: number;
  interval: number;
  nextReview: string;
}

export default function TutorPage() {
  const [cards, setCards] = useState<Card[]>([]);
  const [currentCard, setCurrentCard] = useState<Card | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);

  useEffect(() => {
    loadDueCards();
  }, []);

  const loadDueCards = async () => {
    try {
      const response = await fetch("/api/v1/tutor/due?limit=10");
      const data = await response.json();
      setCards(data.cards || []);
      if (data.cards && data.cards.length > 0) {
        setCurrentCard(data.cards[0]);
      }
    } catch (error) {
      console.error("Failed to load cards:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (quality: number) => {
    if (!currentCard || !startTime) return;

    setReviewing(true);
    const timeSpent = Date.now() - startTime;

    try {
      await fetch("/api/v1/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cardId: currentCard.id,
          quality,
          timeSpent,
        }),
      });

      // Move to next card
      const remaining = cards.filter((c) => c.id !== currentCard.id);
      setCards(remaining);
      setCurrentCard(remaining.length > 0 ? remaining[0] : null);
      setShowAnswer(false);
      setStartTime(null);
    } catch (error) {
      console.error("Failed to submit review:", error);
    } finally {
      setReviewing(false);
    }
  };

  const handleFlip = () => {
    if (!showAnswer && !startTime) {
      setStartTime(Date.now());
    }
    setShowAnswer(!showAnswer);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <HologramLoader size={64} />
      </div>
    );
  }

  if (!currentCard) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <GlassCard className="p-12 text-center max-w-md">
          <h2 className="text-2xl font-bold text-cyan-300 mb-4">All done!</h2>
          <p className="text-gray-400 mb-6">
            You've reviewed all your due cards. Great job!
          </p>
          <HoloButton onClick={loadDueCards}>Load More Cards</HoloButton>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-cyan-300 mb-2">Study Session</h1>
          <p className="text-gray-400">{cards.length} cards remaining</p>
        </div>

        <motion.div
          key={currentCard.id}
          initial={{ opacity: 0, rotateY: -90 }}
          animate={{ opacity: 1, rotateY: 0 }}
          transition={{ duration: 0.5 }}
          className="perspective-1000"
        >
          <GlassCard
            className="min-h-[400px] p-8 cursor-pointer"
            onClick={handleFlip}
            glow
          >
            <div className="h-full flex items-center justify-center text-center">
              <AnimatePresence mode="wait">
                {!showAnswer ? (
                  <motion.div
                    key="front"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <h2 className="text-3xl font-semibold text-cyan-300 mb-4">
                      {currentCard.front}
                    </h2>
                    <p className="text-gray-400 text-sm">Click to reveal answer</p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="back"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <h2 className="text-3xl font-semibold text-cyan-300 mb-4">
                      {currentCard.back}
                    </h2>
                    <p className="text-gray-400 text-sm mb-8">
                      How well did you know this?
                    </p>
                    <div className="grid grid-cols-5 gap-4 max-w-2xl mx-auto">
                      {[0, 1, 2, 3, 4, 5].map((quality) => (
                        <HoloButton
                          key={quality}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReview(quality);
                          }}
                          disabled={reviewing}
                          className="text-sm"
                        >
                          {quality}
                        </HoloButton>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
}


