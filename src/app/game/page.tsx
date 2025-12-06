"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

// Product images
const productImages = [
  "/products/bigfoot-shoe.png",
  "/products/capybara.png",
  "/products/chicken toy.png",
  "/products/im with boomer cup.png",
  "/products/lafufu.png",
];

// Generate random benchmark price between $1 and $100
const generateRandomPrice = () => Math.floor(Math.random() * 100) + 1;

// Generate asking price (always higher than benchmark)
const generateAskingPrice = (benchmark: number) => Math.floor(benchmark * (1.2 + Math.random() * 0.8));

// Shuffle array randomly
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

// Generate products with random prices in random order
const generateProducts = () => {
  const shuffledImages = shuffleArray(productImages);
  return shuffledImages.map((image, i) => {
    const benchmarkPrice = generateRandomPrice();
    return {
      id: i + 1,
      name: `Item ${i + 1}`,
      image,
      askingPrice: generateAskingPrice(benchmarkPrice),
      benchmarkPrice,
    };
  });
};

// Cat images for each mood - supports both .png and .gif files
const catImages = {
  neutral: ["/cats/cat-neutral-1.png", "/cats/cat-neutral-2.png", "/cats/cat-neutral-3.png", "/cats/cat-neutral-4.gif", "/cats/cat-neutral-5.gif"],
  happy: ["/cats/cat-happy-1.png", "/cats/cat-happy-2.png", "/cats/cat-happy-3.gif", "/cats/cat-happy-4.gif"],
  angry: ["/cats/cat-angry-1.png", "/cats/cat-angry-2.png", "/cats/cat-angry-3.png", "/cats/cat-angry-4.png", "/cats/cat-angry-5.gif"],
};

type CatMood = "neutral" | "happy" | "angry";

