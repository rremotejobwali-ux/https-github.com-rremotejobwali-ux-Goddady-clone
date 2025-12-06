import React, { useState, useEffect } from 'react';
import { 
  Search, 
  ShoppingCart, 
  User, 
  Menu, 
  X, 
  CheckCircle, 
  AlertCircle, 
  Globe, 
  Server, 
  CreditCard,
  Trash2,
  RefreshCw,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Domain, CartItem, RegisteredDomain, PageView } from './types';
import { checkBasicAvailability } from './services/mockDomainService';
import { getGeminiDomainSuggestions } from './services/geminiService';

const App: React.FC = () => {
  // State
  const [currentView, setCurrentView] = useState<PageView>(PageView.HOME);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Domain[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [registeredDomains, setRegisteredDomains] = useState<RegisteredDomain[]>([
    {
      id: '1',
      name: 'myfirststartup.com',
      purchaseDate: '2023-01-15',
      expiryDate: '2024-01-15',
      autoRenew: true,
      status: 'active'
    }
  ]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Handlers
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    setSearchResults([]);

    // 1. Get basic algorithmic results
    const basicResults = checkBasicAvailability(searchQuery);
    
    // 2. Get AI suggestions in parallel
    // We add a slight delay to basic results to simulate network, then merge AI results
    
    setSearchResults(basicResults); // Show immediate results

    try {
      const aiResults = await getGeminiDomainSuggestions(searchQuery);
      setSearchResults(prev => [...prev, ...aiResults]);
    } catch (err) {
      console.error("AI Service failed", err);
    } finally {
      setIsSearching(false);
    }
  };

  const addToCart = (domain: Domain) => {
    if (cart.find(item => item.name === domain.name)) return;
    setCart([...cart, { ...domain, years: 1 }]);
    setIsCartOpen(true);
  };

  const removeFromCart = (domainName: string) => {
    setCart(cart.filter(item => item.name !== domainName));
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.years), 0);
  };

  const handleCheckout = () => {
    const newRegistered: RegisteredDomain[] = cart.map((item, idx) => {
        const now = new Date();
        const expiry = new Date();
        expiry.setFullYear(now.getFullYear() + item.years);
        
        return {
            id: Date.now().toString() + idx,
            name: item.name,
            purchaseDate: now.toISOString().split('T')[0],
            expiryDate: expiry.toISOString().split('T')[0],
            autoRenew: true,
            status: 'active'
        };
    });

    setRegisteredDomains([...registeredDomains, ...newRegistered]);
    setCart([]);
    setIsCartOpen(false);
    setCurrentView(PageView.DASHBOARD);
    alert("Purchase successful! Domains added to your dashboard.");
  };

  // Components

  const NavBar = () => (
    <nav className="bg-slate-900 text-white sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center cursor-pointer" onClick={() => setCurrentView(PageView.HOME)}>
            <Globe className="h-8 w-8 text-emerald-400" />
            <span className="ml-2 text-xl font-bold tracking-tight">DomainGenie</span>
          </div>
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              <button 
                onClick={() => setCurrentView(PageView.HOME)}
                className={`px-3 py-2 rounded-md text-sm font-medium hover:text-emerald-400 transition ${currentView === PageView.HOME ? 'text-emerald-400' : 'text-gray-300'}`}
              >
                Search
              </button>
              <button 
                onClick={() => setCurrentView(PageView.DASHBOARD)}
                className={`px-3 py-2 rounded-md text-sm font-medium hover:text-emerald-400 transition ${currentView === PageView.DASHBOARD ? 'text-emerald-400' : 'text-gray-300'}`}
              >
                Dashboard
              </button>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="relative cursor-pointer" onClick={() => setIsCartOpen(true)}>
              <ShoppingCart className="h-6 w-6 text-gray-300 hover:text-white transition" />
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-emerald-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </div>
            <div className="cursor-pointer" onClick={() => setCurrentView(PageView.DASHBOARD)}>
                 <div className="h-8 w-8 rounded-full bg-emerald-600 flex items-center justify-center text-sm font-bold">
                    DG
                 </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );

  const CartDrawer = () => (
    <div className={`fixed inset-0 overflow-hidden z-[60] ${isCartOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}>
      <div className={`absolute inset-0 overflow-hidden bg-gray-900 bg-opacity-75 transition-opacity duration-300 ${isCartOpen ? 'opacity-100' : 'opacity-0'}`} onClick={() => setIsCartOpen(false)}></div>
      <section className={`absolute inset-y-0 right-0 pl-10 max-w-full flex transform transition duration-300 ease-in-out sm:pl-16 ${isCartOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="w-screen max-w-md">
          <div className="h-full flex flex-col bg-white shadow-xl overflow-y-scroll">
            <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
              <h2 className="text-lg font-medium">Shopping Cart</h2>
              <button onClick={() => setIsCartOpen(false)}>
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="flex-1 py-6 px-4 sm:px-6">
                {cart.length === 0 ? (
                    <div className="text-center text-gray-500 mt-20">
                        <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>Your cart is empty.</p>
                        <button onClick={() => setIsCartOpen(false)} className="mt-4 text-emerald-600 font-semibold hover:underline">Start Searching</button>
                    </div>
                ) : (
                    <ul className="divide-y divide-gray-200">
                        {cart.map((item) => (
                            <li key={item.name} className="py-4 flex justify-between items-center">
                                <div>
                                    <h3 className="text-sm font-medium text-gray-900">{item.name}</h3>
                                    <p className="text-sm text-gray-500">{item.years} Year Registration</p>
                                </div>
                                <div className="flex items-center space-x-4">
                                    <span className="text-sm font-medium text-gray-900">${item.price.toFixed(2)}</span>
                                    <button onClick={() => removeFromCart(item.name)} className="text-red-500 hover:text-red-700">
                                        <Trash2 className="h-5 w-5" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            <div className="border-t border-gray-200 py-6 px-4 sm:px-6">
              <div className="flex justify-between text-base font-medium text-gray-900 mb-4">
                <p>Subtotal</p>
                <p>${calculateTotal().toFixed(2)}</p>
              </div>
              <button 
                disabled={cart.length === 0}
                onClick={handleCheckout}
                className="w-full flex justify-center items-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                Checkout <ArrowRight className="ml-2 h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );

  const HomePage = () => (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero Section */}
      <div className="bg-slate-900 text-white pt-20 pb-32 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
             <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
             <div className="absolute top-0 -right-4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
            It all starts with a <span className="text-emerald-400">domain</span>.
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-xl text-slate-300">
            Find the perfect address for your big idea. Powered by Gemini AI for smart suggestions.
          </p>
          
          <form onSubmit={handleSearch} className="mt-10 max-w-3xl mx-auto relative">
            <div className="flex shadow-2xl rounded-lg overflow-hidden p-1 bg-white/10 backdrop-blur-md border border-white/20">
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type the domain you want (e.g., pizza.com)"
                className="flex-1 px-6 py-4 bg-transparent text-white placeholder-slate-400 focus:outline-none text-lg"
              />
              <button 
                type="submit" 
                disabled={isSearching}
                className="px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-lg transition-colors flex items-center"
              >
                {isSearching ? (
                   <RefreshCw className="h-6 w-6 animate-spin" />
                ) : "Search"}
              </button>
            </div>
          </form>
          
          <div className="mt-8 flex justify-center space-x-6 text-sm text-slate-400">
            <span className="flex items-center"><CheckCircle className="h-4 w-4 mr-1 text-emerald-500" /> .com $19.99</span>
            <span className="flex items-center"><CheckCircle className="h-4 w-4 mr-1 text-emerald-500" /> .net $14.99</span>
            <span className="flex items-center"><CheckCircle className="h-4 w-4 mr-1 text-emerald-500" /> .io $45.00</span>
          </div>
        </div>
      </div>

      {/* Results Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-20 pb-20">
        {searchResults.length > 0 && (
          <div className="bg-white rounded-xl shadow-xl overflow-hidden min-h-[400px]">
             <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-800">Search Results for "{searchQuery}"</h3>
                <span className="text-sm text-gray-500">{searchResults.length} domains found</span>
             </div>
             
             <div className="divide-y divide-gray-100">
                {searchResults.map((domain, index) => {
                    const inCart = cart.some(item => item.name === domain.name);
                    const isRegistered = registeredDomains.some(item => item.name === domain.name);

                    return (
                        <div key={index} className={`p-6 hover:bg-slate-50 transition flex flex-col md:flex-row items-center justify-between group ${domain.aiSuggestion ? 'bg-gradient-to-r from-purple-50 to-white' : ''}`}>
                            <div className="flex-1 mb-4 md:mb-0">
                                <div className="flex items-center">
                                    <h4 className={`text-xl font-bold ${domain.isAvailable ? 'text-slate-900' : 'text-slate-400 line-through'}`}>
                                        {domain.name}
                                    </h4>
                                    {domain.aiSuggestion && (
                                        <span className="ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 border border-purple-200">
                                            <Sparkles className="w-3 h-3 mr-1" /> AI Pick
                                        </span>
                                    )}
                                    {domain.isPremium && (
                                        <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                                            Premium
                                        </span>
                                    )}
                                </div>
                                <div className="mt-1 flex items-center space-x-2">
                                    {domain.isAvailable ? (
                                        <span className="text-emerald-600 text-sm font-medium flex items-center">
                                            <CheckCircle className="w-4 h-4 mr-1" /> Available
                                        </span>
                                    ) : (
                                        <span className="text-red-500 text-sm font-medium flex items-center">
                                            <AlertCircle className="w-4 h-4 mr-1" /> Taken
                                        </span>
                                    )}
                                    {domain.description && (
                                        <span className="text-slate-500 text-sm italic border-l pl-2 border-slate-300">
                                            "{domain.description}"
                                        </span>
                                    )}
                                </div>
                            </div>
                            
                            <div className="flex items-center space-x-6 w-full md:w-auto justify-between md:justify-end">
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-slate-900">${domain.price.toFixed(2)}</p>
                                    <p className="text-xs text-slate-500">for the first year</p>
                                </div>
                                
                                {isRegistered ? (
                                     <button disabled className="px-6 py-3 rounded-lg bg-gray-100 text-gray-400 font-medium cursor-not-allowed w-32">
                                        Owned
                                     </button>
                                ) : domain.isAvailable ? (
                                    inCart ? (
                                        <button 
                                            onClick={() => setIsCartOpen(true)}
                                            className="px-6 py-3 rounded-lg border-2 border-emerald-500 text-emerald-600 font-semibold hover:bg-emerald-50 transition w-32 flex justify-center items-center"
                                        >
                                            In Cart
                                        </button>
                                    ) : (
                                        <button 
                                            onClick={() => addToCart(domain)}
                                            className="px-6 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-semibold shadow-lg shadow-emerald-200 transition w-32"
                                        >
                                            Add
                                        </button>
                                    )
                                ) : (
                                    <button disabled className="px-6 py-3 rounded-lg bg-gray-100 text-gray-400 font-medium cursor-not-allowed w-32">
                                        Taken
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
             </div>
          </div>
        )}

        {/* Features / Promos (Only show if no search results yet) */}
        {searchResults.length === 0 && !isSearching && (
             <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24">
                <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 hover:-translate-y-1 transition duration-300">
                    <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-6">
                        <Globe className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Wide Selection</h3>
                    <p className="text-gray-600 leading-relaxed">
                        Choose from over 500+ domain extensions. From classic .com to modern .ai, we have it all.
                    </p>
                </div>
                <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 hover:-translate-y-1 transition duration-300">
                    <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 mb-6">
                        <Sparkles className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">AI Powered</h3>
                    <p className="text-gray-600 leading-relaxed">
                        Stuck on a name? Our Gemini-powered engine suggests brandable, creative domains instantly.
                    </p>
                </div>
                <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 hover:-translate-y-1 transition duration-300">
                    <div className="h-12 w-12 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 mb-6">
                        <Server className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Reliable Hosting</h3>
                    <p className="text-gray-600 leading-relaxed">
                        99.9% uptime guarantee. Once you buy your domain, connect it to our hosting in one click.
                    </p>
                </div>
             </div>
        )}
      </div>
    </div>
  );

  const Dashboard = () => (
    <div className="bg-slate-50 min-h-screen pt-10 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-slate-900">My Domains</h1>
                <button 
                  onClick={() => setCurrentView(PageView.HOME)} 
                  className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition flex items-center"
                >
                    <Globe className="w-4 h-4 mr-2" /> Register New
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {registeredDomains.length === 0 ? (
                     <div className="p-12 text-center">
                        <Server className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900">No domains found</h3>
                        <p className="text-gray-500 mt-2">You haven't registered any domains yet.</p>
                     </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Domain Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expires</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Auto-Renew</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {registeredDomains.map((domain) => (
                                    <tr key={domain.id} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="h-10 w-10 flex-shrink-0 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 font-bold text-xs uppercase">
                                                    {domain.name.substring(0, 2)}
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">{domain.name}</div>
                                                    <div className="text-sm text-gray-500">Registered on {domain.purchaseDate}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                {domain.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {domain.expiryDate}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <button 
                                                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${domain.autoRenew ? 'bg-emerald-500' : 'bg-gray-200'}`}
                                            >
                                                <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${domain.autoRenew ? 'translate-x-5' : 'translate-x-0'}`} />
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button className="text-emerald-600 hover:text-emerald-900 mr-4">Manage DNS</button>
                                            <button className="text-gray-400 hover:text-gray-600">Settings</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <NavBar />
      <CartDrawer />
      
      {currentView === PageView.HOME && <HomePage />}
      {currentView === PageView.DASHBOARD && <Dashboard />}
    </div>
  );
};

export default App;
