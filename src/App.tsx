import React, { useState, useEffect } from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Link, 
  useNavigate, 
  useLocation 
} from 'react-router-dom';
import { 
  ShoppingBag, 
  User as UserIcon, 
  LayoutDashboard, 
  LogOut, 
  Menu, 
  X, 
  Smartphone, 
  Headphones, 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  ChevronRight, 
  Search, 
  Filter, 
  ArrowRight, 
  Star, 
  ShieldCheck, 
  Truck, 
  CreditCard 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Toaster, toast } from 'sonner';
import { 
  auth, 
  db, 
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  addDoc, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  where, 
  getDocs 
} from './firebase';
import { cn } from './lib/utils';
import type { Product, Order, UserProfile, CartItem } from './types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line 
} from 'recharts';

// --- Components ---

const Navbar = ({ 
  user, 
  cartCount, 
  onCartOpen, 
  isAdmin 
}: { 
  user: any, 
  cartCount: number, 
  onCartOpen: () => void, 
  isAdmin: boolean 
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogin = async () => {
    console.log("Starting login process...");
    try {
      console.log("Calling signInWithPopup...");
      const result = await signInWithPopup(auth, googleProvider);
      console.log("Login success, user:", result.user.uid);
      
      const userRef = doc(db, 'users', result.user.uid);
      console.log("Fetching user profile...");
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        console.log("Creating new user profile...");
        await setDoc(userRef, {
          uid: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName,
          role: 'customer',
          createdAt: new Date()
        });
      }
      toast.success(`Bienvenue, ${result.user.displayName}!`);
    } catch (error: any) {
      console.error("Login Error Details:", error);
      const message = error?.message || "Erreur de connexion";
      toast.error(`Erreur: ${message}`);
    }
  };

  const handleLogout = () => {
    signOut(auth);
    toast.info("Déconnecté");
  };

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-4",
      isScrolled ? "bg-white/80 backdrop-blur-md shadow-sm" : "bg-transparent"
    )}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex flex-col items-center gap-0.5 group">
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-black/10">
            <Smartphone size={16} strokeWidth={2.5} className="text-white" />
          </div>
          <span className="text-[8px] font-black tracking-[0.2em] leading-tight text-black uppercase">CIMO STORE</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <Link to="/catalog" className="text-sm font-medium hover:text-black/60 transition-colors">Boutique</Link>
          <Link to="/catalog?category=iPhone" className="text-sm font-medium hover:text-black/60 transition-colors">iPhones</Link>
          <Link to="/catalog?category=Accessory" className="text-sm font-medium hover:text-black/60 transition-colors">Accessoires</Link>
          {isAdmin && (
            <Link to="/admin" className="flex items-center gap-1 text-sm font-medium text-orange-600 hover:text-orange-700">
              <LayoutDashboard size={16} />
              Dashboard
            </Link>
          )}
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={onCartOpen}
            className="relative p-2 hover:bg-black/5 rounded-full transition-colors"
          >
            <ShoppingBag size={22} />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 bg-black text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-xs font-bold leading-none">{user.displayName}</p>
                <button onClick={handleLogout} className="text-[10px] text-red-500 hover:underline">Déconnexion</button>
              </div>
              <img src={user.photoURL} alt="" className="w-8 h-8 rounded-full border border-black/10" />
            </div>
          ) : (
            <button 
              onClick={handleLogin}
              className="bg-black text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-black/80 transition-all flex items-center gap-2"
            >
              <UserIcon size={18} />
              Connexion
            </button>
          )}

          <button 
            className="md:hidden p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 bg-white border-b border-black/5 p-6 md:hidden flex flex-col gap-4 shadow-xl"
          >
            <Link to="/catalog" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium">Boutique</Link>
            <Link to="/catalog?category=iPhone" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium">iPhones</Link>
            <Link to="/catalog?category=Accessory" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium">Accessoires</Link>
            {isAdmin && <Link to="/admin" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium text-orange-600">Dashboard</Link>}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = () => {
  return (
    <section className="relative h-[90vh] flex items-center justify-center overflow-hidden bg-[#f5f5f7]">
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-100/50 rounded-full blur-[120px]" />
        <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-orange-100/50 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="inline-block px-4 py-1.5 bg-orange-600 text-white text-[10px] font-bold tracking-widest uppercase rounded-full mb-6">
            Nouveau Stock • Troque Possible ✅
          </span>
          <h1 className="text-6xl md:text-8xl font-bold tracking-tighter mb-8 leading-[0.9]">
            CIMO STORE <br />
            <span className="text-black/40 italic">1 mois de garantie toujours 🥶</span>
          </h1>
          <p className="text-lg md:text-xl text-black/60 max-w-2xl mx-auto mb-10 font-medium">
            Découvrez nos nouveaux prix sur tous les iPhones, de l'iPhone XR à l'iPhone 13 Pro Max. Disponibles immédiatement à Bukavu.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              to="/catalog" 
              className="w-full sm:w-auto bg-black text-white px-10 py-4 rounded-full font-bold hover:scale-105 transition-transform flex items-center justify-center gap-2"
            >
              Découvrir le catalogue
              <ArrowRight size={20} />
            </Link>
            <Link 
              to="/catalog?category=iPhone" 
              className="w-full sm:w-auto border border-black/10 bg-white/50 backdrop-blur-sm px-10 py-4 rounded-full font-bold hover:bg-white transition-colors"
            >
              Voir les iPhones
            </Link>
          </div>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, duration: 1 }}
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-64 bg-gradient-to-t from-white to-transparent pointer-events-none"
      />
    </section>
  );
};

