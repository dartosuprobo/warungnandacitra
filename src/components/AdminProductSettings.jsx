import React, { useCallback, useEffect, useState } from 'react';
import { FiImage, FiSave } from 'react-icons/fi';
import { supabase } from '../lib/supabaseClient';
import ProductImage from './ProductImage';

const AdminProductSettings = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [uploadingId, setUploadingId] = useState(null);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: queryError } = await supabase
        .from('products')
        .select('id, name, price, image_url, promo_price')
        .order('name');

      if (queryError) throw queryError;
      setProducts(data ?? []);
    } catch (loadError) {
      console.error('Gagal memuat produk untuk pengaturan:', loadError);
      setError(`Gagal memuat menu: ${loadError.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateProductField = (productId, field, value) => {
    setProducts((current) => current.map((product) => (
      product.id === productId ? { ...product, [field]: value } : product
    )));
  };

  const saveProduct = async (product) => {
    setError('');
    setFeedback('');

    const price = Number(product.price);
    const promoPrice = product.promo_price === '' || product.promo_price == null
      ? null
      : Number(product.promo_price);

    if (!Number.isFinite(price) || price <= 0) {
      setError(`Harga ${product.name} harus lebih besar dari Rp0.`);
      return;
    }
    if (promoPrice != null && (!Number.isFinite(promoPrice) || promoPrice <= 0 || promoPrice >= price)) {
      setError(`Harga promo ${product.name} harus lebih besar dari Rp0 dan lebih rendah dari harga normal.`);
      return;
    }

    setSavingId(product.id);
    try {
      const { data, error: updateError } = await supabase
        .from('products')
        .update({ price, promo_price: promoPrice, image_url: product.image_url || null })
        .eq('id', product.id)
        .select('id, name, price, image_url, promo_price')
        .single();

      if (updateError) throw updateError;
      setProducts((current) => current.map((item) => (item.id === data.id ? data : item)));
      setFeedback(`${product.name} berhasil diperbarui.`);
    } catch (saveError) {
      console.error('Gagal menyimpan menu:', saveError);
      setError(`Gagal menyimpan ${product.name}: ${saveError.message}`);
    } finally {
      setSavingId(null);
    }
  };

  const uploadProductImage = async (product, file) => {
    setError('');
    setFeedback('');
    if (!file) return;

    const extensionByType = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };
    const extension = extensionByType[file.type];
    if (!extension) {
      setError('Gunakan gambar berformat JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran gambar maksimal 5 MB.');
      return;
    }

    setUploadingId(product.id);
    try {
      const path = `products/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(path, file, { cacheControl: '3600', contentType: file.type });
      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage.from('product-images').getPublicUrl(path);
      const { data, error: updateError } = await supabase
        .from('products')
        .update({ image_url: publicUrlData.publicUrl })
        .eq('id', product.id)
        .select('id, name, price, image_url, promo_price')
        .single();
      if (updateError) throw updateError;

      setProducts((current) => current.map((item) => (item.id === data.id ? data : item)));
      setFeedback(`Foto ${product.name} berhasil diperbarui.`);
    } catch (uploadError) {
      console.error('Gagal mengunggah foto menu:', uploadError);
      setError(`Gagal memperbarui foto ${product.name}: ${uploadError.message}`);
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <section className="rounded-3xl border border-stone-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Katalog</p>
        <h2 className="mt-1 text-xl font-extrabold text-stone-900">Harga, promo & foto menu</h2>
        <p className="mt-1 text-sm text-stone-500">Harga promo dikosongkan jika menu sedang tidak promo.</p>
      </div>

      {loading ? (
        <p className="py-8 text-center text-stone-500">Memuat daftar menu...</p>
      ) : products.length === 0 && !error ? (
        <p className="py-8 text-center text-stone-500">Belum ada menu untuk diatur.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <article key={product.id} className="overflow-hidden rounded-2xl border border-stone-200">
              <ProductImage name={product.name} imageUrl={product.image_url} className="h-40 w-full" />
              <div className="space-y-3 p-4">
                <h3 className="font-bold text-stone-900">{product.name}</h3>
                <label className="grid gap-1 text-xs font-semibold text-stone-600">
                  Harga normal (Rupiah)
                  <input
                    type="number"
                    min="1"
                    step="500"
                    value={product.price}
                    onChange={(event) => updateProductField(product.id, 'price', event.target.value)}
                    className="min-h-10 rounded-lg border border-stone-200 px-3 text-sm font-normal text-stone-800"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-stone-600">
                  Harga promo (opsional)
                  <input
                    type="number"
                    min="1"
                    step="500"
                    placeholder="Kosongkan jika tidak promo"
                    value={product.promo_price ?? ''}
                    onChange={(event) => updateProductField(product.id, 'promo_price', event.target.value)}
                    className="min-h-10 rounded-lg border border-stone-200 px-3 text-sm font-normal text-stone-800"
                  />
                </label>
                <label className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-stone-300 px-3 text-sm font-semibold text-stone-700 transition hover:border-primary hover:bg-orange-50">
                  <FiImage />
                  {uploadingId === product.id ? 'Mengunggah foto...' : 'Pilih foto menu'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploadingId === product.id}
                    onChange={(event) => {
                      void uploadProductImage(product, event.target.files?.[0]);
                      event.target.value = '';
                    }}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => saveProduct(product)}
                  disabled={savingId === product.id || uploadingId === product.id}
                  className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-white transition hover:bg-orange-600 disabled:opacity-60"
                >
                  <FiSave />
                  {savingId === product.id ? 'Menyimpan...' : 'Simpan harga'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {(error || feedback) && (
        <p role={error ? 'alert' : 'status'} className={`mt-4 text-sm ${error ? 'text-red-700' : 'text-emerald-700'}`}>
          {error || feedback}
        </p>
      )}
    </section>
  );
};

export default AdminProductSettings;
