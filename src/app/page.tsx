"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center py-12 px-4">
      {/* Cat Image */}
      <div className="mb-[48px]">
        <Image
          src="/cat.png"
          alt="Stupid Cat"
          width={200}
          height={200}
          className="aspect-square object-cover"
          priority
        />
      </div>

      {/* Brown Banner with Title */}
      <div className="relative w-full max-w-3xl mb-[48px]">
        <Image
          src="/banner.png"
          alt="Banner"
          width={950}
          height={150}
          className="w-full h-auto"
          priority
        />
        <h1
          className="absolute inset-0 flex items-center justify-center text-white text-4xl md:text-5xl lg:text-6xl"
        >
          Stupid things to buy
        </h1>
      </div>

      {/* Start Game Button */}
      <button
        className="px-12 py-3 bg-amber-400 hover:bg-amber-500 text-black font-medium rounded-lg text-lg transition-colors"
        onClick={() => {
          sessionStorage.setItem("gameStarted", "true");
          router.push("/game");
        }}
      >
        Start Game
      </button>
    </div>
  );
}
