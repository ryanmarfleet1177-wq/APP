import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  ShoppingBag, 
  Gamepad2, 
  Beaker, 
  Trash2, 
  Plus, 
  Minus, 
  Check, 
  Gift, 
  Volume2, 
  VolumeX, 
  ChevronRight, 
  Info,
  Clock,
  Coins
} from 'lucide-react';

// --- SOUND EFFECTS (Web Audio API) ---
class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }
  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }
  playPop() {
    if (this.muted) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(900, this.ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }
  playSuccess() {
    if (this.muted) return;
    this.init();
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + index * 0.08);
      gain.gain.setValueAtTime(0.1, now + index * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.01, now + index * 0.08 + 0.15);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + index * 0.08);
      osc.stop(now + index * 0.08 + 0.15);
    });
  }
  playSquish() {
    if (this.muted) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }
}

const sounds = new SoundManager();

export default function App() {
  const [activeTab, setActiveTab] = useState('lab');
  const [cart, setCart] = useState([]);
  const [muted, setMuted] = useState(false);
  const [sugarCoins, setSugarCoins] = useState(0);
  const [activeCoupon, setActiveCoupon] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);

  // Sound Muting Toggle
  const toggleMute = () => {
    sounds.muted = !muted;
    setMuted(!muted);
  };

  // Pre-configured shop candies
  const storeCandies = [
    {
      id: 'p1',
      name: 'Neon Gummy Stars',
      type: 'Gummy Bear',
      price: 4.99,
      primaryColor: '#ff007f',
      secondaryColor: '#39ff14',
      toppings: ['sour'],
      flavor: 'Sour Apple-Cherry',
      emoji: '⭐',
      rating: 4.8,
      reviews: 124,
      desc: 'Super charged sour crystals sprinkled over chewy cosmic stars.'
    },
    {
      id: 'p2',
      name: 'Mermaid Lollipop',
      type: 'Lollipop',
      price: 5.49,
      primaryColor: '#00f2fe',
      secondaryColor: '#4facfe',
      toppings: ['glitter', 'sprinkles'],
      flavor: 'Blue Raspberry Cotton Candy',
      emoji: '🍭',
      rating: 4.9,
      reviews: 89,
      desc: 'Magical ocean breeze swirl adorned with edible bio-glitter.'
    },
    {
      id: 'p3',
      name: 'Unicorn Bark',
      type: 'Chocolate Bar',
      price: 6.99,
      primaryColor: '#ff85a7',
      secondaryColor: '#a18cd1',
      toppings: ['sprinkles', 'drizzle'],
      flavor: 'White Chocolate Berry Slime',
      emoji: '🍫',
      rating: 4.7,
      reviews: 212,
      desc: 'Swirled gourmet white chocolate with pastel colors & party confetti.'
    },
    {
      id: 'p4',
      name: 'Ruby Rock Candy',
      type: 'Rock Candy',
      price: 3.99,
      primaryColor: '#ff0844',
      secondaryColor: '#ffb199',
      toppings: ['glitter'],
      flavor: 'Strawberry Sparkle Splash',
      emoji: '💎',
      rating: 4.6,
      reviews: 67,
      desc: 'Naturally grown sugar crystal columns packed with hyper-sweet juice.'
    }
  ];

  // Helper: Cart management
  const addToCart = (item) => {
    sounds.playPop();
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId) => {
    sounds.playSquish();
    setCart(prev => prev.filter(item => item.id !== itemId));
  };

  const updateQuantity = (itemId, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === itemId) {
        const newQty = item.quantity + delta;
        if (newQty <= 0) return item;
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  // Get pricing details
  const getSubtotal = () => cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const getDiscount = () => {
    if (!activeCoupon) return 0;
    if (activeCoupon.type === 'percent') return getSubtotal() * (activeCoupon.value / 100);
    return activeCoupon.value;
  };
  const getTotal = () => Math.max(0, getSubtotal() - getDiscount());

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-pink-50 via-rose-50 to-purple-50 text-slate-800">
      
      {/* --- HEADER --- */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/75 border-b border-pink-100 px-4 md:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('lab')}>
          <div className="w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center text-white text-2xl shadow-lg shadow-pink-200 animate-bounce">
            🍬
          </div>
          <div>
            <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-600 bg-clip-text text-transparent">
              Candy Wonderland
            </span>
            <span className="block text-xs font-semibold text-pink-400 tracking-wider uppercase">Interactive Candy Lab & Shop</span>
          </div>
        </div>

        {/* --- NAVIGATION LINKS --- */}
        <nav className="hidden md:flex items-center gap-1 bg-pink-50/50 p-1.5 rounded-full border border-pink-100">
          <button 
            onClick={() => { sounds.playPop(); setActiveTab('lab'); }}
            className={`flex items-center gap-2 px-5 py-2 rounded-full font-bold text-sm transition-all duration-300 ${activeTab === 'lab' ? 'bg-pink-500 text-white shadow-md' : 'text-pink-600 hover:bg-pink-50'}`}
          >
            <Beaker size={16} />
            Candy Lab
          </button>
          <button 
            onClick={() => { sounds.playPop(); setActiveTab('shop'); }}
            className={`flex items-center gap-2 px-5 py-2 rounded-full font-bold text-sm transition-all duration-300 ${activeTab === 'shop' ? 'bg-pink-500 text-white shadow-md' : 'text-pink-600 hover:bg-pink-50'}`}
          >
            <ShoppingBag size={16} />
            Candy Emporium
          </button>
          <button 
            onClick={() => { sounds.playPop(); setActiveTab('game'); }}
            className={`flex items-center gap-2 px-5 py-2 rounded-full font-bold text-sm transition-all duration-300 ${activeTab === 'game' ? 'bg-pink-500 text-white shadow-md' : 'text-pink-600 hover:bg-pink-50'}`}
          >
            <Gamepad2 size={16} />
            Sweet Rush Game
          </button>
        </nav>

        {/* --- ACTION BAR (Mute, Coins, Cart summary) --- */}
        <div className="flex items-center gap-3">
          {/* Sugar Coins display */}
          <div className="flex items-center gap-1.5 bg-yellow-100 border border-yellow-200 text-yellow-800 px-3 py-1.5 rounded-full text-sm font-black">
            <Coins size={16} className="text-yellow-500 animate-spin-slow" />
            <span>{sugarCoins}</span>
          </div>

          <button 
            onClick={toggleMute}
            className="p-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
            title={muted ? 'Unmute' : 'Mute Sound'}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>

          <button 
            onClick={() => { sounds.playPop(); setActiveTab('cart'); }}
            className="relative p-2.5 rounded-full bg-pink-500 text-white hover:bg-pink-600 transition shadow-md shadow-pink-200"
          >
            <ShoppingBag size={20} />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-yellow-400 text-slate-900 border-2 border-white text-xs font-black rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                {cart.reduce((sum, i) => sum + i.quantity, 0)}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* --- MOBILE NAV (Bottom Bar) --- */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 border-t border-pink-100 shadow-xl z-50 flex justify-around py-2">
        <button 
          onClick={() => { sounds.playPop(); setActiveTab('lab'); }}
          className={`flex flex-col items-center gap-1 text-xs font-bold transition ${activeTab === 'lab' ? 'text-pink-500' : 'text-slate-400'}`}
        >
          <Beaker size={20} />
          Lab
        </button>
        <button 
          onClick={() => { sounds.playPop(); setActiveTab('shop'); }}
          className={`flex flex-col items-center gap-1 text-xs font-bold transition ${activeTab === 'shop' ? 'text-pink-500' : 'text-slate-400'}`}
        >
          <ShoppingBag size={20} />
          Emporium
        </button>
        <button 
          onClick={() => { sounds.playPop(); setActiveTab('game'); }}
          className={`flex flex-col items-center gap-1 text-xs font-bold transition ${activeTab === 'game' ? 'text-pink-500' : 'text-slate-400'}`}
        >
          <Gamepad2 size={20} />
          Sweet Rush
        </button>
        <button 
          onClick={() => { sounds.playPop(); setActiveTab('cart'); }}
          className={`flex flex-col items-center gap-1 text-xs font-bold relative transition ${activeTab === 'cart' ? 'text-pink-500' : 'text-slate-400'}`}
        >
          <ShoppingBag size={20} />
          Cart
          {cart.length > 0 && (
            <span className="absolute top-0 right-3 bg-pink-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-black">
              {cart.reduce((sum, i) => sum + i.quantity, 0)}
            </span>
          )}
        </button>
      </div>

      {/* --- MAIN BODY CONTENT --- */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-6 pb-24 md:pb-12">
        {activeTab === 'lab' && (
          <CandyLabSection onAddCustom={addToCart} />
        )}
        {activeTab === 'shop' && (
          <CandyShopSection storeCandies={storeCandies} onAddToCart={addToCart} />
        )}
        {activeTab === 'game' && (
          <SweetRushGame onWinCoins={(coins) => {
            setSugarCoins(prev => prev + coins);
            sounds.playSuccess();
          }} />
        )}
        {activeTab === 'cart' && (
          <ShoppingCartSection 
            cart={cart}
            sugarCoins={sugarCoins}
            activeCoupon={activeCoupon}
            setActiveCoupon={setActiveCoupon}
            setSugarCoins={setSugarCoins}
            updateQuantity={updateQuantity}
            removeFromCart={removeFromCart}
            getSubtotal={getSubtotal}
            getDiscount={getDiscount}
            getTotal={getTotal}
            onCheckout={() => {
              sounds.playSuccess();
              setShowOrderModal(true);
            }}
          />
        )}
      </main>

      {/* --- FOOTER (Desktop only) --- */}
      <footer className="hidden md:block py-6 bg-slate-900 text-slate-400 border-t border-slate-800 text-center text-sm mt-auto">
        <p className="font-medium">© 2026 Candy Wonderland. Designed with 💖 for sweet teeth everywhere.</p>
        <p className="text-xs text-slate-600 mt-1">Pop candies in the Sweet Rush minigame to earn Sugar Coins and claim coupon rewards!</p>
      </footer>

      {/* --- SUCCESS ORDER MODAL --- */}
      {showOrderModal && (
        <OrderSuccessModal 
          cart={cart} 
          total={getTotal()} 
          onClose={() => {
            setCart([]);
            setActiveCoupon(null);
            setShowOrderModal(false);
            setActiveTab('shop');
          }} 
        />
      )}
    </div>
  );
}

