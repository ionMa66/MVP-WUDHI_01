import { useEffect, useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { productSchema, type ProductFormData } from '@/lib/validations/schemas';
import { uploadProductImage, getProductImageUrl } from '@/lib/storageService';
import { supabase } from '@/lib/supabase';
import { CATEGORIES } from '@/lib/constants';
import { useOnboardingStore } from '@/store';

interface ProductFormProps {
  onSubmit: (data: ProductFormData) => void;
  defaultValues?: Partial<ProductFormData>;
  isSubmitting?: boolean;
  onUploadError?: (message: string | null) => void;
}

export default function ProductForm({ onSubmit, defaultValues, isSubmitting, onUploadError }: ProductFormProps) {
  const { sellerCategory } = useOnboardingStore();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors, isValid, touchedFields },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      description: '',
      price: undefined as unknown as number,
      category: sellerCategory || '',
      stock: undefined as unknown as number,
      image: '',
      ...defaultValues,
    },
  });

  // Reset form when defaultValues change (editing mode)
  useEffect(() => {
    if (defaultValues) {
      reset(defaultValues);
    }
  }, [defaultValues, reset]);

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [debugBucketResult, setDebugBucketResult] = useState<{ data: any; error: any } | null>(null);

  const watchedName = watch('name');
  const watchedPrice = watch('price');
  const watchedCategory = watch('category');
  const watchedImage = watch('image');
  const watchedDescription = watch('description');

  const getCategoryName = (slug: string) => {
    return CATEGORIES.find((c) => c.slug === slug)?.name || slug;
  };

  const debugProductsBucket = async () => {
    const { data, error } = await supabase.storage
      .from('Products')
      .list('', { limit: 10 });

    console.log('BUCKET DATA:', data);
    console.log('BUCKET ERROR:', error);
    setDebugBucketResult({ data, error });
  };

  const handleImageFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    onUploadError?.(null);
    setUploadedFileName(file.name);
    setIsUploadingImage(true);

    const normalizedFileName = `${Date.now()}-${file.name.replace(/\s+/g, '-').toLowerCase()}`;
    const filePath = `uploads/${normalizedFileName}`;

    const { error: uploadError } = await uploadProductImage(file, filePath);
    if (uploadError) {
      console.warn('Client upload failed, attempting server fallback:', uploadError);
      // Try server-side fallback (requires server with SUPABASE_SERVICE_ROLE_KEY)
      try {
        const fd = new FormData();
        fd.append('file', file, normalizedFileName);

        const resp = await fetch('/api/upload', { method: 'POST', body: fd });
        console.log('UPLOAD FALLBACK RESPONSE:', resp);

        const raw = await resp.text();
        let json: any = null;
        try {
          json = raw ? JSON.parse(raw) : null;
        } catch (parseErr) {
          console.error('Invalid JSON response from upload fallback:', parseErr, 'responseText:', raw);
          const errMsg = `Invalid response from upload server (${resp.status})`;
          setUploadError(errMsg);
          onUploadError?.(errMsg);
          setIsUploadingImage(false);
          return;
        }

        if (resp.ok && json?.publicUrl) {
          setValue('image', json.publicUrl, { shouldValidate: true, shouldDirty: true });
          onUploadError?.(null);
          setIsUploadingImage(false);
          return;
        }

        const serverError = json?.error || `Server upload failed (${resp.status})`;
        console.error('Server fallback failed:', serverError, 'body:', json);
        setUploadError(serverError);
        onUploadError?.(serverError);
        setIsUploadingImage(false);
        return;
      } catch (e) {
        const finalErr = String(e);
        console.error('Server fallback exception:', finalErr);
        setUploadError(finalErr);
        onUploadError?.(finalErr);
        setIsUploadingImage(false);
        return;
      }
    }

    const publicUrl = await getProductImageUrl(filePath);
    if (!publicUrl) {
      const errorMessage =
        'No se pudo obtener la URL pública de la imagen. Verifica el bucket `products` y que la ruta sea pública en Supabase.';
      setUploadError(errorMessage);
      onUploadError?.(errorMessage);
      setIsUploadingImage(false);
      return;
    }

    setValue('image', publicUrl, { shouldValidate: true, shouldDirty: true });
    onUploadError?.(null);
    setIsUploadingImage(false);
  };

  const descriptionLength = watchedDescription?.length || 0;
  const descriptionMaxLength = 1000;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* SECCIÓN 1: INFORMACIÓN BÁSICA */}
      <div className="border-b border-gray-100 pb-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
          📝 Información básica
        </h3>
        <div className="space-y-4">
          {/* Product Name */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Nombre del producto <span className="text-red-500">*</span>
              </label>
              <span className="text-xs text-gray-500">{watchedName?.length || 0}/100</span>
            </div>
            <input
              {...register('name')}
              type="text"
              placeholder="Ej: iPhone 14 Pro Max"
              className={`block w-full px-4 py-2.5 border rounded-lg text-sm bg-white focus:outline-none transition-all duration-150 placeholder:text-gray-400 ${
                touchedFields.name && errors.name
                  ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200'
                  : 'border-gray-300 focus:border-[#6d28d9] focus:ring-2 focus:ring-violet-100'
              }`}
            />
            {touchedFields.name && errors.name && (
              <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" /> {errors.name.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Descripción <span className="text-red-500">*</span>
              </label>
              <span className={`text-xs ${descriptionLength > 900 ? 'text-orange-500' : 'text-gray-500'}`}>
                {descriptionLength}/{descriptionMaxLength}
              </span>
            </div>
            <textarea
              {...register('description')}
              rows={4}
              placeholder="Describe tu producto en detalle (mínimo 10, máximo 1000 caracteres)..."
              className={`block w-full px-4 py-2.5 border rounded-lg text-sm bg-white focus:outline-none transition-all duration-150 resize-none placeholder:text-gray-400 ${
                touchedFields.description && errors.description
                  ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200'
                  : 'border-gray-300 focus:border-[#6d28d9] focus:ring-2 focus:ring-violet-100'
              }`}
            />
            {touchedFields.description && errors.description && (
              <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" /> {errors.description.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* SECCIÓN 2: PRECIO Y CATEGORÍA */}
      <div className="border-b border-gray-100 pb-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
          💰 Precio y categoría
        </h3>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Precio <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-sm text-gray-500 font-medium">
                  $
                </span>
                <input
                  {...register('price', { valueAsNumber: true })}
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  className={`block w-full pl-8 pr-4 py-2.5 border rounded-lg text-sm bg-white focus:outline-none transition-all duration-150 placeholder:text-gray-400 ${
                    touchedFields.price && errors.price
                      ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200'
                      : 'border-gray-300 focus:border-[#6d28d9] focus:ring-2 focus:ring-violet-100'
                  }`}
                />
              </div>
              {touchedFields.price && errors.price && (
                <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" /> {errors.price.message}
                </p>
              )}
            </div>

            {/* Stock */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Stock disponible <span className="text-red-500">*</span>
              </label>
              <input
                {...register('stock', { valueAsNumber: true })}
                type="number"
                min="0"
                step="1"
                placeholder="0"
                className={`block w-full px-4 py-2.5 border rounded-lg text-sm bg-white focus:outline-none transition-all duration-150 placeholder:text-gray-400 ${
                  touchedFields.stock && errors.stock
                    ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200'
                    : 'border-gray-300 focus:border-[#6d28d9] focus:ring-2 focus:ring-violet-100'
                }`}
              />
              {touchedFields.stock && errors.stock && (
                <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" /> {errors.stock.message}
                </p>
              )}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Categoría <span className="text-red-500">*</span>
            </label>
            <select
              {...register('category')}
              className={`block w-full px-4 py-2.5 border rounded-lg text-sm bg-white focus:outline-none transition-all duration-150 ${
                touchedFields.category && errors.category
                  ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200'
                  : 'border-gray-300 focus:border-[#6d28d9] focus:ring-2 focus:ring-violet-100'
              }`}
            >
              <option value="">Selecciona una categoría</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
            {touchedFields.category && errors.category && (
              <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" /> {errors.category.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* SECCIÓN 3: IMAGEN */}
      <div className="border-b border-gray-100 pb-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
          🖼️ Imagen del producto
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subir imagen <span className="text-gray-400 font-normal">(opcional)</span>
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageFileChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"
            />
            {import.meta.env.DEV && (
              <>
                <button
                  type="button"
                  onClick={debugProductsBucket}
                  className="mt-3 inline-flex items-center px-3 py-2 border border-dashed border-gray-300 rounded-lg text-xs text-gray-700 bg-white hover:bg-gray-50"
                >
                  Debug bucket products
                </button>
                {debugBucketResult && (
                  <div className="mt-3 p-3 rounded-lg border border-gray-200 bg-gray-50 text-xs text-gray-800">
                    <pre className="whitespace-pre-wrap break-words">{JSON.stringify(debugBucketResult, null, 2)}</pre>
                  </div>
                )}
              </>
            )}
            {isUploadingImage && (
              <p className="mt-2 text-sm text-blue-700">Subiendo imagen {uploadedFileName ? `(${uploadedFileName})` : ''}…</p>
            )}
            {uploadError && (
              <p className="mt-2 text-sm text-red-600">{uploadError}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              URL de imagen <span className="text-gray-400 font-normal">(opcional)</span>
            </label>
            <input
              {...register('image')}
              type="text"
              placeholder="https://ejemplo.com/imagen.jpg"
              className="block w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#6d28d9] focus:ring-2 focus:ring-violet-100 transition-all duration-150 placeholder:text-gray-400"
            />
            {watchedImage && (
              <div className="mt-3 p-3 bg-green-50 rounded-lg border border-green-100 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                <span className="text-xs text-green-700 font-medium">Imagen URL válida</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SECCIÓN 4: PREVIEW FINAL */}
      <div className="bg-gradient-to-br from-violet-50 to-gray-50 rounded-lg border border-violet-100 p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
          👀 Vista previa del producto
        </h3>
        {watchedName && watchedPrice ? (
          <div className="space-y-4">
            <div className="flex gap-4">
              {/* Preview Image */}
              <div className="w-20 h-20 rounded-lg bg-white border border-gray-200 flex-shrink-0 flex items-center justify-center overflow-hidden">
                {watchedImage ? (
                  <img
                    src={watchedImage}
                    alt={watchedName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <svg className="h-8 w-8 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                )}
              </div>

              {/* Preview Info */}
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 line-clamp-2 text-sm mb-1">{watchedName}</h4>
                <p className="text-lg font-bold text-[#6d28d9] mb-2">${Number(watchedPrice).toLocaleString()}</p>
                {watchedCategory && (
                  <p className="text-xs text-gray-600">📁 {getCategoryName(watchedCategory)}</p>
                )}
              </div>
            </div>

            {/* Status Indicator */}
            <div className="pt-4 border-t border-violet-100 flex items-center gap-2">
              <div className="flex items-center gap-1">
                {isValid ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <span className="text-xs font-medium text-green-700">Listo para crear</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-4 w-4 text-orange-600" />
                    <span className="text-xs font-medium text-orange-700">Completa los campos requeridos</span>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-600 py-4">Completa el nombre y precio para ver la vista previa...</p>
        )}
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={!isValid || isSubmitting || isUploadingImage}
        className={`w-full py-3 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
          isValid && !isSubmitting
            ? 'bg-[#6d28d9] text-white hover:bg-[#5b21b6] shadow-lg hover:shadow-xl'
            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
        }`}
      >
        {isSubmitting ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            {defaultValues?.name ? 'Actualizando...' : 'Creando producto...'}
          </>
        ) : (
          <>
            <CheckCircle2 className="h-4 w-4" />
            {defaultValues?.name ? 'Actualizar producto' : 'Crear producto'}
          </>
        )}
      </button>
    </form>
  );
}