const ProductCard = ({ product, onAddToCart }: { product: Product, onAddToCart: (p: Product) => void }) => {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="group bg-white rounded-3xl p-4 border border-black/[0.03] hover:shadow-2xl hover:shadow-black/5 transition-all"
    >
      <div className="relative aspect-square rounded-2xl bg-[#fbfbfd] overflow-hidden mb-4">
        <img 
          src={product.imageUrl} 
          alt={product.name} 
          className="w-full h-full object-contain p-6 group-hover:scale-110 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        {product.stock < 5 && product.stock > 0 && (
          <span className="absolute top-3 left-3 bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded-lg uppercase tracking-wider">
            Stock Limité
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-black text-white text-xs font-bold px-4 py-2 rounded-full uppercase tracking-widest">
              Épuisé
            </span>
          </div>
        )}
      </div>
      
      <div className="px-2">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] font-bold text-black/40 uppercase tracking-widest">{product.category}</span>
          <div className="flex items-center gap-1">
            <Star size={10} className="fill-orange-400 text-orange-400" />
            <span className="text-[10px] font-bold">4.9</span>
          </div>
        </div>
        <h3 className="font-bold text-lg mb-1 leading-tight">{product.name}</h3>
        <p className="text-sm text-black/50 mb-4 line-clamp-1">{product.description || "Authentique Apple"}</p>
        
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            {product.originalPrice && (
              <span className="text-xs text-black/30 line-through font-bold decoration-orange-500/50">
                ${product.originalPrice.toLocaleString()}
              </span>
            )}
            <span className="text-xl font-black tracking-tighter">${product.price.toLocaleString()}</span>
          </div>
          <button 
            disabled={product.stock === 0}
            onClick={() => onAddToCart(product)}
            className="w-10 h-10 bg-black text-white rounded-xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all disabled:opacity-20 disabled:scale-100 shadow-lg shadow-black/5"
          >
            <Plus size={20} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const CartDrawer = ({ 
  isOpen, 
  onClose, 
  items, 
  onUpdateQuantity, 
  onRemove, 
  onCheckout 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  items: CartItem[], 
  onUpdateQuantity: (id: string, delta: number) => void, 
  onRemove: (id: string) => void, 
  onCheckout: () => void 
}) => {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
          />
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white z-[70] shadow-2xl flex flex-col"
          >
            <div className="p-6 border-b border-black/5 flex items-center justify-between">
              <h2 className="text-2xl font-black tracking-tighter">VOTRE PANIER</h2>
              <button onClick={onClose} className="p-2 hover:bg-black/5 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 bg-black/5 rounded-full flex items-center justify-center mb-4">
                    <ShoppingCart size={32} className="text-black/20" />
                  </div>
                  <p className="text-black/40 font-medium">Votre panier est vide</p>
                  <button 
                    onClick={onClose}
                    className="mt-4 text-black font-bold underline underline-offset-4"
                  >
                    Continuer vos achats
                  </button>
                </div>
              ) : (
                items.map(item => (
                  <div key={item.id} className="flex gap-4 group">
                    <div className="w-24 h-24 bg-[#fbfbfd] rounded-2xl overflow-hidden flex-shrink-0">
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain p-2" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-sm truncate">{item.name}</h4>
                      <p className="text-xs text-black/40 mb-2">${item.price.toLocaleString()}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center bg-black/5 rounded-lg px-2 py-1 gap-3">
                          <button 
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            className="hover:text-black/60"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                          <button 
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            className="hover:text-black/60"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <button 
                          onClick={() => onRemove(item.id)}
                          className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-black/5 bg-[#fbfbfd]">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-black/40 font-medium">Total</span>
                  <span className="text-2xl font-black">${total.toLocaleString()}</span>
                </div>
                <button 
                  onClick={onCheckout}
                  className="w-full bg-black text-white py-4 rounded-2xl font-bold hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  Passer à la caisse
                  <ChevronRight size={20} />
                </button>
                <p className="text-[10px] text-center text-black/40 mt-4 uppercase tracking-widest font-bold">
                  Paiement sécurisé • Livraison gratuite
                </p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// --- Pages ---

const HomePage = ({ products, onAddToCart }: { products: Product[], onAddToCart: (p: Product) => void }) => {
  const featuredProducts = products.slice(0, 4);

  return (
    <div className="pt-20">
      <Hero />
      
      {/* Features */}
      <section className="py-20 max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
            <ShieldCheck size={32} />
          </div>
          <h3 className="text-xl font-bold mb-2">1 Mois de Garantie 🥶</h3>
          <p className="text-black/50 text-sm">Tous nos iPhones sont vendus avec une garantie de 1 mois pour votre tranquillité.</p>
        </div>
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center mb-6">
            <Truck size={32} />
          </div>
          <h3 className="text-xl font-bold mb-2">Livraison Gratuite 🚚</h3>
          <p className="text-black/50 text-sm">Livraison à domicile et gratuite partout à Bukavu et Goma.</p>
        </div>
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center mb-6">
            <CreditCard size={32} />
          </div>
          <h3 className="text-xl font-bold mb-2">Troque Possible ✅</h3>
          <p className="text-black/50 text-sm">Échangez votre ancien iPhone contre un nouveau modèle en toute simplicité.</p>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-end justify-between mb-12">
            <div>
              <span className="text-[10px] font-bold text-black/40 uppercase tracking-[0.2em] mb-2 block">Sélection du moment</span>
              <h2 className="text-4xl font-black tracking-tighter">COUP DE CŒUR</h2>
            </div>
            <Link to="/catalog" className="text-sm font-bold underline underline-offset-4 hover:text-black/60 transition-colors">
              Voir tout le catalogue
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.length > 0 ? (
              featuredProducts.map(product => (
                <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
              ))
            ) : (
              Array(4).fill(0).map((_, i) => (
                <div key={i} className="animate-pulse bg-black/5 rounded-3xl h-80" />
              ))
            )}
          </div>
        </div>
      </section>

      {/* Banner */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto bg-black rounded-[40px] p-12 md:p-24 text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 pointer-events-none">
            <Smartphone className="w-full h-full rotate-12 scale-150 translate-x-1/4" />
          </div>
          <div className="relative z-10 max-w-xl">
            <h2 className="text-5xl md:text-7xl font-black tracking-tighter mb-8 leading-none">
              PASSEZ À <br /> L'IPHONE 16 PRO.
            </h2>
            <p className="text-lg text-white/60 mb-10 font-medium">
              Le futur est entre vos mains. Profitez de nos offres de lancement et d'accessoires offerts pour tout achat.
            </p>
            <Link 
              to="/catalog?category=iPhone" 
              className="inline-flex items-center gap-2 bg-white text-black px-10 py-4 rounded-full font-bold hover:scale-105 transition-transform"
            >
              Acheter maintenant
              <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

const CatalogPage = ({ products, onAddToCart }: { products: Product[], onAddToCart: (p: Product) => void }) => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const categoryFilter = queryParams.get('category');
  
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState(categoryFilter || 'All');

  useEffect(() => {
    if (categoryFilter) setActiveCategory(categoryFilter);
  }, [categoryFilter]);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="pt-32 pb-20 max-w-7xl mx-auto px-6">
      <div className="mb-12">
        <h1 className="text-5xl font-black tracking-tighter mb-4">BOUTIQUE</h1>
        <p className="text-black/50 font-medium">Explorez notre gamme complète de produits Apple.</p>
      </div>

      {/* Special Order Banner */}
      <div className="mb-12 bg-orange-50 border border-orange-100 rounded-3xl p-6 flex items-center gap-6">
        <div className="w-12 h-12 bg-orange-600 text-white rounded-2xl flex items-center justify-center flex-shrink-0">
          <ShoppingCart size={24} />
        </div>
        <div>
          <h4 className="font-bold text-orange-900">iPhone 14 à 17 Pro Max</h4>
          <p className="text-sm text-orange-700/80 font-medium">Acheter par commandes. Troque possible ✅ et 1 mois de garantie toujours 🥶.</p>
        </div>
        <a 
          href="https://wa.me/243991687092?text=Bonjour%20CIMO%20STORE,%20je%20souhaite%20commander%20un%20iPhone%20de%20la%20gamme%2014-17."
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto bg-orange-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-orange-700 transition-colors"
        >
          Commander
        </a>
      </div>

      <div className="flex flex-col md:flex-row gap-8 mb-12">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-black/20" size={20} />
          <input 
            type="text" 
            placeholder="Rechercher un modèle, un accessoire..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#f5f5f7] border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-black/5 transition-all font-medium"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {['All', 'iPhone', 'MacBook', 'Watch', 'Accessory'].map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "px-6 py-4 rounded-2xl font-bold text-sm whitespace-nowrap transition-all",
                activeCategory === cat 
                  ? "bg-black text-white shadow-lg shadow-black/10" 
                  : "bg-[#f5f5f7] text-black/40 hover:bg-black/5"
              )}
            >
              {cat === 'All' ? 'Tout voir' : cat === 'iPhone' ? 'iPhones' : cat === 'MacBook' ? 'MacBooks' : cat === 'Watch' ? 'Watches' : 'Accessoires'}
            </button>
          ))}
        </div>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center">
          <div className="w-20 h-20 bg-black/5 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search size={32} className="text-black/20" />
          </div>
          <h3 className="text-xl font-bold mb-2">Aucun résultat</h3>
          <p className="text-black/40">Nous n'avons trouvé aucun produit correspondant à votre recherche.</p>
        </div>
      )}
    </div>
  );
};