// ==========================================
// 1. CANDY LAB (CUSTOMIZER) COMPONENT
// ==========================================
function CandyLabSection({ onAddCustom }) {
  const [candyName, setCandyName] = useState('My Sweet Creation');
  const [candyType, setCandyType] = useState('Lollipop'); // Lollipop, Gummy Bear, Chocolate Bar, Rock Candy
  const [primaryColor, setPrimaryColor] = useState('#ff4fac');
  const [secondaryColor, setSecondaryColor] = useState('#ffaa00');
  const [flavor, setFlavor] = useState('Strawberry Blast');
  const [selectedToppings, setSelectedToppings] = useState(['sprinkles']); // sprinkles, glitter, sour, drizzle

  // Sweet flavor profiles
  const flavors = [
    { name: 'Strawberry Blast', color: 'bg-rose-500' },
    { name: 'Blue Raspberry Frost', color: 'bg-cyan-500' },
    { name: 'Grape Escape', color: 'bg-purple-600' },
    { name: 'Green Apple Zing', color: 'bg-emerald-500' },
    { name: 'Golden Honeycomb', color: 'bg-amber-400' },
    { name: 'Cotton Candy Magic', color: 'bg-pink-400' }
  ];

  // Toggle toppings selection
  const handleToppingToggle = (topping) => {
    sounds.playPop();
    if (selectedToppings.includes(topping)) {
      setSelectedToppings(selectedToppings.filter(t => t !== topping));
    } else {
      setSelectedToppings([...selectedToppings, topping]);
    }
  };

  const handleCreate = () => {
    const customId = `custom-${Date.now()}`;
    const newCandy = {
      id: customId,
      name: candyName || 'My Candy Craft',
      type: candyType,
      primaryColor,
      secondaryColor,
      flavor,
      toppings: selectedToppings,
      price: 5.99, // Custom candies always are $5.99
      isCustom: true
    };
    onAddCustom(newCandy);
    
    // Quick success celebration
    sounds.playSuccess();
    
    // Add custom floating feedback
    const banner = document.getElementById('success-pop');
    if (banner) {
      banner.classList.remove('opacity-0', 'translate-y-2');
      banner.classList.add('opacity-100', 'translate-y-0');
      setTimeout(() => {
        banner.classList.add('opacity-0', 'translate-y-2');
        banner.classList.remove('opacity-100', 'translate-y-0');
      }, 3000);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      
      {/* Visual Workspace & Render */}
      <div className="lg:col-span-5 bg-white/70 backdrop-blur-md rounded-3xl p-6 border border-pink-100 shadow-xl flex flex-col items-center justify-between min-h-[500px] text-center relative overflow-hidden">
        {/* Decorative background rays */}
        <div className="absolute inset-0 bg-radial-gradient from-pink-100/30 to-transparent -z-10 animate-pulse"></div>

        <div className="w-full">
          <span className="inline-block px-3 py-1 bg-pink-100 text-pink-600 text-xs font-black rounded-full uppercase tracking-widest mb-2">
            The Interactive Lab
          </span>
          <h2 className="text-xl font-extrabold text-slate-800">Dynamic Preview</h2>
          <p className="text-xs text-slate-500">Your design is rendered live below</p>
        </div>

        {/* Dynamic SVG Candy Drawing Board */}
        <div className="w-full max-w-[300px] h-[300px] flex items-center justify-center my-6 relative drop-shadow-2xl">
          <DynamicCandySvg 
            type={candyType} 
            primaryColor={primaryColor} 
            secondaryColor={secondaryColor} 
            toppings={selectedToppings} 
          />
        </div>

        <div className="w-full">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="bg-fuchsia-100 text-fuchsia-700 font-bold px-2 py-0.5 rounded text-xs">{flavor}</span>
            <span className="bg-amber-100 text-amber-700 font-bold px-2 py-0.5 rounded text-xs">Premium Sweet</span>
          </div>
          <p className="font-black text-2xl text-pink-600 tracking-tight">{candyName || 'Unnamed Sensation'}</p>
          <p className="text-slate-400 text-xs mt-1">Estimated Value: $5.99</p>
        </div>
      </div>

      {/* Control Console */}
      <div className="lg:col-span-7 bg-white rounded-3xl p-6 md:p-8 border border-pink-100 shadow-xl space-y-6">
        <div>
          <h1 className="text-3xl font-black text-transparent bg-gradient-to-r from-pink-600 via-fuchsia-600 to-purple-700 bg-clip-text">
            Candy Lab Customizer
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Build your personalized digital treat. Tinker with shapes, delicious gradient dyes, crazy sprinkles, and toppings!
          </p>
        </div>

        {/* Step 1: Candy Name */}
        <div className="space-y-2">
          <label className="block text-sm font-extrabold text-slate-700 uppercase tracking-wide">
            1. Label Your Candy Creation
          </label>
          <input 
            type="text" 
            value={candyName}
            maxLength={25}
            onChange={(e) => setCandyName(e.target.value)}
            className="w-full px-4 py-3 border-2 border-slate-100 focus:border-pink-300 rounded-xl font-bold text-slate-700 outline-none transition"
            placeholder="Name your yummy sweet..."
          />
        </div>

        {/* Step 2: Shape Base */}
        <div className="space-y-2">
          <label className="block text-sm font-extrabold text-slate-700 uppercase tracking-wide">
            2. Choose Candy Shape
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { id: 'Lollipop', emoji: '🍭', desc: 'Classic Swirl' },
              { id: 'Gummy Bear', emoji: '🐻', desc: 'Chewy Bear' },
              { id: 'Chocolate Bar', emoji: '🍫', desc: 'Split Blocks' },
              { id: 'Rock Candy', emoji: '💎', desc: 'Sharp Crystals' }
            ].map(shape => (
              <button
                key={shape.id}
                onClick={() => { sounds.playPop(); setCandyType(shape.id); }}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all ${
                  candyType === shape.id 
                    ? 'border-pink-500 bg-pink-50/50 scale-[1.03]' 
                    : 'border-slate-100 hover:border-pink-100 hover:bg-pink-50/20'
                }`}
              >
                <span className="text-3xl mb-1">{shape.emoji}</span>
                <span className="font-extrabold text-xs text-slate-700">{shape.id}</span>
                <span className="text-[10px] text-slate-400 mt-0.5">{shape.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Step 3: Color Dyes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-extrabold text-slate-500 uppercase">
              Primary Outer Color
            </label>
            <div className="flex items-center gap-3">
              <input 
                type="color" 
                value={primaryColor} 
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-12 h-12 rounded-lg cursor-pointer border-0"
              />
              <span className="text-sm font-mono font-bold text-slate-600 bg-slate-50 px-2 py-1 rounded">
                {primaryColor.toUpperCase()}
              </span>
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-extrabold text-slate-500 uppercase">
              Secondary Core Gradient
            </label>
            <div className="flex items-center gap-3">
              <input 
                type="color" 
                value={secondaryColor} 
                onChange={(e) => setSecondaryColor(e.target.value)}
                className="w-12 h-12 rounded-lg cursor-pointer border-0"
              />
              <span className="text-sm font-mono font-bold text-slate-600 bg-slate-50 px-2 py-1 rounded">
                {secondaryColor.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Step 4: Flavor profile */}
        <div className="space-y-2">
          <label className="block text-sm font-extrabold text-slate-700 uppercase tracking-wide">
            3. Select Flavor Profile
          </label>
          <div className="flex flex-wrap gap-2">
            {flavors.map(f => (
              <button
                key={f.name}
                onClick={() => { sounds.playPop(); setFlavor(f.name); }}
                className={`px-3 py-2 rounded-xl border text-xs font-bold transition flex items-center gap-2 ${
                  flavor === f.name 
                    ? 'bg-pink-500 text-white border-pink-500 shadow-md' 
                    : 'bg-white text-slate-700 border-slate-100 hover:bg-slate-50'
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${f.color} border border-white/20`}></span>
                {f.name}
              </button>
            ))}
          </div>
        </div>

        {/* Step 5: Special Toppings */}
        <div className="space-y-2">
          <label className="block text-sm font-extrabold text-slate-700 uppercase tracking-wide">
            4. Mix Special Toppings (Pick Multiple)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { id: 'sprinkles', label: '🎊 Rainbow Sprinkles' },
              { id: 'glitter', label: '✨ Cosmic Glitter' },
              { id: 'sour', label: '⚡ Sour Crystal Dust' },
              { id: 'drizzle', label: '🍯 Chocolate Drizzle' }
            ].map(topping => {
              const active = selectedToppings.includes(topping.id);
              return (
                <button
                  key={topping.id}
                  onClick={() => handleToppingToggle(topping.id)}
                  className={`p-3 rounded-xl border-2 text-xs font-extrabold transition text-center ${
                    active 
                      ? 'border-fuchsia-500 bg-fuchsia-50 text-fuchsia-800' 
                      : 'border-slate-100 hover:border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {topping.label}
                  <span className="block text-[10px] text-slate-400 font-normal mt-1">
                    {active ? 'Mixed In!' : 'Add to Mix'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-left w-full sm:w-auto">
            <span className="text-xs font-bold text-slate-400">Total Price:</span>
            <div className="text-2xl font-black text-slate-800">$5.99</div>
          </div>
          <button
            onClick={handleCreate}
            className="w-full sm:w-auto bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-black px-8 py-4 rounded-2xl shadow-xl shadow-pink-100 flex items-center justify-center gap-2 transition transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <Sparkles size={18} />
            Add Custom Creation to Cart
          </button>
        </div>

        {/* Success Banner Popin */}
        <div 
          id="success-pop" 
          className="opacity-0 translate-y-2 transition-all duration-300 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-bold"
        >
          <Check size={18} className="text-emerald-500" />
          <span>Superb! "{candyName}" has been cooked up & successfully packed in your cart!</span>
        </div>

      </div>
    </div>
  );
}

// ==========================================
// 2. DYNAMIC CANDY RENDERING SVG
// ==========================================
function DynamicCandySvg({ type, primaryColor, secondaryColor, toppings, width = '220', height = '220' }) {
  // SVG drawing based on candy configuration
  const gradientId = `candyGrad-${type.replace(/\s+/g, '')}`;
  const toppingIds = toppings || [];

  return (
    <svg 
      width={width} 
      height={height} 
      viewBox="0 0 200 200" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full select-none"
    >
      <defs>
        {/* Dynamic Gradient based on user's color picker */}
        <radialGradient id={gradientId} cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor={secondaryColor} />
          <stop offset="60%" stopColor={primaryColor} />
          <stop offset="100%" stopColor={darkenColor(primaryColor, 30)} />
        </radialGradient>

        <linearGradient id="stickGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="50%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>

        <linearGradient id="chocBarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={secondaryColor} />
          <stop offset="100%" stopColor={primaryColor} />
        </linearGradient>

        <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="2" dy="5" stdDeviation="4" floodOpacity="0.15"/>
        </filter>
      </defs>

      {/* RENDER LOLLIPOP */}
      {type === 'Lollipop' && (
        <g filter="url(#shadow)">
          {/* Stick */}
          <rect x="93" y="100" width="14" height="90" rx="7" fill="url(#stickGrad)" />
          {/* Main Candy Circle */}
          <circle cx="100" cy="80" r="55" fill={`url(#${gradientId})`} />
          {/* Lollipop Swirl Spiral overlay */}
          <path 
            d="M 100 80 Q 115 65 120 80 T 100 110 T 70 80 T 100 40 T 140 80" 
            fill="none" 
            stroke="#ffffff" 
            strokeWidth="5" 
            strokeLinecap="round" 
            opacity="0.5" 
          />
        </g>
      )}

      {/* RENDER GUMMY BEAR */}
      {type === 'Gummy Bear' && (
        <g filter="url(#shadow)">
          {/* Gummy Shape path */}
          <path 
            d="M 75 45 C 75 35, 90 35, 90 45 C 90 50, 110 50, 110 45 C 110 35, 125 35, 125 45 C 125 60, 130 65, 125 80 C 120 90, 125 95, 125 110 C 125 125, 115 130, 110 135 C 110 145, 120 150, 115 160 C 110 165, 90 165, 85 160 C 80 150, 90 145, 90 135 C 85 130, 75 125, 75 110 C 75 95, 80 90, 75 80 C 70 65, 75 60, 75 45 Z" 
            fill={`url(#${gradientId})`} 
          />
          {/* Inner Highlight ear/tummy */}
          <path 
            d="M 85 90 C 85 85, 115 85, 115 90 C 115 105, 115 115, 110 125 C 100 130, 100 130, 90 125 C 85 115, 85 105, 85 90 Z" 
            fill="#ffffff" 
            opacity="0.18" 
          />
          {/* Eyes */}
          <circle cx="91" cy="65" r="3.5" fill="#000000" opacity="0.6" />
          <circle cx="109" cy="65" r="3.5" fill="#000000" opacity="0.6" />
          {/* Nose snout */}
          <ellipse cx="100" cy="73" rx="4.5" ry="3.5" fill="#ffffff" opacity="0.4" />
          <circle cx="100" cy="72" r="1.5" fill="#000000" opacity="0.6" />
        </g>
      )}

      {/* RENDER CHOCOLATE BAR */}
      {type === 'Chocolate Bar' && (
        <g filter="url(#shadow)">
          {/* Base bar */}
          <rect x="55" y="30" width="90" height="140" rx="10" fill="url(#chocBarGrad)" />
          {/* 3x4 Grid blocks */}
          <rect x="63" y="38" width="34" height="26" rx="4" fill="#ffffff" opacity="0.2" />
          <rect x="103" y="38" width="34" height="26" rx="4" fill="#ffffff" opacity="0.2" />
          
          <rect x="63" y="70" width="34" height="26" rx="4" fill="#ffffff" opacity="0.2" />
          <rect x="103" y="70" width="34" height="26" rx="4" fill="#ffffff" opacity="0.2" />

          <rect x="63" y="102" width="34" height="26" rx="4" fill="#ffffff" opacity="0.2" />
          <rect x="103" y="102" width="34" height="26" rx="4" fill="#ffffff" opacity="0.2" />

          <rect x="63" y="134" width="34" height="26" rx="4" fill="#ffffff" opacity="0.2" />
          <rect x="103" y="134" width="34" height="26" rx="4" fill="#ffffff" opacity="0.2" />

          {/* Wrapper tear look at the bottom */}
          <path d="M 50 120 L 150 115 L 150 170 L 50 170 Z" fill="#ffffff" opacity="0.9" />
          <path d="M 50 120 L 70 125 L 90 118 L 110 126 L 130 117 L 150 120 L 150 130 L 50 130 Z" fill="#e2e8f0" />
        </g>
      )}

      {/* RENDER ROCK CANDY */}
      {type === 'Rock Candy' && (
        <g filter="url(#shadow)">
          {/* Wooden Skewer Stick */}
          <polygon points="96,110 104,110 101,195 99,195" fill="#dfc095" stroke="#bc9a6c" strokeWidth="1" />
          {/* Rock clusters */}
          <polygon points="100,25 118,40 108,58 92,58 82,40" fill={`url(#${gradientId})`} />
          <polygon points="85,45 105,52 115,75 90,85 75,65" fill={`url(#${gradientId})`} />
          <polygon points="110,65 128,80 120,105 100,115 90,95" fill={`url(#${gradientId})`} />
          <polygon points="90,90 105,100 110,125 85,130 75,110" fill={`url(#${gradientId})`} />
          {/* Dynamic Core Glow */}
          <circle cx="100" cy="75" r="18" fill={secondaryColor} filter="blur(5px)" opacity="0.4" />
        </g>
      )}

      {/* TOPPING: SPRINKLES */}
      {toppingIds.includes('sprinkles') && (
        <g>
          <rect x="80" y="45" width="3" height="10" rx="1.5" transform="rotate(30 80 45)" fill="#ffff00" />
          <rect x="110" y="55" width="3" height="10" rx="1.5" transform="rotate(-45 110 55)" fill="#00ffff" />
          <rect x="95" y="75" width="3" height="10" rx="1.5" transform="rotate(15 95 75)" fill="#ff00ff" />
          <rect x="115" y="90" width="3" height="10" rx="1.5" transform="rotate(60 115 90)" fill="#7fff00" />
          <rect x="75" y="80" width="3" height="10" rx="1.5" transform="rotate(-15 75 80)" fill="#ff7f00" />
          <rect x="85" y="110" width="3" height="10" rx="1.5" transform="rotate(40 85 110)" fill="#ff007f" />
          <rect x="105" y="115" width="3" height="10" rx="1.5" transform="rotate(-30 105 115)" fill="#39ff14" />
        </g>
      )}

      {/* TOPPING: COSMIC GLITTER */}
      {toppingIds.includes('glitter') && (
        <g fill="#ffffff" opacity="0.9">
          {/* Star 1 */}
          <polygon points="95,35 97,41 103,41 98,45 100,51 95,47 90,51 92,45 87,41 93,41" />
          {/* Star 2 */}
          <polygon points="120,70 121,74 125,74 122,77 123,81 120,78 117,81 118,77 115,74 119,74" />
          {/* Sparkle circles */}
          <circle cx="80" cy="60" r="1.5" />
          <circle cx="112" cy="48" r="1" />
          <circle cx="75" cy="100" r="2.5" />
          <circle cx="125" cy="105" r="1.5" />
        </g>
      )}

      {/* TOPPING: SOUR CRUSH DUST */}
      {toppingIds.includes('sour') && (
        <g fill="#e2e8f0" opacity="0.6">
          <circle cx="95" cy="40" r="1" />
          <circle cx="102" cy="42" r="1.5" />
          <circle cx="85" cy="52" r="1" />
          <circle cx="115" cy="62" r="1.5" />
          <circle cx="90" cy="68" r="1" />
          <circle cx="107" cy="74" r="1.5" />
          <circle cx="80" cy="85" r="1" />
          <circle cx="122" cy="82" r="1" />
          <circle cx="101" cy="98" r="1.5" />
          <circle cx="90" cy="112" r="1" />
          <circle cx="112" cy="118" r="1.5" />
        </g>
      )}

      {/* TOPPING: CHOCOLATE DRIZZLE */}
      {toppingIds.includes('drizzle') && (
        <path 
          d="M 65 50 Q 85 52 100 48 T 135 55 M 60 75 Q 90 85 110 70 T 140 85 M 70 105 Q 95 110 115 100 T 130 115" 
          stroke="#4a2810" 
          strokeWidth="4" 
          strokeLinecap="round" 
          fill="none" 
          opacity="0.8" 
        />
      )}

    </svg>
  );
}

// Utility function to darken a hex color for SVG shadows
function darkenColor(hex, percent) {
  let num = parseInt(hex.replace("#",""), 16),
  amt = Math.round(2.55 * percent),
  R = (num >> 16) - amt,
  G = (num >> 8 & 0x00FF) - amt,
  B = (num & 0x0000FF) - amt;
  return "#" + (0x1000000 + (R<0?0:R>255?255:R)*0x10000 + (G<0?0:G>255?255:G)*0x100 + (B<0?0:B>255?255:B)).toString(16).slice(1);
}

// ==========================================
// 3. CANDY EMPORIUM (SHOP) SECTION
// ==========================================
function CandyShopSection({ storeCandies, onAddToCart }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Lollipop', 'Gummy Bear', 'Chocolate Bar', 'Rock Candy'];

  const filteredCandies = selectedCategory === 'All' 
    ? storeCandies 
    : storeCandies.filter(c => c.type === selectedCategory);

  return (
    <div className="space-y-8">
      {/* Intro Hero banner */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl p-6 md:p-10 text-white relative overflow-hidden shadow-xl shadow-pink-100">
        <div className="absolute top-0 right-0 translate-x-12 -translate-y-6 w-60 h-60 bg-white/10 rounded-full blur-2xl"></div>
        <div className="relative z-10 max-w-xl">
          <span className="bg-yellow-400 text-slate-900 font-extrabold text-xs px-3 py-1 rounded-full uppercase tracking-wider">
            Freshly Batched
          </span>
          <h2 className="text-3xl md:text-4xl font-black mt-3 mb-2 leading-tight">Gourmet Candy Collection</h2>
          <p className="text-pink-50 text-sm md:text-base">
            Crafted by the finest virtual confectionery artisans. Every piece guarantees maximum satisfaction and visual sweetness.
          </p>
        </div>
      </div>

      {/* Category selector */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => { sounds.playPop(); setSelectedCategory(cat); }}
            className={`px-5 py-2.5 rounded-full text-sm font-extrabold whitespace-nowrap transition-all duration-300 ${
              selectedCategory === cat 
                ? 'bg-slate-900 text-white shadow-md' 
                : 'bg-white text-slate-600 border border-slate-100 hover:border-slate-200 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of candy cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredCandies.map(candy => (
          <div 
            key={candy.id} 
            className="bg-white rounded-3xl border border-slate-100 shadow-lg hover:shadow-2xl hover:border-pink-200 transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:-translate-y-1"
          >
            {/* Candy Image Box */}
            <div className="h-48 bg-gradient-to-b from-pink-50/50 to-white flex items-center justify-center p-4 relative overflow-hidden">
              <div className="absolute inset-0 bg-radial-gradient from-pink-100/20 to-transparent scale-0 group-hover:scale-100 transition-all duration-500 rounded-t-3xl"></div>
              <div className="w-36 h-36 flex items-center justify-center relative z-10 transform group-hover:scale-110 transition duration-300 drop-shadow-md">
                <DynamicCandySvg 
                  type={candy.type} 
                  primaryColor={candy.primaryColor} 
                  secondaryColor={candy.secondaryColor} 
                  toppings={candy.toppings} 
                  width="130"
                  height="130"
                />
              </div>
            </div>

            {/* Info Container */}
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-fuchsia-500 bg-fuchsia-50 px-2 py-0.5 rounded-md uppercase tracking-wider">
                    {candy.type}
                  </span>
                  <div className="flex items-center text-amber-500 gap-0.5 text-xs font-bold">
                    ★ <span className="text-slate-700">{candy.rating}</span>
                  </div>
                </div>
                <h3 className="font-extrabold text-lg text-slate-800 tracking-tight group-hover:text-pink-500 transition">
                  {candy.name}
                </h3>
                <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed">
                  {candy.desc}
                </p>
                <div className="flex flex-wrap gap-1 pt-1">
                  <span className="text-[10px] font-bold bg-pink-50 text-pink-600 px-1.5 py-0.5 rounded">
                    {candy.flavor}
                  </span>
                  {candy.toppings.map(t => (
                    <span key={t} className="text-[10px] font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded uppercase">
                      +{t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Purchase action block */}
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-50">
                <span className="text-xl font-black text-slate-800">${candy.price}</span>
                <button
                  onClick={() => onAddToCart(candy)}
                  className="bg-pink-500 hover:bg-pink-600 active:scale-95 text-white font-black text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-pink-100 flex items-center gap-1.5 transition"
                >
                  <Plus size={14} strokeWidth={3} />
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 4. SWEET RUSH (MINI GAME) SECTION
// ==========================================
function SweetRushGame({ onWinCoins }) {
  const [gameState, setGameState] = useState('idle'); // idle, playing, ended
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [fallingCandies, setFallingCandies] = useState([]);
  
  const containerRef = useRef(null);
  const gameInterval = useRef(null);
  const spawnInterval = useRef(null);

  // Candy emojis to drop
  const candyEmojis = ['🍬', '🍭', '🍫', '🐻', '🍩', '🍪', '🍨', '🍿'];

  const startGame = () => {
    sounds.playPop();
    setScore(0);
    setTimeLeft(30);
    setFallingCandies([]);
    setGameState('playing');
  };

  // Game Loop Timer
  useEffect(() => {
    if (gameState === 'playing') {
      gameInterval.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(gameInterval.current);
            clearInterval(spawnInterval.current);
            setGameState('ended');
            onWinCoins(score); // Reward coins equals the score!
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      // Spawn falling items
      spawnInterval.current = setInterval(() => {
        if (!containerRef.current) return;
        const width = containerRef.current.offsetWidth || 500;
        
        const newCandy = {
          id: Date.now() + Math.random(),
          emoji: candyEmojis[Math.floor(Math.random() * candyEmojis.length)],
          x: Math.random() * (width - 40),
          y: -50,
          speed: 3 + Math.random() * 5,
          points: 1
        };
        
        setFallingCandies(prev => [...prev, newCandy]);
      }, 600);
    }

    return () => {
      clearInterval(gameInterval.current);
      clearInterval(spawnInterval.current);
    };
  }, [gameState, score]);

  // Update positions (Animation tick)
  useEffect(() => {
    if (gameState !== 'playing') return;

    const animFrame = requestAnimationFrame(function updatePos() {
      setFallingCandies(prev => 
        prev
          .map(c => ({ ...c, y: c.y + c.speed }))
          .filter(c => c.y < 500) // remove off-screen candy
      );
      if (gameState === 'playing') {
        requestAnimationFrame(updatePos);
      }
    });

    return () => cancelAnimationFrame(animFrame);
  }, [gameState]);

  const handleCandySquish = (id) => {
    sounds.playSquish();
    setScore(prev => prev + 1);
    setFallingCandies(prev => prev.filter(c => c.id !== id));
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-pink-100 shadow-xl p-6 text-center space-y-6">
      
      {/* Intro Header */}
      <div className="space-y-1">
        <h2 className="text-2xl font-black text-slate-800">🎮 Sweet Rush Minigame</h2>
        <p className="text-slate-500 text-xs">
          Squash as many dropping sweets as possible. 1 candy squashed = 1 Sugar Coin added to your bag!
        </p>
      </div>

      {/* Gameboard Canvas */}
      <div 
        ref={containerRef}
        className="w-full h-[400px] bg-gradient-to-b from-sky-50 via-rose-50/20 to-amber-50/40 rounded-2xl relative overflow-hidden border border-slate-100 select-none cursor-crosshair"
      >
        {gameState === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-white/40 backdrop-blur-xs space-y-4">
            <span className="text-6xl animate-bounce">🍬</span>
            <div className="space-y-1">
              <h3 className="font-extrabold text-lg text-slate-800">Ready to Collect Coins?</h3>
              <p className="text-slate-500 text-xs max-w-sm">
                Get ready to tap or click rapidly on the sweets as they fall down! You have 30 seconds.
              </p>
            </div>
            <button 
              onClick={startGame}
              className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-3 rounded-full font-black shadow-lg shadow-pink-100 text-sm transition transform hover:-translate-y-0.5"
            >
              Start Game
            </button>
          </div>
        )}

        {gameState === 'playing' && (
          <>
            {/* HUD */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between bg-white/80 backdrop-blur-sm rounded-full py-1.5 px-4 text-slate-700 font-extrabold text-xs shadow-sm z-10 pointer-events-none">
              <div className="flex items-center gap-1 text-pink-600">
                <Clock size={14} />
                <span>TIME: {timeLeft}s</span>
              </div>
              <div className="flex items-center gap-1 text-amber-600">
                <Coins size={14} />
                <span>COINS: {score}</span>
              </div>
            </div>

            {/* Falling Candies */}
            {fallingCandies.map(candy => (
              <button
                key={candy.id}
                onClick={() => handleCandySquish(candy.id)}
                className="absolute text-4xl p-2 select-none transform -translate-x-1/2 -translate-y-1/2 active:scale-75 transition-transform duration-75"
                style={{ left: candy.x, top: candy.y }}
              >
                {candy.emoji}
              </button>
            ))}
          </>
        )}

        {gameState === 'ended' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-white/85 backdrop-blur-sm space-y-4">
            <span className="text-6xl">🏆</span>
            <div className="space-y-1">
              <h3 className="font-extrabold text-xl text-slate-800">Time's Up!</h3>
              <p className="text-slate-500 text-xs">Fantastic coordination! You harvested a sweet payload.</p>
            </div>
            <div className="bg-yellow-100 border border-yellow-200 text-yellow-800 px-6 py-2 rounded-2xl text-lg font-black inline-flex items-center gap-2">
              <Coins size={20} className="text-yellow-500 animate-spin" />
              <span>+{score} Sugar Coins Added</span>
            </div>
            <button 
              onClick={startGame}
              className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-2.5 rounded-full font-bold text-xs transition"
            >
              Play Again
            </button>
          </div>
        )}
      </div>

    </div>
  );
}

// ==========================================
// 5. SHOPPING CART COMPONENT
// ==========================================
function ShoppingCartSection({ 
  cart, 
  sugarCoins, 
  activeCoupon, 
  setActiveCoupon, 
  setSugarCoins,
  updateQuantity, 
  removeFromCart, 
  getSubtotal, 
  getDiscount, 
  getTotal,
  onCheckout
}) {
  // Coupon lists
  const availableCoupons = [
    { code: 'COIN5', label: '$5.00 Off Order', cost: 15, value: 5, type: 'flat' },
    { code: 'COIN10', label: '$10.00 Off Order', cost: 30, value: 10, type: 'flat' },
    { code: 'SWEET20', label: '20% Off Order', cost: 45, value: 20, type: 'percent' }
  ];

  const handleRedeem = (coupon) => {
    if (sugarCoins < coupon.cost) return;
    sounds.playSuccess();
    setSugarCoins(prev => prev - coupon.cost);
    setActiveCoupon(coupon);
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center py-16 space-y-4 bg-white rounded-3xl border border-pink-50 p-8 shadow-xl">
        <span className="text-6xl block">🛒</span>
        <h2 className="text-2xl font-black text-slate-800">Your Basket is Empty</h2>
        <p className="text-slate-500 text-sm">
          Head back to the Candy Lab or the Gourmet Emporium to add some colorful treats!
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      
      {/* Cart items list */}
      <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-pink-100 shadow-xl space-y-4">
        <h2 className="text-xl font-black text-slate-800">Your Basket ({cart.length})</h2>
        
        <div className="divide-y divide-slate-100">
          {cart.map(item => (
            <div key={item.id} className="py-4 flex items-center justify-between gap-4">
              {/* Left detail */}
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 bg-pink-50 rounded-2xl flex items-center justify-center p-1 border border-pink-100/50">
                  <DynamicCandySvg 
                    type={item.type} 
                    primaryColor={item.primaryColor} 
                    secondaryColor={item.secondaryColor} 
                    toppings={item.toppings} 
                    width="55"
                    height="55"
                  />
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-800 text-sm tracking-tight">{item.name}</h4>
                  <p className="text-slate-400 text-xs">Flavor: {item.flavor}</p>
                  <span className="text-pink-500 text-xs font-black">${item.price} each</span>
                </div>
              </div>

              {/* Right actions */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-slate-100/80 p-1 rounded-lg">
                  <button 
                    onClick={() => updateQuantity(item.id, -1)}
                    className="p-1 rounded bg-white text-slate-600 hover:bg-slate-200 transition"
                  >
                    <Minus size={12} strokeWidth={3} />
                  </button>
                  <span className="text-xs font-black text-slate-700 w-5 text-center">{item.quantity}</span>
                  <button 
                    onClick={() => updateQuantity(item.id, 1)}
                    className="p-1 rounded bg-white text-slate-600 hover:bg-slate-200 transition"
                  >
                    <Plus size={12} strokeWidth={3} />
                  </button>
                </div>

                <button 
                  onClick={() => removeFromCart(item.id)}
                  className="text-slate-400 hover:text-red-500 transition p-1"
                  title="Remove"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Checkout Sidebar + Coupon Store */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* Coupon Redeem Store */}
        <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-3xl p-6 border border-yellow-200/60 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
              <Gift size={16} />
              Coin Rewards Shop
            </h3>
            <span className="text-xs font-bold text-amber-700 bg-white/80 px-2 py-0.5 rounded-full">
              {sugarCoins} Coins available
            </span>
          </div>
          <p className="text-slate-600 text-xs">
            Redeem Sugar Coins you won in the Sweet Rush minigame for real discounts on your current order!
          </p>

          <div className="space-y-2 pt-2">
            {availableCoupons.map(coupon => {
              const affordable = sugarCoins >= coupon.cost;
              const active = activeCoupon?.code === coupon.code;
              return (
                <div 
                  key={coupon.code} 
                  className={`flex items-center justify-between p-3 rounded-2xl bg-white border text-xs transition ${
                    active 
                      ? 'border-yellow-400 bg-yellow-100/30' 
                      : 'border-slate-100'
                  }`}
                >
                  <div>
                    <span className="font-extrabold text-slate-800 block">{coupon.label}</span>
                    <span className="text-[10px] text-slate-400 font-medium">Cost: {coupon.cost} Sugar Coins</span>
                  </div>
                  {active ? (
                    <span className="bg-emerald-100 text-emerald-800 font-extrabold px-3 py-1.5 rounded-xl flex items-center gap-1 text-[10px]">
                      <Check size={10} strokeWidth={3} /> Applied
                    </span>
                  ) : (
                    <button
                      disabled={!affordable}
                      onClick={() => handleRedeem(coupon)}
                      className={`px-3 py-1.5 rounded-xl font-black text-[10px] transition ${
                        affordable 
                          ? 'bg-yellow-400 text-slate-900 hover:bg-yellow-500 shadow-md shadow-yellow-100' 
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Redeem
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Price slip box */}
        <div className="bg-white rounded-3xl p-6 border border-pink-100 shadow-xl space-y-4">
          <h3 className="font-extrabold text-slate-800 text-lg">Billing Slip</h3>
          
          <div className="space-y-2 text-sm text-slate-600 border-b border-slate-100 pb-3">
            <div className="flex items-center justify-between">
              <span>Subtotal:</span>
              <span className="font-bold">${getSubtotal().toFixed(2)}</span>
            </div>
            
            <div className="flex items-center justify-between text-rose-500">
              <span>Redeemed Coupon discount:</span>
              <span>-${getDiscount().toFixed(2)}</span>
            </div>

            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Estimated Shipping:</span>
              <span className="text-emerald-500 font-bold">FREE</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-lg font-black text-slate-800">
            <span>Total Value:</span>
            <span className="text-pink-600">${getTotal().toFixed(2)}</span>
          </div>

          <button
            onClick={onCheckout}
            className="w-full bg-gradient-to-r from-pink-500 to-fuchsia-600 hover:from-pink-600 hover:to-fuchsia-700 text-white font-black py-4 rounded-2xl shadow-xl shadow-pink-100 transition transform hover:-translate-y-0.5"
          >
            Finalize Sweet Order
          </button>
        </div>

      </div>

    </div>
  );
}

// ==========================================
// 6. ORDER SUCCESS MODAL
// ==========================================
function OrderSuccessModal({ cart, total, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full border border-pink-100 shadow-2xl space-y-6 text-center animate-scale-in relative overflow-hidden">
        
        {/* Floating background decorative candy sparkles */}
        <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-pink-500 via-yellow-400 to-purple-500"></div>

        <span className="text-7xl block animate-bounce">🎉</span>
        <div className="space-y-1">
          <h3 className="text-2xl font-black text-slate-800">Sweet Order Confirmed!</h3>
          <p className="text-slate-500 text-xs">
            We've fired up the ovens and our candy makers are spinning your custom batch of sugary happiness!
          </p>
        </div>

        {/* Tiny receipt info box */}
        <div className="bg-slate-50 rounded-2xl p-4 text-left space-y-2 text-xs">
          <div className="font-bold text-slate-700 uppercase tracking-wide border-b border-slate-200 pb-1.5">
            Confectionery Slip
          </div>
          {cart.map(item => (
            <div key={item.id} className="flex justify-between text-slate-600">
              <span>{item.name} (x{item.quantity})</span>
              <span>${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="flex justify-between border-t border-slate-200 pt-1.5 font-bold text-slate-800 text-sm">
            <span>Amount paid</span>
            <span className="text-pink-600">${total.toFixed(2)}</span>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-[10px] text-slate-400">
            A real-time notification with delivery tracking is heading to your virtual inbox!
          </p>
          <button
            onClick={onClose}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-2xl transition"
          >
            Sweet, back to Shop!
          </button>
        </div>
      </div>
    </div>
  );
}