export default function GamePage() {
  const router = useRouter();
  const [gameStarted, setGameStarted] = useState(false);
  const [products] = useState(() => generateProducts()); // Generate 5 products in random order
  const [balance, setBalance] = useState(500);
  const [itemsBought, setItemsBought] = useState(0);
  const [lives, setLives] = useState(3);
  const [currentProductIndex, setCurrentProductIndex] = useState(0);
  const [negotiationAttempts, setNegotiationAttempts] = useState(3);
  const [priceInput, setPriceInput] = useState("");
  const [catMood, setCatMood] = useState<CatMood>("neutral");
  const [catImageIndex, setCatImageIndex] = useState(() => Math.floor(Math.random() * catImages.neutral.length));
  const [usedImageIndices, setUsedImageIndices] = useState<Record<CatMood, number[]>>(() => ({
    neutral: [Math.floor(Math.random() * catImages.neutral.length)],
    happy: [],
    angry: [],
  }));
  const [message, setMessage] = useState("");
  const [gameOver, setGameOver] = useState(false);
  const [balanceAnimation, setBalanceAnimation] = useState<string | null>(null);
  const [itemsAnimation, setItemsAnimation] = useState<string | null>(null);
  const [purchasedItems, setPurchasedItems] = useState<string[]>([]);

  const getNextImageIndex = (mood: CatMood) => {
    const images = catImages[mood];
    let availableIndices = images.map((_, i) => i).filter(i => !usedImageIndices[mood].includes(i));

    // Reset if all images have been used
    if (availableIndices.length === 0) {
      availableIndices = images.map((_, i) => i);
      setUsedImageIndices(prev => ({ ...prev, [mood]: [] }));
    }

    // Pick a random index from available ones
    const randomIndex = availableIndices[Math.floor(Math.random() * availableIndices.length)];

    // Mark this index as used
    setUsedImageIndices(prev => ({
      ...prev,
      [mood]: [...prev[mood], randomIndex]
    }));

    return randomIndex;
  };

  const initialMessages = [
    (price: number) => `ok so this is $${price}, no lowballs pls`,
    (price: number) => `this ones $${price}, take it or leave it bestie`,
    (price: number) => `giving u this for $${price}, its very demure`,
    (price: number) => `$${price} for this slay piece, trust`,
    (price: number) => `rent is due so $${price} pls and thx`,
    (price: number) => `this is literally $${price}, be so fr`,
  ];

  // Set initial message based on first product
  useEffect(() => {
    if (products.length > 0 && message === "") {
      const randomMsg = initialMessages[Math.floor(Math.random() * initialMessages.length)];
      setMessage(randomMsg(products[0].askingPrice));
    }
  }, [products, message]);

  useEffect(() => {
    // Check if game was started properly (not a page refresh)
    const started = sessionStorage.getItem("gameStarted");
    if (!started) {
      router.replace("/");
    } else {
      setGameStarted(true);
    }
  }, [router]);

  if (!gameStarted) {
    return null;
  }

  const handleCatClick = () => {
    const images = catImages[catMood];
    const randomIndex = Math.floor(Math.random() * images.length);
    setCatImageIndex(randomIndex);
  };

  const currentProduct = products[currentProductIndex];

  const handleNegotiate = () => {
    const offeredPrice = parseInt(priceInput);
    if (isNaN(offeredPrice) || offeredPrice <= 0) return;

    // Decrease negotiation attempts and lives
    setNegotiationAttempts((prev) => prev - 1);
    setLives((prev) => prev - 1);

    const happyResponses = [
      `$${offeredPrice}?? bet bet bet no cap`,
      `slay bestie, $${offeredPrice} is giving`,
      `ong $${offeredPrice} is bussin, deal`,
      `$${offeredPrice}?! ur so real for this`,
      `yaaas $${offeredPrice} understood the assignment`,
      `$${offeredPrice} is lowkey fire, im here for it`,
    ];

    const angryResponses = [
      `$${offeredPrice}?! thats not very demure of u`,
      `bestie $${offeredPrice} is giving broke energy`,
      `naurrr $${offeredPrice} is NOT it`,
      `$${offeredPrice}?? thats cap, be so fr rn`,
      `erm what the sigma, $${offeredPrice} is tragic`,
      `$${offeredPrice}?! delulu is NOT the solulu here`,
      `im literally deceased, $${offeredPrice} is giving nothing`,
    ];

    if (offeredPrice >= currentProduct.benchmarkPrice) {
      setCatMood("happy");
      setCatImageIndex(getNextImageIndex("happy"));
      setMessage(happyResponses[Math.floor(Math.random() * happyResponses.length)]);
    } else {
      setCatMood("angry");
      setCatImageIndex(getNextImageIndex("angry"));
      setMessage(angryResponses[Math.floor(Math.random() * angryResponses.length)]);
    }

    if (negotiationAttempts <= 1) {
      setMessage(`ok fine just click buy already, im over it`);
    }
  };

  const handleBuy = () => {
    const offeredPrice = parseInt(priceInput) || 0;
    const isGoodDeal = offeredPrice >= currentProduct.benchmarkPrice;

    if (isGoodDeal) {
      // Good deal - user gets the item
      if (offeredPrice > balance) {
        setMessage("bestie ur literally broke rn");
        return;
      }
      const newBalance = balance - offeredPrice;
      setBalance(newBalance);
      setItemsBought((prev) => prev + 1);
      setPurchasedItems((prev) => [...prev, currentProduct.image]);

      // Show -$amount animation for balance
      setBalanceAnimation(`-$${offeredPrice}`);
      setTimeout(() => setBalanceAnimation(null), 1000);

      // Show +1 animation for items
      setItemsAnimation("+1");
      setTimeout(() => setItemsAnimation(null), 1000);

      setMessage("slay, sold! next item incoming");

      // Check if balance is 0 or items run out
      if (newBalance <= 0) {
        setTimeout(() => {
          setGameOver(true);
        }, 1500);
        return;
      }
    } else {
      // Bad deal - penalty of $30
      const penalty = 30;
      const newBalance = Math.max(0, balance - penalty);
      setBalance(newBalance);

      // Show -$30 animation
      setBalanceAnimation(`-$${penalty}`);
      setTimeout(() => setBalanceAnimation(null), 1000);

      setMessage("nah fam thats not it, $30 tax for wasting my time");

      // Check if balance is 0
      if (newBalance <= 0) {
        setTimeout(() => {
          setGameOver(true);
        }, 1500);
        return;
      }
    }

    // Move to next product after a short delay
    setTimeout(() => {
      if (currentProductIndex < products.length - 1) {
        setCurrentProductIndex((prev) => prev + 1);
        resetForNextProduct();
      } else {
        setGameOver(true);
      }
    }, 1500);
  };

  const nextProductMessages = [
    (price: number) => `ok so this is $${price}, no lowballs pls`,
    (price: number) => `this ones $${price}, take it or leave it bestie`,
    (price: number) => `giving u this for $${price}, its very demure`,
    (price: number) => `$${price} for this slay piece, trust`,
    (price: number) => `rent is due so $${price} pls and thx`,
    (price: number) => `this is literally $${price}, be so fr`,
  ];

  const resetForNextProduct = () => {
    setNegotiationAttempts(3);
    setLives(3);
    setPriceInput("");
    setCatMood("neutral");
    setCatImageIndex(getNextImageIndex("neutral"));
    const nextProduct = products[currentProductIndex + 1];
    const randomMsg = nextProductMessages[Math.floor(Math.random() * nextProductMessages.length)];
    setMessage(randomMsg(nextProduct?.askingPrice || 50));
  };

  const getCatImage = () => {
    return catImages[catMood][catImageIndex] || catImages[catMood][0];
  };

  const allCatImages = [...catImages.neutral, ...catImages.happy, ...catImages.angry];

  const handlePlayAgain = () => {
    sessionStorage.setItem("gameStarted", "true");
    window.location.reload();
  };

  // Game Over Screen
  if (gameOver) {
    return (
      <div className="min-h-screen relative overflow-hidden">
        {/* Floating cat memes in corners and edges */}
        <img
          src={allCatImages[0]}
          alt="Cat"
          className="absolute -top-10 -left-10 w-72 h-72 object-cover animate-float-1"
        />
        <img
          src={allCatImages[1]}
          alt="Cat"
          className="absolute -top-10 -right-10 w-72 h-72 object-cover animate-float-2"
        />
        <img
          src={allCatImages[2]}
          alt="Cat"
          className="absolute -bottom-10 left-48 w-72 h-72 object-cover animate-float-3"
        />
        <img
          src={allCatImages[3]}
          alt="Cat"
          className="absolute -bottom-10 right-48 w-72 h-72 object-cover animate-float-4"
        />

        {/* Main content */}
        <div className="flex flex-col items-center justify-center min-h-screen">
          <h1 className="text-6xl mb-12">Game over</h1>

          <h2 className="text-3xl mb-6">Items bought</h2>

          {/* Display purchased items */}
          <div className="flex flex-wrap justify-center gap-4 mb-12 max-w-2xl">
            {purchasedItems.length > 0 ? (
              purchasedItems.map((item, index) => (
                <div key={index} className="bg-white p-4 rounded-lg shadow-md">
                  <img
                    src={item}
                    alt={`Purchased item ${index + 1}`}
                    className="w-24 h-24 object-contain"
                  />
                </div>
              ))
            ) : (
              <p className="text-xl text-gray-500">No items bought bestie</p>
            )}
          </div>

          <button
            onClick={handlePlayAgain}
            className="px-12 py-3 bg-amber-400 hover:bg-amber-500 text-black font-medium rounded-lg text-xl transition-colors"
          >
            Play again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center py-8 px-4">
      {/* Cat with Speech Bubble and Items Counter */}
      <div className="relative mb-8 w-full flex justify-center">
        {/* Items Left Counter - positioned to the left of cat */}
        <div className="absolute left-[calc(50%-360px)] top-4 pr-[40px]">
          <span className="text-xl">Number of items left: {products.length - currentProductIndex}</span>
        </div>

        {/* Cat Image - centered */}
        <div className="relative">
          <img
            src={getCatImage()}
            alt="Cat Seller"
            width={250}
            height={200}
            className="object-cover cursor-pointer"
            onClick={handleCatClick}
          />

          {/* Speech Bubble */}
          <div className="absolute -right-36 min-[800px]:-right-64 top-0 w-[180px] min-[800px]:w-[304px] h-[120px] min-[800px]:h-[169px]">
            <Image
              src="/speechbubble.svg"
              alt="Speech bubble"
              fill
              className="object-contain"
            />
            <div className="absolute inset-0 flex items-center justify-center pb-2 min-[800px]:pb-4">
              <p
                className="text-[14px] min-[800px]:text-[24px] text-center px-[16px] min-[800px]:px-[32px] max-w-[150px] min-[800px]:max-w-[240px] break-words leading-tight"
                dangerouslySetInnerHTML={{
                  __html: message.replace(/\$\d+/g, '<span class="text-red-500 font-bold">$&</span>')
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Product Display on Brown Banner */}
      <div className="relative w-full max-w-4xl mb-8 h-[200px]">
        <Image
          src="/banner.png"
          alt="Banner"
          fill
          className="object-fill"
          priority
        />
        {/* Product Image */}
        <div className="absolute inset-0 flex items-center justify-center">
          <Image
            src={currentProduct.image}
            alt={currentProduct.name}
            width={140}
            height={140}
            className="object-contain"
          />
        </div>
      </div>

      {/* Price Input Section */}
      <div className="flex flex-col items-center gap-4 mb-8">
        <h2 className="text-2xl">Suggest a price</h2>
        <input
          type="number"
          value={priceInput}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            if (e.target.value === "" || (value >= 0 && value <= balance)) {
              setPriceInput(e.target.value);
            }
          }}
          max={balance}
          min={0}
          className="w-80 h-14 border-2 border-gray-300 rounded-lg px-4 text-xl text-center bg-white"
          placeholder="Enter amount..."
          disabled={gameOver}
        />

        {/* Action Buttons */}
        <div className="flex gap-4 w-80">
          <button
            onClick={handleNegotiate}
            disabled={negotiationAttempts <= 0 || gameOver}
            className="flex-1 py-3 bg-lime-400 hover:bg-lime-500 disabled:bg-gray-300 disabled:cursor-not-allowed text-black font-medium rounded-lg text-lg transition-colors"
          >
            Negotiate Price
          </button>
          <button
            onClick={handleBuy}
            disabled={gameOver || !priceInput}
            className="flex-1 py-3 bg-amber-400 hover:bg-amber-500 disabled:bg-gray-300 disabled:cursor-not-allowed text-black font-medium rounded-lg text-lg transition-colors"
          >
            Buy
          </button>
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div className="fixed bottom-4 left-0 right-0 flex justify-center px-4">
        <div className="relative w-full max-w-4xl h-[60px]">
          <Image
            src="/statusbar.png"
            alt="Status bar"
            fill
            className="object-fill"
          />
          <div className="absolute inset-0 flex items-center px-[20px]">
            <div className="relative flex-1 text-left">
              <span className="text-xl">
                <span className="hidden min-[1000px]:inline">Your </span>Balance: ${balance}
              </span>
              {balanceAnimation && (
                <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-red-500 font-bold text-lg animate-bounce-fade">
                  {balanceAnimation}
                </span>
              )}
            </div>
            <div className="relative flex-1 text-center">
              <span className="text-xl">Items Bought: {itemsBought}</span>
              {itemsAnimation && (
                <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-green-500 font-bold text-lg animate-bounce-fade">
                  {itemsAnimation}
                </span>
              )}
            </div>
            <div className="flex gap-1 flex-1 justify-end">
              {[...Array(3)].map((_, i) => (
                <Image
                  key={i}
                  src="/heart.svg"
                  alt="Heart"
                  width={28}
                  height={28}
                  className={i < lives ? "opacity-100" : "opacity-30 grayscale"}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