const AdminDashboard = ({ products, orders }: { products: Product[], orders: Order[] }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders'>('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [showReseedConfirm, setShowReseedConfirm] = useState(false);
  
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    try {
      console.log("Saving product:", editingProduct);
      const { id, ...rest } = editingProduct;
      const productData = {
        ...rest,
        price: Number(editingProduct.price),
        originalPrice: editingProduct.originalPrice ? Number(editingProduct.originalPrice) : null,
        stock: Number(editingProduct.stock),
        updatedAt: new Date(),
        createdAt: id ? undefined : new Date()
      };

      if (id) {
        await updateDoc(doc(db, 'products', id), productData);
        toast.success("Produit mis à jour");
      } else {
        await addDoc(collection(db, 'products'), productData);
        toast.success("Produit ajouté");
      }
      setIsEditing(false);
      setEditingProduct(null);
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Erreur lors de l'enregistrement");
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditingProduct(prev => prev ? { ...prev, imageUrl: reader.result as string } : null);
        toast.success("Image chargée avec succès");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      console.log("Deleting product from Firestore:", id);
      await deleteDoc(doc(db, 'products', id));
      toast.success("Produit supprimé");
      setDeleteConfirmId(null);
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Erreur lors de la suppression");
    }
  };

  const handleReseedAction = async () => {
    try {
      await seedProducts(true);
      toast.success("Base de données mise à jour !");
      setShowReseedConfirm(false);
    } catch (error) {
      toast.error("Erreur lors de la mise à jour");
    }
  };

  // Analytics Data
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const salesByCategory = [
    { name: 'iPhones', value: orders.reduce((sum, o) => sum + o.items.filter(i => products.find(p => p.id === i.productId)?.category === 'iPhone').reduce((s, i) => s + i.price * i.quantity, 0), 0) },
    { name: 'Accessoires', value: orders.reduce((sum, o) => sum + o.items.filter(i => products.find(p => p.id === i.productId)?.category === 'Accessory').reduce((s, i) => s + i.price * i.quantity, 0), 0) },
  ];

  const salesByModel = products.map(p => ({
    name: p.name,
    sales: orders.reduce((sum, o) => sum + o.items.filter(i => i.productId === p.id).reduce((s, i) => s + i.quantity, 0), 0)
  })).sort((a, b) => b.sales - a.sales).slice(0, 5);

  const COLORS = ['#000000', '#888888', '#CCCCCC', '#555555'];

  const handleReseed = () => {
    setShowReseedConfirm(true);
  };

  return (
    <div className="pt-32 pb-20 max-w-7xl mx-auto px-6">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="text-5xl font-black tracking-tighter mb-2">TABLEAU DE BORD</h1>
          <p className="text-black/50 font-medium">Gérez votre boutique et analysez vos performances.</p>
          <button 
            onClick={handleReseed}
            className="mt-4 bg-orange-100 text-orange-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-orange-200 transition-colors flex items-center gap-2"
          >
            <Smartphone size={14} />
            Réinitialiser les prix (Seed)
          </button>
        </div>
        <div className="flex bg-[#f5f5f7] p-1 rounded-2xl">
          {(['overview', 'products', 'orders'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all uppercase tracking-widest",
                activeTab === tab ? "bg-white shadow-sm text-black" : "text-black/40 hover:text-black"
              )}
            >
              {tab === 'overview' ? 'Aperçu' : tab === 'products' ? 'Produits' : 'Commandes'}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-8 rounded-[32px] border border-black/5 shadow-sm">
              <p className="text-xs font-bold text-black/40 uppercase tracking-widest mb-2">Ventes Totales</p>
              <h4 className="text-3xl font-black">${totalRevenue.toLocaleString()}</h4>
            </div>
            <div className="bg-white p-8 rounded-[32px] border border-black/5 shadow-sm">
              <p className="text-xs font-bold text-black/40 uppercase tracking-widest mb-2">Commandes</p>
              <h4 className="text-3xl font-black">{orders.length}</h4>
            </div>
            <div className="bg-white p-8 rounded-[32px] border border-black/5 shadow-sm">
              <p className="text-xs font-bold text-black/40 uppercase tracking-widest mb-2">Produits</p>
              <h4 className="text-3xl font-black">{products.length}</h4>
            </div>
            <div className="bg-white p-8 rounded-[32px] border border-black/5 shadow-sm">
              <p className="text-xs font-bold text-black/40 uppercase tracking-widest mb-2">Clients</p>
              <h4 className="text-3xl font-black">{new Set(orders.map(o => o.userId)).size}</h4>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-[40px] border border-black/5 shadow-sm">
              <h3 className="text-xl font-black mb-8 tracking-tight">Ventes par Catégorie</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={salesByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {salesByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-8 mt-4">
                {salesByCategory.map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="text-xs font-bold text-black/60">{entry.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-8 rounded-[40px] border border-black/5 shadow-sm">
              <h3 className="text-xl font-black mb-8 tracking-tight">Top Modèles Vendus</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesByModel} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" width={150} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                    <RechartsTooltip />
                    <Bar dataKey="sales" fill="#000000" radius={[0, 10, 10, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="space-y-6">
          <AnimatePresence>
            {deleteConfirmId && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white p-8 rounded-[40px] max-w-md w-full shadow-2xl"
                >
                  <h3 className="text-2xl font-black tracking-tighter mb-4">CONFIRMER LA SUPPRESSION</h3>
                  <p className="text-black/50 mb-8">Êtes-vous sûr de vouloir supprimer ce produit ? Cette action est irréversible.</p>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => setDeleteConfirmId(null)}
                      className="flex-1 px-6 py-4 rounded-xl font-bold text-black/40 hover:text-black transition-colors"
                    >
                      Annuler
                    </button>
                    <button 
                      onClick={() => handleDeleteProduct(deleteConfirmId)}
                      className="flex-1 bg-red-500 text-white px-6 py-4 rounded-xl font-bold hover:bg-red-600 transition-colors"
                    >
                      Supprimer
                    </button>
                  </div>
                </motion.div>
              </div>
            )}

            {showReseedConfirm && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white p-8 rounded-[40px] max-w-md w-full shadow-2xl"
                >
                  <h3 className="text-2xl font-black tracking-tighter mb-4">RÉINITIALISER LES PRIX</h3>
                  <p className="text-black/50 mb-8">Voulez-vous réinitialiser les produits avec les nouveaux prix ? Cela ajoutera les produits par défaut s'ils n'existent pas.</p>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => setShowReseedConfirm(false)}
                      className="flex-1 px-6 py-4 rounded-xl font-bold text-black/40 hover:text-black transition-colors"
                    >
                      Annuler
                    </button>
                    <button 
                      onClick={handleReseedAction}
                      className="flex-1 bg-orange-500 text-white px-6 py-4 rounded-xl font-bold hover:bg-orange-600 transition-colors"
                    >
                      Réinitialiser
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          <div className="flex justify-end">
            <button 
              onClick={() => {
                setEditingProduct({
                  name: '',
                  description: '',
                  price: 0,
                  originalPrice: 0,
                  category: 'iPhone',
                  stock: 10,
                  imageUrl: 'https://picsum.photos/seed/new-product/800/800'
                });
                setIsEditing(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="bg-black text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:scale-105 transition-transform"
            >
              <Plus size={20} />
              Ajouter un produit
            </button>
          </div>

          {isEditing && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-8 rounded-[40px] border border-black/5 shadow-xl"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-black tracking-tighter">
                  {editingProduct?.id ? 'MODIFIER LE PRODUIT' : 'AJOUTER UN PRODUIT'}
                </h3>
                <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-black/5 rounded-full">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-black/40">Nom du produit</label>
                  <input 
                    type="text" 
                    required
                    value={editingProduct?.name || ''}
                    onChange={e => setEditingProduct({...editingProduct, name: e.target.value})}
                    className="w-full bg-[#f5f5f7] border-none rounded-xl p-4 font-medium"
                    placeholder="ex: iPhone 15 Pro"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-black/40">Catégorie</label>
                  <select 
                    value={editingProduct?.category || 'iPhone'}
                    onChange={e => setEditingProduct({...editingProduct, category: e.target.value as any})}
                    className="w-full bg-[#f5f5f7] border-none rounded-xl p-4 font-medium"
                  >
                    <option value="iPhone">iPhone</option>
                    <option value="MacBook">MacBook</option>
                    <option value="Watch">Watch</option>
                    <option value="Accessory">Accessoire</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-black/40">Prix Actuel ($)</label>
                  <input 
                    type="number" 
                    required
                    value={editingProduct?.price || ''}
                    onChange={e => setEditingProduct({...editingProduct, price: Number(e.target.value)})}
                    className="w-full bg-[#f5f5f7] border-none rounded-xl p-4 font-medium"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-black/40">Ancien Prix ($ - Optionnel)</label>
                  <input 
                    type="number" 
                    value={editingProduct?.originalPrice || ''}
                    onChange={e => setEditingProduct({...editingProduct, originalPrice: Number(e.target.value)})}
                    className="w-full bg-[#f5f5f7] border-none rounded-xl p-4 font-medium"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-black/40">Stock</label>
                  <input 
                    type="number" 
                    required
                    value={editingProduct?.stock || ''}
                    onChange={e => setEditingProduct({...editingProduct, stock: Number(e.target.value)})}
                    className="w-full bg-[#f5f5f7] border-none rounded-xl p-4 font-medium"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-black/40">URL de l'image</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      required
                      value={editingProduct?.imageUrl || ''}
                      onChange={e => setEditingProduct({...editingProduct, imageUrl: e.target.value})}
                      className="flex-1 bg-[#f5f5f7] border-none rounded-xl p-4 font-medium"
                      placeholder="https://..."
                    />
                    <label className="bg-black text-white px-4 py-4 rounded-xl font-bold cursor-pointer hover:bg-black/80 transition-colors flex items-center justify-center">
                      <Plus size={20} />
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleImageUpload}
                      />
                    </label>
                  </div>
                  {editingProduct?.imageUrl && (
                    <div className="mt-2 w-20 h-20 bg-[#f5f5f7] rounded-xl overflow-hidden border border-black/5">
                      <img src={editingProduct.imageUrl} alt="Preview" className="w-full h-full object-contain p-2" />
                    </div>
                  )}
                  <p className="text-[10px] text-black/40 italic">Utilisez une URL ou téléchargez une photo depuis votre galerie.</p>
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-black/40">Description</label>
                  <textarea 
                    value={editingProduct?.description || ''}
                    onChange={e => setEditingProduct({...editingProduct, description: e.target.value})}
                    className="w-full bg-[#f5f5f7] border-none rounded-xl p-4 font-medium h-32"
                    placeholder="Description du produit..."
                  />
                </div>
                <div className="md:col-span-2 flex justify-end gap-4">
                  <button 
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-8 py-4 rounded-xl font-bold text-black/40 hover:text-black transition-colors"
                  >
                    Annuler
                  </button>
                  <button 
                    type="submit"
                    className="bg-black text-white px-12 py-4 rounded-xl font-bold hover:scale-105 transition-transform"
                  >
                    Enregistrer
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          <div className="bg-white rounded-[40px] border border-black/5 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-[#f5f5f7] text-[10px] font-black uppercase tracking-widest text-black/40">
                    <th className="px-8 py-4">Produit</th>
                    <th className="px-8 py-4">Catégorie</th>
                    <th className="px-8 py-4">Prix Actuel</th>
                    <th className="px-8 py-4">Ancien Prix</th>
                    <th className="px-8 py-4">Stock</th>
                    <th className="px-8 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {products.map(p => (
                    <tr key={p.id} className="hover:bg-black/[0.01] transition-colors">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-[#fbfbfd] rounded-xl flex-shrink-0 overflow-hidden">
                            <img src={p.imageUrl} alt="" className="w-full h-full object-contain p-2" />
                          </div>
                          <span className="font-bold text-sm">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className="text-xs font-bold text-black/40">{p.category}</span>
                      </td>
                      <td className="px-8 py-6">
                        <span className="font-black text-sm">${p.price.toLocaleString()}</span>
                      </td>
                      <td className="px-8 py-6">
                        <span className="text-xs font-bold text-black/30 line-through">
                          {p.originalPrice ? `$${p.originalPrice.toLocaleString()}` : '-'}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <span className={cn(
                          "text-xs font-bold px-3 py-1 rounded-full",
                          p.stock < 5 ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"
                        )}>
                          {p.stock} en stock
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <button 
                          onClick={() => {
                            console.log("Edit button clicked for product:", p.id);
                            setEditingProduct(p);
                            setIsEditing(true);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="text-black font-bold text-xs hover:underline mr-4 cursor-pointer"
                        >
                          Modifier
                        </button>
                        <button 
                          onClick={() => {
                            console.log("Delete button clicked for ID:", p.id);
                            setDeleteConfirmId(p.id);
                          }}
                          className="text-red-500 font-bold text-xs hover:underline cursor-pointer"
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="bg-white rounded-[40px] border border-black/5 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-[#f5f5f7] text-[10px] font-black uppercase tracking-widest text-black/40">
                  <th className="px-8 py-4">ID Commande</th>
                  <th className="px-8 py-4">Client</th>
                  <th className="px-8 py-4">Articles</th>
                  <th className="px-8 py-4">Total</th>
                  <th className="px-8 py-4">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {orders.map(o => (
                  <tr key={o.id} className="hover:bg-black/[0.01] transition-colors">
                    <td className="px-8 py-6 font-mono text-xs text-black/40">#{o.id.slice(0, 8)}</td>
                    <td className="px-8 py-6">
                      <span className="font-bold text-sm">Client #{o.userId.slice(0, 4)}</span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-xs font-bold">{o.items.length} article(s)</span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="font-black text-sm">${o.totalAmount.toLocaleString()}</span>
                    </td>
                    <td className="px-8 py-6">
                      <span className={cn(
                        "text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full",
                        o.status === 'completed' ? "bg-green-50 text-green-600" : "bg-orange-50 text-orange-600"
                      )}>
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

import { seedProducts } from './seedData';

import { Component, ErrorInfo, ReactNode } from 'react';

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_: Error) {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="h-screen flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-2xl font-bold mb-4">Oups! Quelque chose s'est mal passé.</h2>
          <p className="text-black/50 mb-8">Nous nous excusons pour ce désagrément. Veuillez rafraîchir la page.</p>
          <button 
            onClick={() => window.location.reload()}
            className="bg-black text-white px-8 py-3 rounded-full font-bold"
          >
            Rafraîchir
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// --- Main App ---

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}

function AppContent() {
  const [user, setUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    seedProducts(); // Seed initial data if empty
    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const userRef = doc(db, 'users', u.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setUserProfile(userSnap.data() as UserProfile);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    const unsubProducts = onSnapshot(query(collection(db, 'products'), orderBy('createdAt', 'desc')), (snap) => {
      setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() } as Product)));
    }, (error) => {
      handleFirestoreError(error, 'get', 'products');
    });

    return () => {
      unsubAuth();
      unsubProducts();
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }

    // Only subscribe to orders if user is logged in
    const adminEmails = ["kesyeddy0@gmail.com", "admin2@cimostore.com"];
    const isUserAdmin = user.email ? adminEmails.includes(user.email) : false;

    let q;
    if (isUserAdmin) {
      q = collection(db, 'orders');
    } else {
      q = query(collection(db, 'orders'), where('userId', '==', user.uid));
    }

    const unsubOrders = onSnapshot(q, (snap) => {
      setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() } as Order)));
    }, (error) => {
      handleFirestoreError(error, 'get', 'orders');
    });

    return () => unsubOrders();
  }, [user]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    toast.success(`${product.name} ajouté au panier`);
    setIsCartOpen(true);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
    toast.info("Article retiré");
  };

  const handleCheckout = async () => {
    if (!user) {
      toast.error("Veuillez vous connecter pour commander");
      return;
    }

    try {
      const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const orderData = {
        userId: user.uid,
        items: cart.map(item => ({
          productId: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity
        })),
        totalAmount: total,
        status: 'pending',
        createdAt: new Date()
      };

      await addDoc(collection(db, 'orders'), orderData);
      
      // Update stock (simplified)
      for (const item of cart) {
        const productRef = doc(db, 'products', item.id);
        const productSnap = await getDoc(productRef);
        if (productSnap.exists()) {
          const currentStock = productSnap.data().stock;
          await updateDoc(productRef, { stock: Math.max(0, currentStock - item.quantity) });
        }
      }

      setCart([]);
      setIsCartOpen(false);
      toast.success("Commande passée avec succès !");
    } catch (error) {
      console.error(error);
      handleFirestoreError(error, 'write', 'orders');
      toast.error("Erreur lors de la commande");
    }
  };

  const adminEmails = ["kesyeddy0@gmail.com", "admin2@cimostore.com"]; // Ajoutez le deuxième email ici
  const isAdmin = user?.email ? adminEmails.includes(user.email) : false;

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#f5f5f7]">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center"
        >
          <Smartphone className="text-white w-8 h-8" />
        </motion.div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-[#fbfbfd] text-black font-sans selection:bg-black selection:text-white">
        <Toaster position="top-center" expand={false} richColors closeButton />
        
        <Navbar 
          user={user} 
          cartCount={cart.reduce((s, i) => s + i.quantity, 0)} 
          onCartOpen={() => setIsCartOpen(true)}
          isAdmin={isAdmin}
        />

        <CartDrawer 
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          items={cart}
          onUpdateQuantity={updateQuantity}
          onRemove={removeFromCart}
          onCheckout={handleCheckout}
        />

        <main>
          <Routes>
            <Route path="/" element={<HomePage products={products} onAddToCart={addToCart} />} />
            <Route path="/catalog" element={<CatalogPage products={products} onAddToCart={addToCart} />} />
            <Route 
              path="/admin" 
              element={isAdmin ? <AdminDashboard products={products} orders={orders} /> : <div className="pt-40 text-center font-bold">Accès refusé</div>} 
            />
          </Routes>
        </main>

        <footer className="bg-white border-t border-black/5 py-20 px-6 mt-20">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="col-span-1 md:col-span-2">
              <div className="flex flex-col items-start gap-1.5 mb-6">
                <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center shadow-lg shadow-black/10">
                  <Smartphone size={20} strokeWidth={2.5} className="text-white" />
                </div>
                <span className="text-[10px] font-black tracking-[0.2em] leading-tight uppercase">CIMO STORE</span>
              </div>
              <p className="text-black/40 text-sm max-w-sm font-medium">
                CIMO STORE est votre destination privilégiée pour tout l'univers Apple en RDC. Qualité, authenticité et service client d'exception.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-sm mb-6 uppercase tracking-widest">Navigation</h4>
              <ul className="space-y-4 text-sm text-black/60 font-medium">
                <li><Link to="/" className="hover:text-black transition-colors">Accueil</Link></li>
                <li><Link to="/catalog" className="hover:text-black transition-colors">Boutique</Link></li>
                <li><Link to="/catalog?category=iPhone" className="hover:text-black transition-colors">iPhones</Link></li>
                <li><Link to="/catalog?category=Accessory" className="hover:text-black transition-colors">Accessoires</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-sm mb-6 uppercase tracking-widest">Contact</h4>
              <ul className="space-y-4 text-sm text-black/60 font-medium">
                <li>📍 Bukavu City, RDC</li>
                <li>📧 contact@cimostore.cd</li>
                <li>☎️ +243 991 687 092</li>
                <li className="text-orange-600 font-bold">✅ Troque Possible</li>
                <li className="text-blue-600 font-bold">🥶 1 Mois de Garantie</li>
                <li className="text-green-600 font-bold">🚚 Livraison à domicile et gratuite partout à Bukavu et Goma</li>
              </ul>
            </div>
          </div>
          <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-black/5 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[10px] font-bold text-black/20 uppercase tracking-widest">© 2026 CIMO STORE. Tous droits réservés.</p>
            <div className="flex items-center gap-6">
              <span className="text-[10px] font-bold text-black/20 uppercase tracking-widest">Confidentialité</span>
              <span className="text-[10px] font-bold text-black/20 uppercase tracking-widest">Conditions</span>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

function handleFirestoreError(error: unknown, operationType: string, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
}
