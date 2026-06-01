import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Store, ArrowRight, Check, Sparkles } from 'lucide-react';
import { CATEGORIES } from '@/lib/constants';
import { getCategoryIcon } from '@/lib/icons';
import { useOnboardingStore, useUIStore, useAuthStore } from '@/store';
import { storeService } from '@/lib/storeService';
import ProgressBar from './ProgressBar';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const {
    step,
    sellerName,
    sellerCategory,
    setStep,
    setSellerName,
    setSellerCategory,
    completeOnboarding,
  } = useOnboardingStore();
  const { toggleProductModal } = useUIStore();
  const { user, setStore } = useAuthStore();

  const [name, setName] = useState(sellerName);
  const [selectedCat, setSelectedCat] = useState(sellerCategory);
  const [isCreating, setIsCreating] = useState(false);

  const handleNext = () => {
    if (step === 1 && name.trim()) {
      setSellerName(name.trim());
      setStep(2);
    } else if (step === 2 && selectedCat) {
      setSellerCategory(selectedCat);
      setStep(3);
    }
  };

  const handleCreateProduct = async () => {
    setIsCreating(true);
    try {
      // FIX3: Create store in Supabase before completing onboarding
      if (user?.id) {
        const result = await storeService.createStore(user.id, {
          name: sellerName,
          description: '',
          category: sellerCategory,
          logoUrl: '',
        });
        if (!result.error && result.data) {
          setStore(result.data);
        }
      }
    } catch (error) {
      console.error('Error creating store:', error);
    } finally {
      setIsCreating(false);
    }
    
    completeOnboarding();
    navigate('/dashboard');
    setTimeout(() => {
      toggleProductModal();
    }, 300);
  };

  const handleGoDashboard = async () => {
    setIsCreating(true);
    try {
      // FIX3: Create store in Supabase before completing onboarding
      if (user?.id) {
        const result = await storeService.createStore(user.id, {
          name: sellerName,
          description: '',
          category: sellerCategory,
          logoUrl: '',
        });
        if (!result.error && result.data) {
          setStore(result.data);
        }
      }
    } catch (error) {
      console.error('Error creating store:', error);
    } finally {
      setIsCreating(false);
    }
    
    completeOnboarding();
    navigate('/dashboard');
  };

  const getCategoryName = (slug: string) => {
    return CATEGORIES.find((c) => c.slug === slug)?.name || slug;
  };

  return (
    <div className="min-h-screen bg-[#f7f8fa] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-[520px]">
        {/* Logo */}
        <div className="text-center mb-8">
          <span className="text-[#6d28d9] font-extrabold text-2xl tracking-tight">WUDHI</span>
        </div>

        <ProgressBar currentStep={step} />

        {/* Step 1: Welcome + Store Name */}
        {step === 1 && (
          <div className="bg-white rounded-2xl shadow-wudhi-sm p-6 sm:p-8 animate-slide-up">
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-full bg-violet-50 flex items-center justify-center mx-auto mb-4">
                <Store className="h-7 w-7 text-[#6d28d9]" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
                Bienvenido a WUDHI
              </h1>
              <p className="text-sm text-gray-500">
                Empecemos con el nombre de tu tienda
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Nombre de tu tienda
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: Tech Store"
                  className="block w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:border-[#6d28d9] focus:ring-2 focus:ring-violet-200 transition-all duration-150 placeholder:text-gray-400"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && name.trim()) handleNext();
                  }}
                />
              </div>

              <button
                onClick={handleNext}
                disabled={!name.trim()}
                className={`w-full py-2.5 rounded-[10px] text-sm font-medium transition-all duration-150 flex items-center justify-center gap-2 ${
                  name.trim()
                    ? 'bg-[#6d28d9] text-white hover:bg-[#5b21b6] shadow-wudhi-primary'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                Continuar
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Category Selection */}
        {step === 2 && (
          <div className="bg-white rounded-2xl shadow-wudhi-sm p-6 sm:p-8 animate-slide-up">
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-full bg-violet-50 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="h-7 w-7 text-[#6d28d9]" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
                ¿Qué vendes?
              </h1>
              <p className="text-sm text-gray-500">
                Selecciona la categoría principal de tus productos
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {CATEGORIES.map((cat) => {
                const IconComponent = getCategoryIcon(cat.icon);
                const isSelected = selectedCat === cat.slug;

                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCat(cat.slug)}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-200 ${
                      isSelected
                        ? 'border-[#6d28d9] bg-violet-50'
                        : 'border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <IconComponent
                      className={`h-6 w-6 mb-2 ${
                        isSelected ? 'text-[#6d28d9]' : 'text-gray-500'
                      }`}
                    />
                    <span
                      className={`text-xs font-medium ${
                        isSelected ? 'text-[#6d28d9]' : 'text-gray-600'
                      }`}
                    >
                      {cat.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-2.5 rounded-[10px] text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all"
              >
                Atrás
              </button>
              <button
                onClick={handleNext}
                disabled={!selectedCat}
                className={`flex-1 py-2.5 rounded-[10px] text-sm font-medium transition-all duration-150 flex items-center justify-center gap-2 ${
                  selectedCat
                    ? 'bg-[#6d28d9] text-white hover:bg-[#5b21b6] shadow-wudhi-primary'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                Continuar
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Confirmation */}
        {step === 3 && (
          <div className="bg-white rounded-2xl shadow-wudhi-sm p-6 sm:p-8 animate-slide-up">
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
                <Check className="h-7 w-7 text-green-500" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
                ¡Todo listo!
              </h1>
              <p className="text-sm text-gray-500">
                Tu tienda "{name}" está configurada
              </p>
            </div>

            {/* Summary Card */}
            <div className="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-violet-50 flex items-center justify-center flex-shrink-0">
                  <Store className="h-5 w-5 text-[#6d28d9]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{name}</p>
                  <p className="text-xs text-gray-500">{getCategoryName(selectedCat)}</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleCreateProduct}
                disabled={isCreating}
                className={`w-full py-2.5 rounded-[10px] text-sm font-medium transition-all duration-150 flex items-center justify-center gap-2 ${
                  isCreating
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-[#6d28d9] text-white hover:bg-[#5b21b6] shadow-wudhi-primary'
                }`}
              >
                {isCreating ? 'Creando tienda...' : 'Crear mi primer producto'}
                {!isCreating && <ArrowRight className="h-4 w-4" />}
              </button>
              <button
                onClick={handleGoDashboard}
                disabled={isCreating}
                className={`w-full py-2.5 rounded-[10px] text-sm font-medium border transition-all ${
                  isCreating
                    ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {isCreating ? 'Creando tienda...' : 'Ir al dashboard'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
